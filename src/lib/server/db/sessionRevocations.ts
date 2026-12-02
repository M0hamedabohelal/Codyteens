import { getDb } from './connection';

/**
 * Per-user revoked session token ids (`jti`).
 *
 * `verifySession` in `src/lib/session.ts` stays signature-only (it must run
 * in the Edge/Node proxy without database access), so revocation is enforced
 * by the server-side resolvers that call it: `resolveAuthenticatedSession`
 * and `requireAdmin`. Call `revokeSessionJti` from logout / password-change
 * flows so a stolen token stops working even before its `exp`.
 */
export function revokeSessionJti(jti: string, userId: string): void {
  if (!jti || !userId) return;
  const db = getDb();
  db.prepare(
    `INSERT OR IGNORE INTO session_revoked_jtis (jti, user_id, revoked_at) VALUES (?, ?, ?)`,
  ).run(jti, userId, Date.now());
}

export function isSessionJtiRevoked(jti: string | undefined | null): boolean {
  if (!jti) return false;
  const db = getDb();
  const row = db.prepare('SELECT jti FROM session_revoked_jtis WHERE jti = ?').get(jti) as
    | { jti: string }
    | undefined;
  return Boolean(row);
}
