import crypto from 'node:crypto';
import { getDb } from './connection';
import { resolveSubscriptionEntitlements } from './entitlements';
import {
  VALID_UNIT_OR_TRACK_RE,
  parseJsonStringArray,
  toVoucherView,
  type VoucherRecord,
  type VoucherView,
} from './schema';
import { getUserById } from './users';

const VOUCHER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateSecureVoucherCode(prefix: string): string {
  const cleanPrefix =
    prefix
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
  const row = db.prepare('SELECT * FROM vouchers WHERE code = ?').get(cleanCode) as
    VoucherRecord | undefined;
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
    plan === 'unit' ? (options.unitIds || []).filter((id) => VALID_UNIT_OR_TRACK_RE.test(id)) : [];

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
  if (!getVoucher(cleanCode)) return null;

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
  if (!getVoucher(cleanCode)) return null;

  db.prepare('UPDATE vouchers SET max_uses = ? WHERE code = ?').run(cleanMax, cleanCode);
  const updated = getVoucher(cleanCode);
  return updated ? toVoucherView(updated) : null;
}

/**
 * Atomic voucher redemption transaction inside BEGIN IMMEDIATE:
 * verifies user existence, active voucher, usage cap, single-redemption,
 * and updates vouchers, voucher_redemptions, users, and progress atomically.
 */
export function redeemVoucherTransaction(
  code: string,
  userId: string,
  studentGradeId: string,
  requestedUnitId?: string,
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

    const voucher = db.prepare('SELECT * FROM vouchers WHERE code = ?').get(cleanCode) as
      VoucherRecord | undefined;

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

    const resolved = resolveSubscriptionEntitlements({
      gradeId: effectiveGradeId,
      currentType: user.subscription_type,
      currentUnits: parseJsonStringArray(user.subscribed_unit_ids),
      grantedPlan: voucher.plan === 'term' ? 'term' : 'unit',
      grantedUnitIds: parseJsonStringArray(voucher.unit_ids),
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

    const voucherUpdate = db
      .prepare(
        `UPDATE vouchers
         SET used_count = used_count + 1
         WHERE code = ? AND used_count < max_uses AND is_active = 1`,
      )
      .run(cleanCode);

    if (voucherUpdate.changes !== 1) {
      db.exec('ROLLBACK;');
      return {
        success: false,
        status: 400,
        error: 'invalid_code',
        message: 'كود الشحن المدخل غير صالح أو استنفد الحد الأقصى للاستخدام.',
      };
    }

    db.prepare(
      `INSERT INTO voucher_redemptions (voucher_code, user_id, redeemed_at) VALUES (?, ?, ?)`,
    ).run(cleanCode, user.id, now);

    const unitsJson = JSON.stringify(resolved.finalUnits);
    db.prepare(
      `UPDATE users SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ? WHERE id = ?`,
    ).run(resolved.newSubscriptionType, unitsJson, now, user.id);

    // Upsert (never a bare UPDATE): a user without a progress row must still
    // end up with the granted subscription recorded.
    db.prepare(
      `INSERT INTO progress (user_id, selected_grade_id, subscription_type, subscribed_unit_ids, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         subscription_type = excluded.subscription_type,
         subscribed_unit_ids = excluded.subscribed_unit_ids,
         updated_at = excluded.updated_at`,
    ).run(
      user.id,
      effectiveGradeId,
      resolved.newSubscriptionType,
      unitsJson,
      now,
    );

    db.exec('COMMIT;');
    return {
      success: true,
      userId: user.id,
      newSubscriptionType: resolved.newSubscriptionType,
      newUnits: resolved.finalUnits,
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
