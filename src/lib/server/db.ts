import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DEFAULT_ACTIVE_SEMESTER, isTermLockedForGrade, normalizeSemester } from '@/lib/academicTerm';
import { emptyProgress, recordExamResult as applyExamResult } from '@/features/progress/lib/progressRules';
import type { ExamResult, StudentProgress } from '@/shared/types';

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: 'student' | 'admin';
  grade_id: string;
  student_phone: string;
  parent_phone: string;
  subscription_type: 'none' | 'unit' | 'term';
  subscribed_unit_ids: string; // JSON string array
  session_version: number;
  password_changed_at: number;
  created_at: number;
  updated_at: number;
}

export interface VoucherRecord {
  code: string;
  plan: 'unit' | 'term';
  grade_id: string | null;
  unit_ids: string; // JSON string array
  max_uses: number;
  used_count: number;
  is_active: number;
  created_at: number;
}

let dbInstance: DatabaseSync | null = null;

export function resetTestDbForTesting(): void {
  if (process.env.VITEST && dbInstance) {
    try {
      dbInstance.close();
    } catch {}
    dbInstance = null;
  }
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const isVitest = Boolean(process.env.VITEST);
  let db: DatabaseSync;

  if (isVitest) {
    db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON;');
  } else {
    const configuredDir = process.env.CODYTEENS_DATA_DIR?.trim();
    const dataDir = configuredDir ? path.resolve(configuredDir) : path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, 'codyteens.db');
    db = new DatabaseSync(dbPath);
    // Enable WAL mode and busy timeout for better concurrency and integrity
    db.exec('PRAGMA busy_timeout = 10000;');
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
  }

  // Schema creation
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      grade_id TEXT NOT NULL DEFAULT 'grade-1',
      student_phone TEXT,
      parent_phone TEXT,
      subscription_type TEXT NOT NULL DEFAULT 'none',
      subscribed_unit_ids TEXT NOT NULL DEFAULT '[]',
      session_version INTEGER NOT NULL DEFAULT 1,
      password_changed_at INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

    CREATE TABLE IF NOT EXISTS progress (
      user_id TEXT PRIMARY KEY,
      selected_grade_id TEXT NOT NULL DEFAULT 'grade-2',
      completed_lessons TEXT NOT NULL DEFAULT '[]',
      completed_unit_exams TEXT NOT NULL DEFAULT '[]',
      completed_cumulative_exams TEXT NOT NULL DEFAULT '[]',
      completed_topics TEXT NOT NULL DEFAULT '[]',
      completed_topic_cumulative TEXT NOT NULL DEFAULT '[]',
      exam_results TEXT NOT NULL DEFAULT '{}',
      last_active_item TEXT,
      subscription_type TEXT NOT NULL DEFAULT 'none',
      subscribed_unit_ids TEXT NOT NULL DEFAULT '[]',
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      quiz_id TEXT NOT NULL,
      type TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      percentage INTEGER NOT NULL,
      passed INTEGER NOT NULL,
      answers TEXT NOT NULL DEFAULT '{}',
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_quiz ON quiz_attempts(user_id, quiz_id);

    CREATE TABLE IF NOT EXISTS vouchers (
      code TEXT PRIMARY KEY,
      plan TEXT NOT NULL,
      grade_id TEXT,
      unit_ids TEXT NOT NULL DEFAULT '[]',
      max_uses INTEGER NOT NULL DEFAULT 100,
      used_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS voucher_redemptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      voucher_code TEXT NOT NULL,
      user_id TEXT NOT NULL,
      redeemed_at INTEGER NOT NULL,
      UNIQUE(voucher_code, user_id),
      FOREIGN KEY (voucher_code) REFERENCES vouchers(code),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 1,
      reset_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      plan TEXT NOT NULL,
      grade_id TEXT NOT NULL,
      unit_ids TEXT NOT NULL DEFAULT '[]',
      amount_piasters INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      provider_ref TEXT,
      raw_payload TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_payment_orders_user ON payment_orders(user_id);

    CREATE TABLE IF NOT EXISTS payment_webhook_events (
      event_id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      order_id TEXT NOT NULL,
      received_at INTEGER NOT NULL
    );
  `);

  // Ensure new security columns exist on pre-existing SQLite databases.
  const userColumns = db
    .prepare('PRAGMA table_info(users)')
    .all() as Array<{ name: string }>;
  const userColNames = new Set(userColumns.map((c) => c.name));
  if (!userColNames.has('session_version')) {
    db.exec('ALTER TABLE users ADD COLUMN session_version INTEGER NOT NULL DEFAULT 1;');
  }
  if (!userColNames.has('password_changed_at')) {
    db.exec('ALTER TABLE users ADD COLUMN password_changed_at INTEGER NOT NULL DEFAULT 0;');
  }

  // Seed default vouchers strictly for testing suites.
  // In production, vouchers must NEVER be seeded with hardcoded defaults,
  // even if SEED_DEMO_VOUCHERS is present in the environment.
  const isProd = process.env.NODE_ENV === 'production';
  const shouldSeedVouchers = Boolean(process.env.VITEST) && !isProd;
  const TEST_VOUCHER_CODES = [
    'CODY-TERM-2026',
    'THANWEYA-TERM-2026',
    'VIP-EXCELLENCE-2026',
    'UNIT-ACCESS-2026',
  ];

  if (isProd && !process.env.VITEST) {
    // Defense in depth: ensure test voucher codes never remain active/unredeemed in production DB.
    const delStmt = db.prepare('DELETE FROM vouchers WHERE code = ? AND used_count = 0');
    const disableStmt = db.prepare('UPDATE vouchers SET is_active = 0 WHERE code = ?');
    for (const testCode of TEST_VOUCHER_CODES) {
      delStmt.run(testCode);
      disableStmt.run(testCode);
    }
  }

  if (shouldSeedVouchers) {
    const seedVouchers: Array<{ code: string; plan: 'term' | 'unit'; maxUses: number; unitIds: string[] }> = [
      { code: 'CODY-TERM-2026', plan: 'term', maxUses: 100, unitIds: [] },
      { code: 'THANWEYA-TERM-2026', plan: 'term', maxUses: 50, unitIds: [] },
      { code: 'VIP-EXCELLENCE-2026', plan: 'term', maxUses: 25, unitIds: [] },
      { code: 'UNIT-ACCESS-2026', plan: 'unit', maxUses: 50, unitIds: [] },
    ];

    const checkVoucher = db.prepare('SELECT code FROM vouchers WHERE code = ?');
    const insertVoucher = db.prepare(`
      INSERT INTO vouchers (code, plan, grade_id, unit_ids, max_uses, used_count, is_active, created_at)
      VALUES (?, ?, NULL, ?, ?, 0, 1, ?)
    `);

    const now = Date.now();
    for (const v of seedVouchers) {
      const existing = checkVoucher.get(v.code);
      if (!existing) {
        insertVoucher.run(v.code, v.plan, JSON.stringify(v.unitIds), v.maxUses, now);
      }
    }
  }

  dbInstance = db;
  return dbInstance;
}

/** Password hashing with scrypt and a random 16-byte salt (OWASP compliant) */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

/** Timing-safe password verification */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const parts = storedHash.split(':');
    if (parts.length !== 2) return false;
    const [salt, keyHex] = parts;
    const key = Buffer.from(keyHex, 'hex');
    const derivedKey = crypto.scryptSync(password, salt, 64);
    if (key.length !== derivedKey.length) return false;
    return crypto.timingSafeEqual(key, derivedKey);
  } catch {
    return false;
  }
}

export function getUserByEmail(email: string): UserRecord | null {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  const row = stmt.get(normalized) as UserRecord | undefined;
  return row || null;
}

export function getUserById(id: string): UserRecord | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  const row = stmt.get(id) as UserRecord | undefined;
  return row || null;
}

export function createUser(data: {
  name: string;
  email: string;
  password: string;
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  role?: 'student' | 'admin';
}): UserRecord {
  const db = getDb();
  const id = `usr_${crypto.randomUUID()}`;
  const normalizedEmail = data.email.trim().toLowerCase();
  const passwordHash = hashPassword(data.password);
  const now = Date.now();
  const gradeId = data.gradeId === 'grade-2' ? 'grade-2' : 'grade-1';
  const role = data.role || 'student';

  const stmt = db.prepare(`
    INSERT INTO users (
      id, email, name, password_hash, role, grade_id, student_phone, parent_phone,
      subscription_type, subscribed_unit_ids, session_version, password_changed_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'none', '[]', 1, 0, ?, ?)
  `);

  stmt.run(
    id,
    normalizedEmail,
    data.name.trim(),
    passwordHash,
    role,
    gradeId,
    data.studentPhone?.trim() || null,
    data.parentPhone?.trim() || null,
    now,
    now
  );

  return getUserById(id)!;
}

export function changeUserPassword(
  userId: string,
  newPassword: string
): { success: boolean; sessionVersion: number; passwordChangedAt: number } | null {
  const existing = getUserById(userId);
  if (!existing) return null;

  const db = getDb();
  const now = Date.now();
  const nextVersion = (existing.session_version || 1) + 1;
  const newHash = hashPassword(newPassword);

  db.prepare(`
    UPDATE users
    SET password_hash = ?, session_version = ?, password_changed_at = ?, updated_at = ?
    WHERE id = ?
  `).run(newHash, nextVersion, now, now, userId);

  return { success: true, sessionVersion: nextVersion, passwordChangedAt: now };
}

export function updateUserSubscription(
  userId: string,
  subscriptionType: 'none' | 'unit' | 'term',
  subscribedUnitIds: string[]
): void {
  const db = getDb();
  const now = Date.now();
  const unitsJson = JSON.stringify(subscribedUnitIds);
  const stmt = db.prepare(`
    UPDATE users
    SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE id = ?
  `);
  stmt.run(subscriptionType, unitsJson, now, userId);

  db.prepare(`
    UPDATE progress
    SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE user_id = ?
  `).run(subscriptionType, unitsJson, now, userId);
}

/** Read a JSON-ish setting value. Returns null when the key is absent. */
export function getSetting(key: string): string | null {
  const db = getDb();
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row ? row.value : null;
}

/** Upsert a setting value. */
export function setSetting(key: string, value: string): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).run(key, value, Date.now());
}

const VOUCHER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const VALID_UNIT_OR_TRACK_RE = /^(g1-unit-[1-4]|unit-[1-4]|track-[a-z0-9-]+)$/;

export interface VoucherView {
  code: string;
  plan: 'unit' | 'term';
  gradeId: string | null;
  unitIds: string[];
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: number;
}

function parseJsonStringArray(raw: string | null | undefined): string[] {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function toVoucherView(v: VoucherRecord): VoucherView {
  return {
    code: v.code,
    plan: v.plan === 'term' ? 'term' : 'unit',
    gradeId: v.grade_id || null,
    unitIds: parseJsonStringArray(v.unit_ids),
    maxUses: v.max_uses,
    usedCount: v.used_count,
    isActive: Boolean(v.is_active),
    createdAt: v.created_at,
  };
}

/** Resolves granted unit/track IDs cleanly for both vouchers and verified payment webhooks. */
export function resolveSubscriptionEntitlements(options: {
  gradeId: string;
  currentType: string;
  currentUnits: string[];
  grantedPlan: 'unit' | 'term';
  grantedUnitIds?: string[];
  requestedUnitId?: string;
}): {
  ok: true;
  newSubscriptionType: 'unit' | 'term';
  finalUnits: string[];
} | {
  ok: false;
  error: string;
  message: string;
} {
  const effectiveGradeId = options.gradeId === 'grade-2' ? 'grade-2' : 'grade-1';
  const rawSemester = getSetting('active_semester');
  const activeSemester = rawSemester ? normalizeSemester(rawSemester) : DEFAULT_ACTIVE_SEMESTER;
  const newSubscriptionType: 'unit' | 'term' =
    options.currentType === 'term' || options.grantedPlan === 'term' ? 'term' : 'unit';

  if (newSubscriptionType === 'term') {
    const finalUnits =
      effectiveGradeId === 'grade-1'
        ? activeSemester === 'sem-1'
          ? ['g1-unit-1', 'g1-unit-2']
          : ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4']
        : ['unit-1', 'unit-2', 'unit-3', 'unit-4'];
    return { ok: true, newSubscriptionType, finalUnits };
  }

  const candidateUnits =
    options.grantedUnitIds && options.grantedUnitIds.length > 0
      ? options.grantedUnitIds
      : options.requestedUnitId && VALID_UNIT_OR_TRACK_RE.test(options.requestedUnitId)
        ? [options.requestedUnitId]
        : [effectiveGradeId === 'grade-1' ? 'g1-unit-1' : 'unit-1'];

  for (const unitId of candidateUnits) {
    const targetSemester =
      unitId === 'g1-unit-3' || unitId === 'g1-unit-4' ? 'sem-2' : 'sem-1';
    if (isTermLockedForGrade(effectiveGradeId, targetSemester, activeSemester)) {
      return {
        ok: false,
        error: 'term_locked',
        message: 'الترم الثاني مغلق حالياً أثناء الفصل الدراسي الأول ولا يمكن تفعيل وحداته.',
      };
    }
  }

  return {
    ok: true,
    newSubscriptionType,
    finalUnits: Array.from(new Set([...options.currentUnits, ...candidateUnits])),
  };
}

function generateSecureVoucherCode(prefix: string): string {
  const cleanPrefix = prefix
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8) || 'CODY';
  const randomBlock = (len: number) => {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += VOUCHER_ALPHABET[crypto.randomInt(0, VOUCHER_ALPHABET.length)];
    }
    return out;
  };
  return `${cleanPrefix}-${randomBlock(4)}-${randomBlock(4)}`;
}

export function getVoucher(code: string): VoucherRecord | null {
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  const stmt = db.prepare('SELECT * FROM vouchers WHERE code = ?');
  const row = stmt.get(cleanCode) as VoucherRecord | undefined;
  return row || null;
}

export function listVouchers(): VoucherView[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM vouchers ORDER BY created_at DESC')
    .all() as unknown as VoucherRecord[];
  return rows.map(toVoucherView);
}

export function createVoucherBatch(options: {
  count: number;
  prefix?: string;
  plan: 'unit' | 'term';
  gradeId?: string | null;
  unitIds?: string[];
  maxUses: number;
}): VoucherView[] {
  const count = Math.trunc(options.count);
  const maxUses = Math.trunc(options.maxUses);
  if (!Number.isFinite(count) || count < 1 || count > 100) {
    throw new Error('invalid_count');
  }
  if (!Number.isFinite(maxUses) || maxUses < 1 || maxUses > 10000) {
    throw new Error('invalid_max_uses');
  }
  const plan = options.plan === 'term' ? 'term' : 'unit';
  const gradeId =
    options.gradeId === 'grade-1' || options.gradeId === 'grade-2' ? options.gradeId : null;
  const sanitizedUnits =
    plan === 'unit'
      ? (options.unitIds || []).filter((id) => VALID_UNIT_OR_TRACK_RE.test(id))
      : [];

  const db = getDb();
  const prefix = options.prefix || 'CODY';
  const checkStmt = db.prepare('SELECT code FROM vouchers WHERE code = ?');
  const insertStmt = db.prepare(`
    INSERT INTO vouchers (code, plan, grade_id, unit_ids, max_uses, used_count, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, 0, 1, ?)
  `);

  const created: VoucherView[] = [];
  const baseTime = Date.now();
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    for (let i = 0; i < count; i++) {
      let code = generateSecureVoucherCode(prefix);
      let guard = 0;
      while (checkStmt.get(code) && guard < 10) {
        code = generateSecureVoucherCode(prefix);
        guard++;
      }
      const ts = baseTime + i;
      insertStmt.run(code, plan, gradeId, JSON.stringify(sanitizedUnits), maxUses, ts);
      created.push({
        code,
        plan,
        gradeId,
        unitIds: sanitizedUnits,
        maxUses,
        usedCount: 0,
        isActive: true,
        createdAt: ts,
      });
    }
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }

  return created;
}

export function setVoucherActive(code: string, isActive: boolean): VoucherView | null {
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  const existing = getVoucher(cleanCode);
  if (!existing) return null;

  db.prepare('UPDATE vouchers SET is_active = ? WHERE code = ?').run(isActive ? 1 : 0, cleanCode);
  const updated = getVoucher(cleanCode);
  return updated ? toVoucherView(updated) : null;
}

export function updateVoucherMaxUses(code: string, maxUses: number): VoucherView | null {
  const cleanMax = Math.trunc(maxUses);
  if (!Number.isFinite(cleanMax) || cleanMax < 1 || cleanMax > 10000) {
    throw new Error('invalid_max_uses');
  }
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  const existing = getVoucher(cleanCode);
  if (!existing) return null;

  db.prepare('UPDATE vouchers SET max_uses = ? WHERE code = ?').run(cleanMax, cleanCode);
  const updated = getVoucher(cleanCode);
  return updated ? toVoucherView(updated) : null;
}

/**
 * Atomic voucher redemption transaction:
 * - Checks voucher existence, validity, and usage limits
 * - Checks if the user has already redeemed this specific voucher
 * - Derives plan strictly server-side (preventing privilege escalation)
 * - Resolves grade-specific units (g1-unit-1..4 for Grade 1, unit-1..4 for Grade 2)
 * - Updates user subscription in database
 * - Records redemption in voucher_redemptions
 */
export function redeemVoucherTransaction(
  code: string,
  userId: string,
  studentGradeId: string,
  requestedUnitId?: string
): {
  success: boolean;
  userId?: string;
  status?: number;
  error?: string;
  message?: string;
  newSubscriptionType?: 'unit' | 'term';
  newUnits?: string[];
} {
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();
  const now = Date.now();

  // Execute the entire validation + conditional increment + entitlement update inside
  // a single IMMEDIATE transaction to prevent concurrent max_uses race conditions.
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const user = getUserById(userId);
    if (!user) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 404,
        error: 'user_not_found',
        message: 'الحساب غير موجود. يرجى تسجيل الدخول بحساب صالح.',
      };
    }

    const voucher = db
      .prepare('SELECT * FROM vouchers WHERE code = ?')
      .get(cleanCode) as VoucherRecord | undefined;

    if (!voucher || !voucher.is_active || voucher.used_count >= voucher.max_uses) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'invalid_code',
        message: 'كود الشحن المدخل غير صالح أو منتهي الصلاحية.',
      };
    }

    const alreadyRedeemed = db
      .prepare('SELECT id FROM voucher_redemptions WHERE voucher_code = ? AND user_id = ?')
      .get(cleanCode, user.id);
    if (alreadyRedeemed) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'already_redeemed',
        message: 'تم استخدام كود الشحن هذا مسبقاً في حسابك.',
      };
    }

    const effectiveGradeId = user.grade_id || studentGradeId || 'grade-1';
    if (voucher.grade_id && voucher.grade_id !== effectiveGradeId) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'grade_mismatch',
        message: 'كود الشحن هذا مخصص لصف دراسي مختلف عن صف حسابك.',
      };
    }

    const currentUnits = parseJsonStringArray(user.subscribed_unit_ids);
    const voucherUnitIds = parseJsonStringArray(voucher.unit_ids);
    const resolved = resolveSubscriptionEntitlements({
      gradeId: effectiveGradeId,
      currentType: user.subscription_type,
      currentUnits,
      grantedPlan: voucher.plan === 'term' ? 'term' : 'unit',
      grantedUnitIds: voucherUnitIds,
      requestedUnitId,
    });

    if (!resolved.ok) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: resolved.error,
        message: resolved.message,
      };
    }

    const { newSubscriptionType, finalUnits } = resolved;

    const voucherUpdate = db.prepare(`
      UPDATE vouchers
      SET used_count = used_count + 1
      WHERE code = ? AND used_count < max_uses AND is_active = 1
    `).run(cleanCode);

    if (voucherUpdate.changes !== 1) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'invalid_code',
        message: 'كود الشحن المدخل غير صالح أو استنفد الحد الأقصى للاستخدام.',
      };
    }

    db.prepare(`
      INSERT INTO voucher_redemptions (voucher_code, user_id, redeemed_at)
      VALUES (?, ?, ?)
    `).run(cleanCode, user.id, now);

    const unitsJson = JSON.stringify(finalUnits);
    db.prepare(`
      UPDATE users
      SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
      WHERE id = ?
    `).run(newSubscriptionType, unitsJson, now, user.id);

    db.prepare(`
      UPDATE progress
      SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
      WHERE user_id = ?
    `).run(newSubscriptionType, unitsJson, now, user.id);

    db.exec('COMMIT;');

    return {
      success: true,
      userId: user.id,
      newSubscriptionType,
      newUnits: finalUnits,
      message: 'تم تفعيل كود الشحن بنجاح وإضافة الاشتراك لحسابك.',
    };
  } catch {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    return {
      success: false,
      status: 500,
      error: 'transaction_failed',
      message: 'حدث خطأ أثناء تفعيل كود الشحن. يرجى المحاولة مرة أخرى.',
    };
  }
}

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
  _windowSeconds: number
): { allowed: boolean; remaining: number; retryAfter?: number } {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').run(now);

  const stmt = db.prepare('SELECT attempts, reset_at FROM rate_limits WHERE key = ?');
  const record = stmt.get(key) as { attempts: number; reset_at: number } | undefined;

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
  checks: Array<{ key: string; maxAttempts: number; windowSeconds: number }>
): { allowed: boolean; retryAfter: number } {
  if (checks.length === 0) return { allowed: true, retryAfter: 0 };

  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').run(now);

    const selectStmt = db.prepare('SELECT attempts, reset_at FROM rate_limits WHERE key = ?');
    for (const check of checks) {
      const record = selectStmt.get(check.key) as { attempts: number; reset_at: number } | undefined;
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

  const upsert = db.prepare(`
    INSERT INTO rate_limits (key, attempts, reset_at)
    VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.attempts + 1 END,
      reset_at = CASE WHEN rate_limits.reset_at <= ? THEN excluded.reset_at ELSE rate_limits.reset_at END
  `);
  upsert.run(key, resetAt, now, now);
}

export function clearRateLimit(key: string): void {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM rate_limits WHERE key = ?');
  stmt.run(key);
}

/** Returns registered students for Admin portal */
export function listStudents(): Array<{
  id: string;
  name: string;
  email: string;
  gradeId: string;
  studentPhone: string | null;
  parentPhone: string | null;
  subscriptionType: string;
  subscribedUnitIds: string[];
  createdAt: number;
}> {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM users WHERE role = ? ORDER BY created_at DESC');
  const rows = stmt.all('student') as unknown as UserRecord[];

  return rows.map((r) => {
    let units: string[] = [];
    try {
      units = JSON.parse(r.subscribed_unit_ids || '[]');
    } catch {
      units = [];
    }
    return {
      id: r.id,
      name: r.name,
      email: r.email,
      gradeId: r.grade_id,
      studentPhone: r.student_phone,
      parentPhone: r.parent_phone,
      subscriptionType: r.subscription_type,
      subscribedUnitIds: units,
      createdAt: r.created_at,
    };
  });
}

/** Updates a student's grade and/or subscription entitlements directly from the Admin dashboard. */
export function updateStudentAdminControls(
  userId: string,
  updates: {
    gradeId?: 'grade-1' | 'grade-2';
    subscriptionType?: 'none' | 'unit' | 'term';
    subscribedUnitIds?: string[];
  }
): {
  id: string;
  name: string;
  email: string;
  gradeId: string;
  studentPhone: string;
  parentPhone: string;
  subscriptionType: 'none' | 'unit' | 'term';
  subscribedUnitIds: string[];
  createdAt: number;
} | null {
  const existing = getUserById(userId);
  if (!existing || existing.role !== 'student') {
    return null;
  }

  const nextGradeId = updates.gradeId ?? existing.grade_id;
  const nextSubscriptionType: 'none' | 'unit' | 'term' =
    updates.subscriptionType ?? existing.subscription_type;

  const existingUnits = parseJsonStringArray(existing.subscribed_unit_ids);
  let nextUnits: string[];
  if (nextSubscriptionType === 'none') {
    nextUnits = [];
  } else if (updates.subscribedUnitIds !== undefined) {
    nextUnits = Array.from(
      new Set(updates.subscribedUnitIds.filter((id) => VALID_UNIT_OR_TRACK_RE.test(id)))
    ).slice(0, 32);
  } else if (nextSubscriptionType === 'term') {
    nextUnits =
      nextGradeId === 'grade-1'
        ? ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4']
        : ['unit-1', 'unit-2', 'unit-3', 'unit-4'];
  } else {
    nextUnits = existingUnits;
  }

  const db = getDb();
  const now = Date.now();
  const unitsJson = JSON.stringify(nextUnits);
  const stmt = db.prepare(`
    UPDATE users
    SET grade_id = ?, subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE id = ?
  `);
  stmt.run(nextGradeId, nextSubscriptionType, unitsJson, now, userId);

  db.prepare(`
    UPDATE progress
    SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE user_id = ?
  `).run(nextSubscriptionType, unitsJson, now, userId);

  const updated = getUserById(userId);
  if (!updated) return null;
  return {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    gradeId: updated.grade_id,
    studentPhone: updated.student_phone,
    parentPhone: updated.parent_phone,
    subscriptionType: updated.subscription_type,
    subscribedUnitIds: parseJsonStringArray(updated.subscribed_unit_ids),
    createdAt: updated.created_at,
  };
}

interface ProgressRow {
  user_id: string;
  selected_grade_id: string;
  completed_lessons: string;
  completed_unit_exams: string;
  completed_cumulative_exams: string;
  completed_topics: string;
  completed_topic_cumulative: string;
  exam_results: string;
  last_active_item: string | null;
  subscription_type: string;
  subscribed_unit_ids: string;
  updated_at: number;
}

function parseExamResultsMap(raw: string | null | undefined): Record<string, ExamResult> {
  try {
    const parsed = JSON.parse(raw || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, ExamResult>)
      : {};
  } catch {
    return {};
  }
}

function parseLastActiveItem(raw: string | null | undefined): StudentProgress['lastActiveItem'] {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as StudentProgress['lastActiveItem'];
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function hydrateProgressFromRow(row: ProgressRow | undefined, user: UserRecord): StudentProgress {
  const userGrade = user.grade_id === 'grade-2' ? 'grade-2' : 'grade-1';
  const userUnits = parseJsonStringArray(user.subscribed_unit_ids);
  if (!row) {
    return {
      ...emptyProgress,
      selectedGradeId: userGrade,
      subscriptionType: user.subscription_type || 'none',
      subscribedUnitIds: userUnits,
    };
  }

  return {
    selectedGradeId:
      row.selected_grade_id === 'grade-1' || row.selected_grade_id === 'grade-2'
        ? row.selected_grade_id
        : userGrade,
    completedLessons: parseJsonStringArray(row.completed_lessons),
    completedUnitExams: parseJsonStringArray(row.completed_unit_exams),
    completedCumulativeExams: parseJsonStringArray(row.completed_cumulative_exams),
    completedTopics: parseJsonStringArray(row.completed_topics),
    completedTopicCumulative: Array.from(
      new Set(parseJsonStringArray(row.completed_topic_cumulative).map((id) => id.replace(/^cum-/, '')))
    ),
    examResults: parseExamResultsMap(row.exam_results),
    lastActiveItem: parseLastActiveItem(row.last_active_item),
    // Authoritative subscription always comes from users table.
    subscriptionType: user.subscription_type || 'none',
    subscribedUnitIds: userUnits,
  };
}

function upsertProgressRow(userId: string, progress: StudentProgress, user: UserRecord): void {
  const db = getDb();
  const now = Date.now();
  const grade =
    progress.selectedGradeId === 'grade-1' || progress.selectedGradeId === 'grade-2'
      ? progress.selectedGradeId
      : user.grade_id === 'grade-2'
        ? 'grade-2'
        : 'grade-1';

  db.prepare(`
    INSERT INTO progress (
      user_id, selected_grade_id, completed_lessons, completed_unit_exams,
      completed_cumulative_exams, completed_topics, completed_topic_cumulative,
      exam_results, last_active_item, subscription_type, subscribed_unit_ids, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      selected_grade_id = excluded.selected_grade_id,
      completed_lessons = excluded.completed_lessons,
      completed_unit_exams = excluded.completed_unit_exams,
      completed_cumulative_exams = excluded.completed_cumulative_exams,
      completed_topics = excluded.completed_topics,
      completed_topic_cumulative = excluded.completed_topic_cumulative,
      exam_results = excluded.exam_results,
      last_active_item = excluded.last_active_item,
      subscription_type = excluded.subscription_type,
      subscribed_unit_ids = excluded.subscribed_unit_ids,
      updated_at = excluded.updated_at
  `).run(
    userId,
    grade,
    JSON.stringify(progress.completedLessons),
    JSON.stringify(progress.completedUnitExams),
    JSON.stringify(progress.completedCumulativeExams),
    JSON.stringify(progress.completedTopics),
    JSON.stringify(progress.completedTopicCumulative),
    JSON.stringify(progress.examResults),
    progress.lastActiveItem ? JSON.stringify(progress.lastActiveItem) : null,
    user.subscription_type || 'none',
    user.subscribed_unit_ids || '[]',
    now
  );
}

/** Returns the server-authoritative student progress (creating the initial row if needed). */
export function getUserProgress(userId: string): StudentProgress | null {
  const user = getUserById(userId);
  if (!user) return null;

  const db = getDb();
  const row = db
    .prepare('SELECT * FROM progress WHERE user_id = ?')
    .get(userId) as ProgressRow | undefined;

  const progress = hydrateProgressFromRow(row, user);
  if (!row) {
    upsertProgressRow(userId, progress, user);
  }
  return progress;
}

/** Updates only non-privileged UX preferences (grade display preference & lastActiveItem). */
export function updateUserPreferencesProgress(
  userId: string,
  updates: {
    selectedGradeId?: 'grade-1' | 'grade-2';
    lastActiveItem?: StudentProgress['lastActiveItem'] | null;
  }
): StudentProgress | null {
  const user = getUserById(userId);
  if (!user) return null;

  const db = getDb();
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const row = db
      .prepare('SELECT * FROM progress WHERE user_id = ?')
      .get(userId) as ProgressRow | undefined;
    const current = hydrateProgressFromRow(row, user);

    const next: StudentProgress = {
      ...current,
      ...(updates.selectedGradeId ? { selectedGradeId: updates.selectedGradeId } : {}),
      ...(updates.lastActiveItem !== undefined
        ? { lastActiveItem: updates.lastActiveItem ?? undefined }
        : {}),
    };

    upsertProgressRow(userId, next, user);
    db.exec('COMMIT;');
    return next;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }
}

export function countQuizAttempts(userId: string, quizId: string): number {
  const db = getDb();
  const row = db
    .prepare('SELECT COUNT(*) as cnt FROM quiz_attempts WHERE user_id = ? AND quiz_id = ?')
    .get(userId, quizId) as { cnt: number } | undefined;
  return Number(row?.cnt ?? 0);
}

export interface QuizAttemptRecord {
  id: number;
  user_id: string;
  quiz_id: string;
  type: string;
  score: number;
  total_questions: number;
  percentage: number;
  passed: number;
  answers: string;
  created_at: number;
}

export function getQuizAttemptsForUser(userId: string, quizId: string): QuizAttemptRecord[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? ORDER BY id ASC')
    .all(userId, quizId) as unknown as QuizAttemptRecord[];
}

/**
 * Atomically checks the attempt cap, persists the graded attempt to `quiz_attempts`,
 * and (when `progressUserId` maps to a student in `users`) updates the server `progress` table.
 */
export function recordQuizAttemptAndProgress(options: {
  attemptUserId: string;
  progressUserId: string | null;
  result: ExamResult;
  maxAttempts: number;
  bypassAttemptLimit?: boolean;
}):
  | {
      allowed: true;
      attemptId: number;
      remainingAttempts: number;
      progress: StudentProgress | null;
    }
  | {
      allowed: false;
      remainingAttempts: number;
    } {
  const db = getDb();
  const now = Date.now();

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const countRow = db
      .prepare('SELECT COUNT(*) as cnt FROM quiz_attempts WHERE user_id = ? AND quiz_id = ?')
      .get(options.attemptUserId, options.result.quizId) as { cnt: number } | undefined;
    const currentAttempts = Number(countRow?.cnt ?? 0);

    if (!options.bypassAttemptLimit && currentAttempts >= options.maxAttempts) {
      db.exec('COMMIT;');
      return { allowed: false, remainingAttempts: 0 };
    }

    const insertRes = db.prepare(`
      INSERT INTO quiz_attempts (
        user_id, quiz_id, type, score, total_questions, percentage, passed, answers, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      options.attemptUserId,
      options.result.quizId,
      options.result.type,
      options.result.score,
      options.result.totalQuestions,
      options.result.percentage,
      options.result.passed ? 1 : 0,
      JSON.stringify(options.result.answers || {}),
      now
    );

    let updatedProgress: StudentProgress | null = null;
    if (options.progressUserId) {
      const user = getUserById(options.progressUserId);
      if (user) {
        const row = db
          .prepare('SELECT * FROM progress WHERE user_id = ?')
          .get(user.id) as ProgressRow | undefined;
        const current = hydrateProgressFromRow(row, user);
        updatedProgress = applyExamResult(current, options.result);
        upsertProgressRow(user.id, updatedProgress, user);
      }
    }

    db.exec('COMMIT;');
    const usedAfter = currentAttempts + 1;
    return {
      allowed: true,
      attemptId: Number(insertRes.lastInsertRowid),
      remainingAttempts: options.bypassAttemptLimit
        ? options.maxAttempts
        : Math.max(0, options.maxAttempts - usedAfter),
      progress: updatedProgress,
    };
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }
}

/** Vitest-only helper for seeding prerequisite server progress rows in unit tests. */
export function setUserProgressForTesting(
  userId: string,
  partial: Partial<StudentProgress>
): StudentProgress {
  if (!process.env.VITEST) {
    throw new Error('setUserProgressForTesting is only available in test environments');
  }
  const user = getUserById(userId);
  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }
  const current = getUserProgress(userId)!;
  const next: StudentProgress = {
    ...current,
    ...partial,
    subscriptionType: user.subscription_type || 'none',
    subscribedUnitIds: parseJsonStringArray(user.subscribed_unit_ids),
  };
  upsertProgressRow(userId, next, user);
  return next;
}
