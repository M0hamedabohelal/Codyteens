import { getDb } from './connection';

/**
 * Rate Limiting using database for persistence across worker restarts.
 *
 * Window policy: FIXED WINDOW.
 * The first attempt in a window establishes `reset_at = now + windowSeconds`.
 * Subsequent attempts within that active window increment `attempts` without
 * extending `reset_at`. Once `reset_at <= now`, the window expires and the
 * next attempt starts a fresh window with `attempts = 1`.
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number,
  _windowSeconds: number,
): { allowed: boolean; remaining: number; retryAfter?: number } {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').run(now);

  const record = db.prepare('SELECT attempts, reset_at FROM rate_limits WHERE key = ?').get(key) as
    { attempts: number; reset_at: number } | undefined;

  if (!record) {
    return { allowed: true, remaining: maxAttempts };
  }

  if (record.attempts >= maxAttempts) {
    const retryAfter = Math.max(1, record.reset_at - now);
    return { allowed: false, remaining: 0, retryAfter };
  }

  return { allowed: true, remaining: maxAttempts - record.attempts };
}

/**
 * Atomically checks and consumes one attempt across one or more rate-limit keys
 * in a single IMMEDIATE transaction, preventing concurrent requests from racing
 * past `maxAttempts`. Uses fixed-window semantics for `reset_at`.
 */
export function consumeRateLimits(
  checks: Array<{ key: string; maxAttempts: number; windowSeconds: number }>,
): { allowed: boolean; retryAfter: number } {
  if (checks.length === 0) return { allowed: true, retryAfter: 0 };

  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').run(now);

    const selectStmt = db.prepare('SELECT attempts, reset_at FROM rate_limits WHERE key = ?');
    for (const check of checks) {
      const record = selectStmt.get(check.key) as
        { attempts: number; reset_at: number } | undefined;
      if (record && record.attempts >= check.maxAttempts) {
        const retryAfter = Math.max(1, record.reset_at - now);
        db.exec('COMMIT;');
        return { allowed: false, retryAfter };
      }
    }

    const upsertStmt = db.prepare(`
      INSERT INTO rate_limits (key, attempts, reset_at)
      VALUES (?, 1, ?)
      ON CONFLICT(key) DO UPDATE SET
        attempts = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.attempts + 1 END,
        reset_at = CASE WHEN rate_limits.reset_at <= ? THEN excluded.reset_at ELSE rate_limits.reset_at END
    `);

    for (const check of checks) {
      const resetAt = now + check.windowSeconds;
      upsertStmt.run(check.key, resetAt, now, now);
    }

    db.exec('COMMIT;');
    return { allowed: true, retryAfter: 0 };
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }
}

export function recordFailedAttempt(key: string, windowSeconds: number): void {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  const resetAt = now + windowSeconds;

  db.prepare(
    `
    INSERT INTO rate_limits (key, attempts, reset_at)
    VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.attempts + 1 END,
      reset_at = CASE WHEN rate_limits.reset_at <= ? THEN excluded.reset_at ELSE rate_limits.reset_at END
  `,
  ).run(key, resetAt, now, now);
}

export function clearRateLimit(key: string): void {
  const db = getDb();
  db.prepare('DELETE FROM rate_limits WHERE key = ?').run(key);
}
