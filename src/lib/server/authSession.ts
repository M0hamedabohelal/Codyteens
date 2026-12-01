import type { NextRequest } from 'next/server';
import {
  SESSION_COOKIE,
  getAdminEmails,
  getSessionSecret,
  verifySession,
  type SessionPayload,
} from '@/lib/session';
import { getUserByEmail, getUserById, type UserRecord } from '@/lib/server/db';

export type AuthenticatedSession =
  | {
      kind: 'admin';
      payload: SessionPayload;
      user: null;
    }
  | {
      kind: 'student';
      payload: SessionPayload;
      user: UserRecord;
    };

/**
 * Resolves and validates the active session against live server state:
 * - Verifies HMAC signature, expiry, `jti`, and `iat`.
 * - Checks `role === 'admin'` BEFORE student DB lookup, re-verifying `ADMIN_EMAILS`.
 * - For students, loads the live DB user and enforces `session_version` + `password_changed_at`.
 */
export async function resolveAuthenticatedSession(
  request: NextRequest,
): Promise<AuthenticatedSession | null> {
  const secret = getSessionSecret();
  if (!secret) return null;

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const payload = await verifySession(token, secret);
  if (!payload) return null;

  if (payload.role === 'admin') {
    const adminEmails = getAdminEmails();
    if (!adminEmails.includes(payload.email.trim().toLowerCase())) {
      return null;
    }
    return {
      kind: 'admin',
      payload,
      user: null,
    };
  }

  const dbUser = getUserById(payload.id) || getUserByEmail(payload.email);
  if (!dbUser || dbUser.role !== 'student') {
    return null;
  }

  const tokenVersion = payload.sessionVersion ?? 1;
  if (tokenVersion !== (dbUser.session_version || 1)) {
    return null;
  }

  if (
    dbUser.password_changed_at > 0 &&
    (payload.iat ?? 0) < Math.floor(dbUser.password_changed_at / 1000)
  ) {
    return null;
  }

  return {
    kind: 'student',
    payload,
    user: dbUser,
  };
}
