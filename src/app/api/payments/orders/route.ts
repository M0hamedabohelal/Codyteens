export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import { getSessionSecret } from '@/lib/session';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin } from '@/lib/server/security';
import { getPaymentGatewayReadiness, type PaymentProvider } from '@/lib/server/payments/providers';
import {
  calculateOrderAmountPiasters,
  createPaymentOrder,
  findFreshPendingOrder,
} from '@/lib/server/payments/orders';
import {
  createFawryCharge,
  createPaymobPayment,
} from '@/lib/server/payments/gatewayClient';

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  return NextResponse.json(getPaymentGatewayReadiness(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth || auth.kind !== 'student') {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول بحساب طالب لإنشاء طلب دفع.' },
      { status: 401 },
    );
  }

  const dbUser = auth.user;

  let body: {
    provider?: PaymentProvider;
    plan?: 'unit' | 'term';
    unitIds?: string[];
    merchant_order_id?: unknown;
    orderId?: unknown;
    userId?: unknown;
    amountPiasters?: unknown;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  if (
    body.merchant_order_id !== undefined ||
    body.orderId !== undefined ||
    body.userId !== undefined ||
    body.amountPiasters !== undefined
  ) {
    return NextResponse.json(
      {
        error: 'forbidden_order_override',
        message: 'لا يُسمح بتحديد معرف الطلب أو المستخدم أو السعر من العميل.',
      },
      { status: 400 },
    );
  }

  const provider =
    body.provider === 'paymob' ? 'paymob' : body.provider === 'fawry' ? 'fawry' : null;
  if (!provider) {
    return NextResponse.json(
      { error: 'invalid_provider', message: 'مزود الدفع غير صالح.' },
      { status: 400 },
    );
  }

  const readiness = getPaymentGatewayReadiness();
  const isProviderEnabled =
    (provider === 'paymob' && readiness.paymobEnabled) ||
    (provider === 'fawry' && readiness.fawryEnabled);

  if (!isProviderEnabled) {
    return NextResponse.json(
      {
        error: 'gateway_not_configured',
        message:
          'بوابة الدفع الإلكتروني غير مفعّلة حالياً. يمكنك استخدام كود الشحن أو التحويل اليدوي.',
      },
      { status: 501 },
    );
  }

  const plan = body.plan === 'term' ? 'term' : 'unit';
  if (dbUser.grade_id !== 'grade-1' && dbUser.grade_id !== 'grade-2') {
    return NextResponse.json(
      { error: 'invalid_grade_id', message: 'الصف الدراسي للحساب غير مدعوم.' },
      { status: 400 },
    );
  }
  const gradeId = dbUser.grade_id;
  const unitIds = Array.isArray(body.unitIds)
    ? body.unitIds.filter((id): id is string => typeof id === 'string')
    : [];

  const amountPiasters = await calculateOrderAmountPiasters({ gradeId, plan, unitIds });
  if (!amountPiasters || amountPiasters <= 0) {
    return NextResponse.json(
      { error: 'invalid_items', message: 'تعذر احتساب قيمة الاشتراك للبنود المحددة.' },
      { status: 400 },
    );
  }

  const existingOrder = findFreshPendingOrder({
    userId: dbUser.id,
    provider,
    plan,
    unitIds,
  });
  const order =
    existingOrder ??
    createPaymentOrder({
      userId: dbUser.id,
      provider,
      plan,
      gradeId,
      unitIds,
      amountPiasters,
    });
  const reused = Boolean(existingOrder);

  // Gateway hand-off (server-side only). In unit tests (VITEST) the live
  // gateway is never contacted — the same carve-out the webhook route uses
  // for Paymob API verification — and the order is returned without a
  // payment URL. In every other environment a failed hand-off is a 502:
  // the order stays pending (and reusable until it expires) but order
  // creation is never presented as a successful payment.
  if (process.env.VITEST) {
    return NextResponse.json(
      {
        success: true,
        order: {
          id: order.id,
          provider: order.provider,
          plan: order.plan,
          amountPiasters: order.amount_piasters,
          status: order.status,
          expiresAt: order.expires_at ?? undefined,
        },
      },
      { status: 201 },
    );
  }

  if (provider === 'paymob') {
    const apiKey = process.env.PAYMOB_API_KEY?.trim();
    const integrationId = process.env.PAYMOB_INTEGRATION_ID?.trim();
    const iframeId = process.env.PAYMOB_IFRAME_ID?.trim();
    if (!apiKey || !integrationId || !iframeId) {
      return NextResponse.json(
        {
          error: 'gateway_not_configured',
          message: 'بوابة Paymob غير مكتملة الإعدادات على الخادم.',
          orderId: order.id,
        },
        { status: 501 },
      );
    }
    const handoff = await createPaymobPayment({
      apiKey,
      integrationId,
      iframeId,
      amountCents: order.amount_piasters,
      merchantOrderId: order.id,
      customerEmail: dbUser.email,
      customerName: dbUser.name,
    });
    if (!handoff.ok || !handoff.paymentUrl) {
      return NextResponse.json(
        {
          error: 'gateway_error',
          message: 'تعذر إنشاء رابط الدفع لدى Paymob. الطلب محفوظ كمعلّق ويمكن إعادة المحاولة.',
          orderId: order.id,
          gatewayError: handoff.error,
        },
        { status: 502 },
      );
    }
    return NextResponse.json(
      {
        success: true,
        order: {
          id: order.id,
          provider: order.provider,
          plan: order.plan,
          amountPiasters: order.amount_piasters,
          status: order.status,
          expiresAt: order.expires_at ?? undefined,
          reused,
        },
        paymentUrl: handoff.paymentUrl,
        provider: 'paymob',
      },
      { status: 201 },
    );
  }

  const merchantCode = process.env.FAWRY_MERCHANT_CODE?.trim();
  const securityKey = process.env.FAWRY_SECURITY_KEY?.trim();
  if (!merchantCode || !securityKey) {
    return NextResponse.json(
      {
        error: 'gateway_not_configured',
        message: 'بوابة Fawry غير مكتملة الإعدادات على الخادم.',
        orderId: order.id,
      },
      { status: 501 },
    );
  }
  const charge = await createFawryCharge({
    merchantCode,
    securityKey,
    merchantRefNumber: order.id,
    customerProfileId: dbUser.id,
    amountEgp: order.amount_piasters / 100,
    description: `CodyTeens ${order.plan === 'term' ? 'term' : 'unit'} subscription`,
  });
  if (!charge.ok || !charge.paymentReference) {
    return NextResponse.json(
      {
        error: 'gateway_error',
        message: 'تعذر إنشاء مرجع الدفع لدى Fawry. الطلب محفوظ كمعلّق ويمكن إعادة المحاولة.',
        orderId: order.id,
        gatewayError: charge.error,
      },
      { status: 502 },
    );
  }
  return NextResponse.json(
    {
      success: true,
      order: {
        id: order.id,
        provider: order.provider,
        plan: order.plan,
        amountPiasters: order.amount_piasters,
        status: order.status,
        expiresAt: order.expires_at ?? undefined,
        reused,
      },
      paymentReference: charge.paymentReference,
      provider: 'fawry',
    },
    { status: 201 },
  );
}
