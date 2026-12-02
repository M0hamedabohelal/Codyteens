#!/usr/bin/env node
/**
 * Cleanup for expired payment orders and stale revoked session JTIs.
 *
 * Run:  node scripts/cleanup-expired.mjs
 *        CODYTEENS_DATA_DIR=/path/to/data node scripts/cleanup-expired.mjs
 *   or: npm run cleanup
 *
 * This is a plain node script (no TS import chain), so it opens the SQLite
 * database directly and runs the exact SQL of the two server functions it
 * mirrors — keep them in sync:
 *   - purgeExpiredPendingOrders() in src/lib/server/payments/orderCreation.ts
 *   - pruneExpiredRevokedJtis()  in src/lib/server/db/sessionRevocations.ts
 *     (cutoff = now - SESSION_MAX_AGE, 7 days, src/lib/session.ts)
 *
 * The database path follows the same rule as connection.ts:
 * CODYTEENS_DATA_DIR (when set) or ./data/codyteens.db. The script refuses
 * to run under VITEST so it can never touch a test database, and it never
 * creates a database — if the file does not exist there is nothing to clean.
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

if (process.env.VITEST) {
  console.error('cleanup-expired.mjs must not run under VITEST.');
  process.exit(1);
}

const configuredDir = process.env.CODYTEENS_DATA_DIR?.trim();
const dataDir = configuredDir ? path.resolve(configuredDir) : path.join(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'codyteens.db');

if (!fs.existsSync(dbPath)) {
  console.log(`No database at ${dbPath} — nothing to clean.`);
  process.exit(0);
}

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA busy_timeout = 10000;');

const now = Date.now();
const expiredOrders = db
  .prepare(
    `DELETE FROM payment_orders WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at <= ?`,
  )
  .run(now);
const SESSION_MAX_AGE_MS = 60 * 60 * 24 * 7 * 1000; // 7 days, mirrors SESSION_MAX_AGE
const revokedJtis = db
  .prepare('DELETE FROM session_revoked_jtis WHERE revoked_at <= ?')
  .run(now - SESSION_MAX_AGE_MS);

console.log(
  `Cleanup done (${dbPath}): ${Number(expiredOrders.changes)} expired pending order(s) purged, ${Number(revokedJtis.changes)} stale revoked session(s) pruned.`,
);
db.close();
