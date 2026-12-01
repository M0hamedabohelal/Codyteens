export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getAdminEmails,
  getSessionSecret,
  signSession,
  toPublicUser,
  type SessionPayload,
} from '@/lib/session';
import {
  getUserByEmail,
  createUser,
  verifyPassword,
  checkRateLimit,
  recordFailedAttempt,
  clearRateLimit,
} from '@/lib/server/db';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin, getClientIp } from '@/lib/server/security';
import { verifyAdminPassword } from '@/lib/server/adminAuth';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const EGYPT_PHONE_RE = /^01[0125][0-9]{8}$/;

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
    return NextResponse.json({ user: null, configured: false });
  }

  const rawToken = request.cookies.get(SESSION_COOKIE)?.value;
  if (!rawToken) {
    return NextResponse.json({ user: null, configured: true });
  }

  let resolved: Awaited<ReturnType<typeof resolveAuthenticatedSession>> = null;
  try {
    resolved = await resolveAuthenticatedSession(request);
  } catch (e) {
    console.error('[session] failed to resolve user from database', e);
    return NextResponse.json({ user: null, configured: true, degraded: true });
  }

  if (!resolved) {
    const response = NextResponse.json({ user: null, configured: true });
    response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
    return response;
  }

  if (resolved.kind === 'admin') {
    const hasAdminAuth = Boolean(process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.ADMIN_PASSWORD);
    if (!hasAdminAuth) {
      const response = NextResponse.json({ user: null, configured: true });
      response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
      return response;
    }
    return NextResponse.json({ user: toPublicUser(resolved.payload), configured: true });
  }

  const user = resolved.user;
  let units: string[] = [];
  try {
    units = JSON.parse(user.subscribed_unit_ids || '[]');
  } catch {
    units = [];
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      gradeId: user.grade_id,
      studentPhone: user.student_phone || undefined,
      parentPhone: user.parent_phone || undefined,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`,
      subscriptionType: user.subscription_type,
      subscribedUnitIds: units,
    },
    configured: true,
  });
}

export async function POST(request: NextRequest) {
  // 1. CSRF / Origin Protection (Resolves P1-3)
  if (!validateOrigin(request)) {
    return NextResponse.json(
      { error: 'forbidden', message: 'طلب غير مصرح به (فشل التحقق من مصدر الطلب).' },
      { status: 403 }
    );
  }

  // 2. Session Secret check
  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json(
      {
        error: 'server_not_configured',
        message: 'SESSION_SECRET غير مضبوط على السيرفر (32 حرفاً على الأقل).',
      },
      { status: 500 }
    );
  }

  // 3. Body validation
  let body: {
    action?: string;
    email?: string;
    password?: string;
    name?: string;
    gradeId?: string;
    studentPhone?: string;
    parentPhone?: string;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: 'invalid_email', message: 'صيغة البريد الإلكتروني غير صحيحة.' },
      { status: 400 }
    );
  }

  const password = (body.password || '').trim();
  if (!password || password.length < 8) {
    return NextResponse.json(
      { error: 'invalid_password', message: 'كلمة المرور مطلوبة ويجب ألا تقل عن 8 أحرف.' },
      { status: 400 }
    );
  }

  // 4. Rate Limiting:
  // Keyed on email to prevent brute-forcing an account via rotated X-Forwarded-For headers (Resolves P1-A).
  // Also keyed on client IP to prevent distributed spraying.
  const clientIp = getClientIp(request);
  const emailRateLimitKey = `auth:email:${email}`;
  const ipRateLimitKey = `auth:ip:${clientIp}`;

  const emailRateLimit = checkRateLimit(emailRateLimitKey, 5, 15 * 60);
  const ipRateLimit = checkRateLimit(ipRateLimitKey, 20, 15 * 60);

  if (!emailRateLimit.allowed || !ipRateLimit.allowed) {
    const retryAfter = Math.max(emailRateLimit.retryAfter || 60, ipRateLimit.retryAfter || 60);
    return NextResponse.json(
      {
        error: 'rate_limited',
        message: `تم تجاوز الحد المسموح من محاولات الدخول (5 محاولات). يرجى الانتظار ${Math.ceil(
          retryAfter / 60
        )} دقيقة قبل المحاولة مرة أخرى.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfter) },
      }
    );
  }

  const adminEmails = getAdminEmails();
  const isAdmin = adminEmails.length > 0 && adminEmails.includes(email);

  // 5. Flow A: Admin Login
  if (isAdmin) {
    const hasAdminSecret = Boolean(process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD);
    if (!hasAdminSecret) {
      console.error('[AdminAuth] Neither ADMIN_PASSWORD_HASH nor ADMIN_PASSWORD is set.');
      return NextResponse.json(
        { error: 'configuration_error', message: 'خطأ في إعدادات النظام الإداري.' },
        { status: 500 }
      );
    }

    if (!verifyAdminPassword(password)) {
      recordFailedAttempt(emailRateLimitKey, 15 * 60);
      recordFailedAttempt(ipRateLimitKey, 15 * 60);
      return NextResponse.json(
        { error: 'invalid_credentials', message: 'بيانات الدخول غير صحيحة.' },
        { status: 401 }
      );
    }

    clearRateLimit(emailRateLimitKey);
    clearRateLimit(ipRateLimitKey);

    const payload: SessionPayload = {
      id: `admin-${email}`,
      email,
      role: 'admin',
      name: (body.name || '').trim() || 'مشرف المنصة',
      gradeId: body.gradeId || 'grade-2',
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    };

    const token = await signSession(payload, secret);
    const response = NextResponse.json({ user: toPublicUser(payload) });
    response.cookies.set(SESSION_COOKIE, token, cookieOptions());
    return response;
  }

  // 6. Flow B: Student Signup (explicit action === 'signup' ONLY)
  const isSignup = body.action === 'signup';

  if (isSignup) {
    // Signup rate limit per IP
    const signupIpKey = `auth:signup:${clientIp}`;
    const signupLimit = checkRateLimit(signupIpKey, 10, 15 * 60);
    if (!signupLimit.allowed) {
      return NextResponse.json(
        {
          error: 'rate_limited',
          message: `تم تجاوز الحد المسموح لإنشاء الحسابات. يرجى الانتظار ${Math.ceil(
            (signupLimit.retryAfter || 60) / 60
          )} دقيقة.`,
        },
        { status: 429, headers: { 'Retry-After': String(signupLimit.retryAfter || 60) } }
      );
    }

    // Validate gradeId strictly (Resolves P2: grade-99 bypass)
    if (body.gradeId && !['grade-1', 'grade-2'].includes(body.gradeId)) {
      return NextResponse.json(
        { error: 'invalid_grade_id', message: 'الصف الدراسي المحدد غير صحيح. الخيارات المتاحة: grade-1 أو grade-2.' },
        { status: 400 }
      );
    }

    const studentName = (body.name || '').trim();
    if (studentName.length < 3) {
      return NextResponse.json(
        { error: 'invalid_name', message: 'يرجى إدخال اسم الطالب ثلاثي أو رباعي.' },
        { status: 400 }
      );
    }

    const studentPhone = (body.studentPhone || '').trim().replace(/\s+/g, '');
    const parentPhone = (body.parentPhone || '').trim().replace(/\s+/g, '');

    if (studentPhone && !EGYPT_PHONE_RE.test(studentPhone)) {
      return NextResponse.json(
        { error: 'invalid_phone', message: 'رقم هاتف الطالب يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.' },
        { status: 400 }
      );
    }

    if (parentPhone && !EGYPT_PHONE_RE.test(parentPhone)) {
      return NextResponse.json(
        { error: 'invalid_phone', message: 'رقم هاتف ولي الأمر يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.' },
        { status: 400 }
      );
    }

    // Check existing student in DB
    const existing = getUserByEmail(email);
    if (existing) {
      recordFailedAttempt(signupIpKey, 15 * 60);
      return NextResponse.json(
        { error: 'email_exists', message: 'هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.' },
        { status: 409 }
      );
    }

    // Create new persistent user (Resolves P0-1, P0-3)
    const newUser = createUser({
      name: studentName,
      email,
      password,
      gradeId: body.gradeId === 'grade-2' ? 'grade-2' : 'grade-1',
      studentPhone,
      parentPhone,
      role: 'student',
    });

    clearRateLimit(emailRateLimitKey);
    clearRateLimit(ipRateLimitKey);

    // Cookie session payload omits raw PII phone numbers (Resolves P1-5)
    const payload: SessionPayload = {
      id: newUser.id,
      email: newUser.email,
      role: 'student',
      name: newUser.name,
      gradeId: newUser.grade_id,
      subscriptionType: 'none',
      subscribedUnitIds: [],
      sessionVersion: newUser.session_version,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    };

    const token = await signSession(payload, secret);
    const response = NextResponse.json({
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name,
        gradeId: newUser.grade_id,
        studentPhone: newUser.student_phone || undefined,
        parentPhone: newUser.parent_phone || undefined,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(newUser.name)}`,
        subscriptionType: 'none',
        subscribedUnitIds: [],
      },
    });

    response.cookies.set(SESSION_COOKIE, token, cookieOptions());
    return response;
  }

  // 7. Flow C: Student Login (Verifies hashed password against database)
  const existingUser = getUserByEmail(email);
  if (!existingUser || !verifyPassword(password, existingUser.password_hash)) {
    recordFailedAttempt(emailRateLimitKey, 15 * 60);
    recordFailedAttempt(ipRateLimitKey, 15 * 60);
    return NextResponse.json(
      { error: 'invalid_credentials', message: 'بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور.' },
      { status: 401 }
    );
  }

  clearRateLimit(emailRateLimitKey);
  clearRateLimit(ipRateLimitKey);

  let units: string[] = [];
  try {
    units = JSON.parse(existingUser.subscribed_unit_ids || '[]');
  } catch {
    units = [];
  }

  // Cookie session payload carries verified subscription from DB (Resolves P0-3, P1-5)
  const payload: SessionPayload = {
    id: existingUser.id,
    email: existingUser.email,
    role: 'student',
    name: existingUser.name,
    gradeId: existingUser.grade_id,
    subscriptionType: existingUser.subscription_type,
    subscribedUnitIds: units,
    sessionVersion: existingUser.session_version,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };

  const token = await signSession(payload, secret);
  const response = NextResponse.json({
    user: {
      id: existingUser.id,
      email: existingUser.email,
      role: existingUser.role,
      name: existingUser.name,
      gradeId: existingUser.grade_id,
      studentPhone: existingUser.student_phone || undefined,
      parentPhone: existingUser.parent_phone || undefined,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(existingUser.name)}`,
      subscriptionType: existingUser.subscription_type,
      subscribedUnitIds: units,
    },
  });

  response.cookies.set(SESSION_COOKIE, token, cookieOptions());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  return response;
}
