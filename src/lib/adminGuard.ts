/**
 * Guard for /api/admin/* route handlers: verifies the signed session cookie
 * and requires the admin role. The middleware only guards /admin *pages*, so
 * API routes must enforce this themselves.
 */
import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  getAdminEmails,
  getSessionSecret,
  verifySession,
  type SessionPayload,
} from '@/lib/session';

export async function requireAdmin(request: NextRequest): Promise<SessionPayload | null> {
  const secret = getSessionSecret();
  if (!secret) return null;
  const payload = await verifySession(request.cookies.get(SESSION_COOKIE)?.value, secret);
  if (!payload || payload.role !== 'admin') return null;

  const adminEmails = getAdminEmails();
  if (!adminEmails.includes(payload.email.trim().toLowerCase())) {
    return null;
  }

  return payload;
}

export function adminDenied() {
  return NextResponse.json(
    { error: 'forbidden', message: 'هذه الصفحة مخصصة للمشرفين فقط.' },
    { status: 403 },
  );
}
