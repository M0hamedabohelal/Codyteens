export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import { getSessionSecret } from '@/lib/session';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin } from '@/lib/server/security';
import { getPaymentGatewayReadiness, type PaymentProvider } from '@/lib/server/payments/providers';
import { calculateOrderAmountPiasters, createPaymentOrder } from '@/lib/server/payments/orders';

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

  const order = createPaymentOrder({
    userId: dbUser.id,
    provider,
    plan,
    gradeId,
    unitIds,
    amountPiasters,
  });

  return NextResponse.json(
    {
      success: true,
      order: {
        id: order.id,
        provider: order.provider,
        plan: order.plan,
        amountPiasters: order.amount_piasters,
        status: order.status,
      },
    },
    { status: 201 },
  );
}
