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
import { getVoucherUsage, recordVoucherUse, updateUserSubscription } from '@/lib/store';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';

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
 * Usage counters live in the persistent store so they survive restarts.
 */
const SERVER_VOUCHERS: Record<string, { plan: 'term' | 'unit'; unitIds?: string[]; maxUses: number }> = {
  'CODY-TERM-2026': { plan: 'term', maxUses: 100 },
  'THANWEYA-TERM-2026': { plan: 'term', maxUses: 50 },
  'VIP-EXCELLENCE-2026': { plan: 'term', maxUses: 25 },
  'UNIT-ACCESS-2026': { plan: 'unit', maxUses: 50 },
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
    unitIds?: string[];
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
    const usage = await getVoucherUsage(cleanCode);
    const usedCount = usage?.usedCount || 0;
    if (!voucher || usedCount >= voucher.maxUses) {
      return NextResponse.json(
        { error: 'invalid_code', message: 'كود الشحن المدخل غير صالح أو منتهي الصلاحية.' },
        { status: 400 }
      );
    }

    // Mark use (persisted, survives server restarts)
    await recordVoucherUse(cleanCode, voucher.plan, voucher.maxUses);

    // Item ids are grade-scoped (g1-unit-1 vs unit-1, track-python, ...); only ids
    // belonging to the student's own grade are accepted — everything else is junk.
    const gradePricing = GRADE_PRICING[payload.gradeId || 'grade-2'] || GRADE_PRICING['grade-2'];
    const gradeItemIds = new Set(gradePricing.individualItems.map(i => i.id));
    const gradeUnitIds = gradePricing.individualItems.filter(i => i.category === 'theoretical').map(i => i.id);

    // Grant entitlement server-side strictly derived from the voucher
    // Client-supplied `plan` is ignored to prevent privilege escalation (R-04)
    const voucherPlan: 'term' | 'unit' = voucher.plan;
    const newSubscriptionType: 'term' | 'unit' =
      payload.subscriptionType === 'term' || voucherPlan === 'term' ? 'term' : 'unit';

    const currentUnits = payload.subscribedUnitIds || [];
    // Unit vouchers activate every item the student selected at checkout (within their grade),
    // falling back to the single unitId and then the first grade unit.
    const requestedIds = [
      ...(Array.isArray(body.unitIds) ? body.unitIds : []),
      unitId,
    ].filter((id): id is string => typeof id === 'string' && gradeItemIds.has(id));
    const grantedUnits = requestedIds.length > 0
      ? requestedIds
      : [gradeUnitIds[0] || 'unit-1'];
    const newUnits = newSubscriptionType === 'term'
      ? gradeUnitIds
      : Array.from(new Set([...currentUnits, ...grantedUnits]));

    const updatedPayload: SessionPayload = {
      ...payload,
      subscriptionType: newSubscriptionType,
      subscribedUnitIds: newUnits,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    };

    const token = await signSession(updatedPayload, secret);

    // Persist the granted entitlement so the admin dashboard reports it.
    try {
      await updateUserSubscription(payload.email, newSubscriptionType, newUnits);
    } catch (e) {
      console.error('subscription: failed to persist entitlement', e);
    }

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
