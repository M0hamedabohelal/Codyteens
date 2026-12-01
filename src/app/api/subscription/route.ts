export const runtime = 'nodejs';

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
import { updateUserSubscription } from '@/lib/server/db';
import {
  getUserById,
  getUserByEmail,
  redeemVoucherTransaction,
  checkRateLimit,
  recordFailedAttempt,
  clearRateLimit,
} from '@/lib/server/db';
import { validateOrigin, getClientIp } from '@/lib/server/security';

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  };
}

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json(
      { error: 'forbidden', message: 'طلب غير مصرح به.' },
      { status: 403 }
    );
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ authenticated: false, subscriptionType: 'none', subscribedUnitIds: [] });
  }

  const payload = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret);
  if (!payload) {
    return NextResponse.json({ authenticated: false, subscriptionType: 'none', subscribedUnitIds: [] });
  }

  // If student, check persistent database & session version
  if (payload.role === 'student') {
    const user = getUserById(payload.id) || getUserByEmail(payload.email);
    if (!user) {
      return NextResponse.json({ authenticated: false, subscriptionType: 'none', subscribedUnitIds: [] });
    }
    if ((payload.sessionVersion ?? 1) !== (user.session_version || 1)) {
      return NextResponse.json({ authenticated: false, subscriptionType: 'none', subscribedUnitIds: [] });
    }
    let units: string[] = [];
    try {
      units = JSON.parse(user.subscribed_unit_ids || '[]');
    } catch {
      units = [];
    }
    return NextResponse.json({
      authenticated: true,
      subscriptionType: user.subscription_type,
      subscribedUnitIds: units,
    });
  }

  return NextResponse.json({
    authenticated: true,
    subscriptionType: payload.subscriptionType || 'none',
    subscribedUnitIds: payload.subscribedUnitIds || [],
  });
}

export async function POST(request: NextRequest) {
  // 1. Origin / CSRF Check (Resolves P1-3)
  if (!validateOrigin(request)) {
    return NextResponse.json(
      { error: 'forbidden', message: 'طلب غير مصرح به (فشل التحقق من أصل الطلب).' },
      { status: 403 }
    );
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }

  const payload = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret);
  if (!payload) {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول أولاً لتفعيل الاشتراك.' },
      { status: 401 }
    );
  }

  // 2. Rate Limiting on voucher redemption (Resolves P0-5, P1-A)
  // Keyed on user ID to prevent voucher guessing across rotated X-Forwarded-For headers
  const clientIp = getClientIp(request);
  const userRateLimitKey = `redeem:user:${payload.id}`;
  const ipRateLimitKey = `redeem:ip:${clientIp}`;

  const userRateLimit = checkRateLimit(userRateLimitKey, 5, 15 * 60);
  const ipRateLimit = checkRateLimit(ipRateLimitKey, 15, 15 * 60);

  if (!userRateLimit.allowed || !ipRateLimit.allowed) {
    const retryAfter = Math.max(userRateLimit.retryAfter || 60, ipRateLimit.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح من محاولات إدخال الأكواد (5 محاولات). يرجى الانتظار ${Math.ceil(
          retryAfter / 60
        )} دقيقة قبل المحاولة مرة أخرى.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfter) },
      }
    );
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

  const { action, code, unitId } = body;

  if (action === 'redeem') {
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 5) {
      return NextResponse.json(
        { error: 'invalid_code', message: 'كود الشحن المدخل غير صالح أو غير مكتمل.' },
        { status: 400 }
      );
    }

    // Sanitize unitId input (Resolves P1-4)
    let sanitizedUnitId: string | undefined = undefined;
    if (unitId && typeof unitId === 'string') {
      const trimmed = unitId.trim();
      if (/^(unit-[1-4]|g1-unit-[1-4])$/.test(trimmed)) {
        sanitizedUnitId = trimmed;
      }
    }

    // Atomic DB transaction handling: voucher lookup, redemption record, user DB update (Resolves P0-3, P0-5, P1-10)
    const result = redeemVoucherTransaction(
      cleanCode,
      payload.id,
      payload.gradeId || 'grade-1',
      sanitizedUnitId
    );

    if (!result.success) {
      recordFailedAttempt(userRateLimitKey, 15 * 60);
      recordFailedAttempt(ipRateLimitKey, 15 * 60);
      return NextResponse.json(
        { error: result.error || 'invalid_code', message: result.message },
        { status: 400 }
      );
    }

    clearRateLimit(userRateLimitKey);
    clearRateLimit(ipRateLimitKey);

    // Update HMAC session cookie with the new verified entitlements
    const updatedPayload: SessionPayload = {
      ...payload,
      subscriptionType: result.newSubscriptionType,
      subscribedUnitIds: result.newUnits,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    };

    const token = await signSession(updatedPayload, secret);

    // Persist the granted entitlement in SQLite (the only user source of truth).
    updateUserSubscription(
      payload.id,
      result.newSubscriptionType || 'unit',
      result.newUnits || []
    );

    const response = NextResponse.json({
      success: true,
      message: result.message,
      user: toPublicUser(updatedPayload),
    });

    response.cookies.set(SESSION_COOKIE, token, cookieOptions());
    return response;
  }

  return NextResponse.json({ error: 'invalid_action' }, { status: 400 });
}
