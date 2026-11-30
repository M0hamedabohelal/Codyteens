export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import {
  verifyPaymobHmac,
  verifyFawrySignature,
  type PaymobTransactionObj,
  type FawryCallbackPayload,
} from '@/lib/server/payments/providers';
import { fulfillPaymentWebhook } from '@/lib/server/payments/orders';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;

  if (provider !== 'paymob' && provider !== 'fawry') {
    return NextResponse.json({ error: 'unsupported_provider' }, { status: 404 });
  }

  const rawBody = await request.text();
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  if (provider === 'paymob') {
    const hmacSecret = process.env.PAYMOB_HMAC_SECRET?.trim();
    if (!hmacSecret) {
      return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 });
    }

    const obj = (parsed.obj || parsed) as PaymobTransactionObj;
    const hmac =
      request.nextUrl.searchParams.get('hmac') ||
      request.headers.get('x-paymob-hmac') ||
      (typeof parsed.hmac === 'string' ? parsed.hmac : null);

    if (!verifyPaymobHmac(obj, hmac, hmacSecret)) {
      return NextResponse.json({ error: 'invalid_signature' }, { status: 401 });
    }

    const isSuccess = obj.success === true || obj.success === 'true';
    const isPending = obj.pending === true || obj.pending === 'true';
    if (!isSuccess || isPending) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'not_paid' });
    }

    const orderId = String(obj.order?.merchant_order_id || obj.order?.id || '').trim();
    const txId = String(obj.id || '').trim();
    const amountPiasters = Number(obj.amount_cents || 0);

    if (!orderId || !txId || !Number.isFinite(amountPiasters)) {
      return NextResponse.json({ error: 'invalid_webhook_fields' }, { status: 400 });
    }

    const result = fulfillPaymentWebhook({
      eventId: `paymob:${txId}`,
      provider: 'paymob',
      orderId,
      paidAmountPiasters: Math.trunc(amountPiasters),
      providerRef: txId,
      rawPayload: rawBody,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ ok: true, idempotent: Boolean(result.idempotent) });
  }

  // Fawry Webhook Callback
  const fawryKey = process.env.FAWRY_SECURITY_KEY?.trim();
  if (!fawryKey) {
    return NextResponse.json({ error: 'webhook_not_configured' }, { status: 503 });
  }

  const fawryPayload = parsed as FawryCallbackPayload;
  if (!verifyFawrySignature(fawryPayload, fawryKey)) {
    return NextResponse.json({ error: 'invalid_signature' }, { status: 401 });
  }

  if (fawryPayload.orderStatus !== 'PAID') {
    return NextResponse.json({ ok: true, ignored: true, reason: 'not_paid' });
  }

  const orderId = String(fawryPayload.merchantRefNumber || '').trim();
  const fawryRef = String(fawryPayload.fawryRefNumber || '').trim();
  const paidEgp = Number(fawryPayload.paymentAmount || 0);
  if (!orderId || !fawryRef || !Number.isFinite(paidEgp)) {
    return NextResponse.json({ error: 'invalid_webhook_fields' }, { status: 400 });
  }

  const result = fulfillPaymentWebhook({
    eventId: `fawry:${fawryRef}`,
    provider: 'fawry',
    orderId,
    paidAmountPiasters: Math.round(paidEgp * 100),
    providerRef: fawryRef,
    rawPayload: rawBody,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ ok: true, idempotent: Boolean(result.idempotent) });
}
