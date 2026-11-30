import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DEFAULT_ACTIVE_SEMESTER, isTermLockedForGrade, normalizeSemester } from '@/lib/academicTerm';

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
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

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

  // Seed default vouchers strictly for testing suites.
  // In production, vouchers must NEVER be seeded with hardcoded defaults,
  // even if SEED_DEMO_VOUCHERS is present in the environment.
  const isProd = process.env.NODE_ENV === 'production';
  const shouldSeedVouchers = Boolean(process.env.VITEST) && !isProd;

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
      subscription_type, subscribed_unit_ids, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'none', '[]', ?, ?)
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

export function updateUserSubscription(
  userId: string,
  subscriptionType: 'none' | 'unit' | 'term',
  subscribedUnitIds: string[]
): void {
  const db = getDb();
  const stmt = db.prepare(`
    UPDATE users
    SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE id = ?
  `);
  stmt.run(subscriptionType, JSON.stringify(subscribedUnitIds), Date.now(), userId);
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
  error?: string;
  message?: string;
  newSubscriptionType?: 'unit' | 'term';
  newUnits?: string[];
} {
  const db = getDb();
  const cleanCode = code.trim().toUpperCase();

  let user = getUserById(userId);
  if (!user && userId.includes('@')) {
    user = getUserByEmail(userId.replace(/^student-/, ''));
  }
  if (!user) {
    // Graceful auto-provisioning for existing valid sessions during database transition
    const fallbackEmail = userId.includes('@') ? userId.replace(/^student-/, '') : `${userId}@student.codyteens.edu.eg`;
    const existing = getUserByEmail(fallbackEmail);
    if (existing) {
      user = existing;
    } else {
      user = createUser({
        name: 'طالب مسجل',
        email: fallbackEmail,
        password: crypto.randomBytes(8).toString('hex'),
        gradeId: studentGradeId || 'grade-2',
      });
    }
  }

  // 1. Check voucher
  const voucherStmt = db.prepare('SELECT * FROM vouchers WHERE code = ?');
  const voucher = voucherStmt.get(cleanCode) as VoucherRecord | undefined;

  if (!voucher || !voucher.is_active || voucher.used_count >= voucher.max_uses) {
    return { success: false, error: 'invalid_code', message: 'كود الشحن المدخل غير صالح أو منتهي الصلاحية.' };
  }

  // 2. Check if student already redeemed this voucher
  const checkRedemption = db.prepare('SELECT id FROM voucher_redemptions WHERE voucher_code = ? AND user_id = ?');
  const alreadyRedeemed = checkRedemption.get(cleanCode, user.id);
  if (alreadyRedeemed) {
    return {
      success: false,
      error: 'already_redeemed',
      message: 'تم استخدام كود الشحن هذا مسبقاً في حسابك.',
    };
  }

  // 3. Resolve plan & units strictly on server
  const effectiveGradeId = user.grade_id || studentGradeId || 'grade-1';
  if (voucher.grade_id && voucher.grade_id !== effectiveGradeId) {
    return {
      success: false,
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
    return {
      success: false,
      error: resolved.error,
      message: resolved.message,
    };
  }

  const { newSubscriptionType, finalUnits } = resolved;

  const now = Date.now();

  // 4. Execute atomic updates
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    // Record redemption
    const insertRedemption = db.prepare(`
      INSERT INTO voucher_redemptions (voucher_code, user_id, redeemed_at)
      VALUES (?, ?, ?)
    `);
    insertRedemption.run(cleanCode, user.id, now);

    // Update voucher usage count
    const updateVoucher = db.prepare(`
      UPDATE vouchers
      SET used_count = used_count + 1
      WHERE code = ?
    `);
    updateVoucher.run(cleanCode);

    // Update user subscription in database (Resolves P0-3)
    const updateUser = db.prepare(`
      UPDATE users
      SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
      WHERE id = ?
    `);
    updateUser.run(newSubscriptionType, JSON.stringify(finalUnits), now, user.id);

    db.exec('COMMIT;');

    return {
      success: true,
      newSubscriptionType,
      newUnits: finalUnits,
      message: 'تم تفعيل كود الشحن بنجاح وإضافة الاشتراك لحسابك.',
    };
  } catch (err) {
    db.exec('ROLLBACK;');
    return {
      success: false,
      error: 'transaction_failed',
      message: 'حدث خطأ أثناء تفعيل كود الشحن. يرجى المحاولة مرة أخرى.',
    };
  }
}

/** Rate Limiting using database for persistence across worker restarts */
export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowSeconds: number
): { allowed: boolean; remaining: number; retryAfter?: number } {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  // Clean expired
  db.exec(`DELETE FROM rate_limits WHERE reset_at <= ${now}`);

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

export function recordFailedAttempt(key: string, windowSeconds: number): void {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  const resetAt = now + windowSeconds;

  const upsert = db.prepare(`
    INSERT INTO rate_limits (key, attempts, reset_at)
    VALUES (?, 1, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = attempts + 1
  `);
  upsert.run(key, resetAt);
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
  const stmt = db.prepare(`
    UPDATE users
    SET grade_id = ?, subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE id = ?
  `);
  stmt.run(nextGradeId, nextSubscriptionType, JSON.stringify(nextUnits), Date.now(), userId);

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
