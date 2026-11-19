import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getSessionSecret,
  verifySession,
  signSession,
  toPublicUser,
  type SessionPayload,
} from '@/lib/session';

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  };
}

/**
 * Server-side voucher catalog (stored securely on the server, never sent to client).
 */
const SERVER_VOUCHERS: Record<string, { plan: 'term' | 'unit'; unitIds?: string[]; maxUses: number; usedCount: number }> = {
  'CODY-TERM-2026': { plan: 'term', maxUses: 100, usedCount: 0 },
  'THANWEYA-TERM-2026': { plan: 'term', maxUses: 50, usedCount: 0 },
  'VIP-EXCELLENCE-2026': { plan: 'term', maxUses: 25, usedCount: 0 },
  'UNIT-ACCESS-2026': { plan: 'unit', maxUses: 50, usedCount: 0 },
};

export async function GET(request: NextRequest) {
  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ authenticated: false, subscriptionType: 'none', subscribedUnitIds: [] });
  }

  const payload = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret);
  if (!payload) {
    return NextResponse.json({ authenticated: false, subscriptionType: 'none', subscribedUnitIds: [] });
  }

  return NextResponse.json({
    authenticated: true,
    subscriptionType: payload.subscriptionType || 'none',
    subscribedUnitIds: payload.subscribedUnitIds || [],
  });
}

export async function POST(request: NextRequest) {
  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }

  const payload = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret);
  if (!payload) {
    return NextResponse.json({ error: 'unauthorized', message: 'يرجى تسجيل الدخول أولاً لتفعيل الاشتراك.' }, { status: 401 });
  }

  let body: {
    action?: string;
    code?: string;
    plan?: 'unit' | 'term';
    unitId?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const { action, code, plan, unitId } = body;

  if (action === 'redeem') {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 5) {
      return NextResponse.json(
        { error: 'invalid_code', message: 'كود الشحن المدخل غير صالح أو غير مكتمل.' },
        { status: 400 }
      );
    }

    const voucher = SERVER_VOUCHERS[cleanCode];
    if (!voucher || voucher.usedCount >= voucher.maxUses) {
      return NextResponse.json(
        { error: 'invalid_code', message: 'كود الشحن المدخل غير صالح أو منتهي الصلاحية.' },
        { status: 400 }
      );
    }

    // Mark use
    voucher.usedCount += 1;

    // Grant entitlement server-side strictly derived from the voucher
    // Client-supplied `plan` is ignored to prevent privilege escalation (R-04)
    const voucherPlan: 'term' | 'unit' = voucher.plan;
    const newSubscriptionType: 'term' | 'unit' =
      payload.subscriptionType === 'term' || voucherPlan === 'term' ? 'term' : 'unit';

    const currentUnits = payload.subscribedUnitIds || [];
    const targetUnit = voucher.unitIds?.[0] || unitId || 'unit-1';
    const newUnits = newSubscriptionType === 'term'
      ? ['unit-1', 'unit-2', 'unit-3', 'unit-4']
      : Array.from(new Set([...currentUnits, targetUnit]));

    const updatedPayload: SessionPayload = {
      ...payload,
      subscriptionType: newSubscriptionType,
      subscribedUnitIds: newUnits,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    };

    const token = await signSession(updatedPayload, secret);
    const response = NextResponse.json({
      success: true,
      message: `تم التحقق بنجاح من الكود الأكاديمي. تم تفعيل الاشتراك لحسابك.`,
      user: toPublicUser(updatedPayload),
    });

    response.cookies.set(SESSION_COOKIE, token, cookieOptions());
    return response;
  }

  return NextResponse.json({ error: 'invalid_action' }, { status: 400 });
}
