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

  let body: { email?: string; name?: string; gradeId?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const email = (body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'invalid_email' }, { status: 400 });
  }

  // Server decides the role. A client claiming "admin" gets nothing.
  const role: SessionPayload['role'] = getAdminEmails().includes(email) ? 'admin' : 'student';

  const payload: SessionPayload = {
    id: `${role}-${email}`,
    email,
    role,
    name: (body.name || '').trim() || (role === 'admin' ? 'مشرف المنصة' : 'طالب'),
    gradeId: body.gradeId || 'grade-2',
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
