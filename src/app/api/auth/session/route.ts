import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  getAdminEmails,
  getSessionSecret,
  signSession,
  toPublicUser,
  verifySession,
  type SessionPayload,
} from '@/lib/session';
import { upsertUser } from '@/lib/store';

/**
 * Session endpoints.
 *
 * The role is decided HERE, from a server-side allowlist — never from the
 * request body. That is what makes an admin session unobtainable by a client
 * that simply claims to be an admin.
 */

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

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
  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ user: null, configured: false });
  }

  const payload = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret);
  return NextResponse.json({ user: payload ? toPublicUser(payload) : null, configured: true });
}

export async function POST(request: NextRequest) {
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

  let body: {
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
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'invalid_email', message: 'صيغة البريد الإلكتروني غير صحيحة.' }, { status: 400 });
  }

  const password = (body.password || '').trim();
  if (!password || password.length < 6) {
    return NextResponse.json(
      { error: 'invalid_password', message: 'كلمة المرور مطلوبة ويجب أن لا تقل عن 6 أحرف.' },
      { status: 400 }
    );
  }

  // Server decides the role based on explicit ADMIN_EMAILS allowlist
  const adminEmails = getAdminEmails();
  const isAdmin = adminEmails.length > 0 && adminEmails.includes(email);

  if (isAdmin) {
    // Admin password must be explicitly set and matched
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword || password !== adminPassword) {
      return NextResponse.json(
        { error: 'invalid_credentials', message: 'بيانات الدخول غير صحيحة.' },
        { status: 401 }
      );
    }
  }

  const role: SessionPayload['role'] = isAdmin ? 'admin' : 'student';

  // Register/refresh the account in the server-side store — this is the data the
  // admin dashboard reports (signups, grades, phones, last login).
  try {
    await upsertUser({
      email,
      name: (body.name || '').trim() || undefined,
      role,
      gradeId: body.gradeId,
      studentPhone: body.studentPhone,
      parentPhone: body.parentPhone,
    });
  } catch (e) {
    console.error('session: failed to register user', e);
  }

  const payload: SessionPayload = {
    id: `${role}-${email}`,
    email,
    role,
    name: (body.name || '').trim() || (role === 'admin' ? 'مشرف المنصة' : 'طالب'),
    gradeId: body.gradeId || 'grade-2',
    studentPhone: (body.studentPhone || '').trim() || undefined,
    parentPhone: (body.parentPhone || '').trim() || undefined,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };

  const token = await signSession(payload, secret);
  const response = NextResponse.json({ user: toPublicUser(payload) });
  response.cookies.set(SESSION_COOKIE, token, cookieOptions());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  return response;
}
