import crypto from 'node:crypto';
import { getDb } from '@/lib/server/db';
import { getMergedPricing } from '@/lib/pricing';
import type { PaymentProvider } from './providers';

export interface PaymentOrderRecord {
  id: string;
  user_id: string;
  provider: PaymentProvider;
  plan: 'unit' | 'term';
  grade_id: string;
  unit_ids: string;
  amount_piasters: number;
  status: 'pending' | 'paid' | 'failed' | 'canceled' | 'refunded';
  provider_ref: string | null;
  raw_payload: string | null;
  /** Unix ms after which a still-pending order can no longer be paid/fulfilled. */
  expires_at: number | null;
  created_at: number;
  updated_at: number;
}

/** A pending order stays payable for 24h; after that it must be recreated. */
export const PENDING_ORDER_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Upserts the subscription columns of the `progress` row (creating it when
 * the user has no progress row yet) so entitlement changes never silently
 * no-op on a missing row.
 */
export function upsertProgressSubscription(
  userId: string,
  gradeId: string,
  subscriptionType: 'none' | 'unit' | 'term',
  subscribedUnitIds: string[],
): void {
  const db = getDb();
  const now = Date.now();
  const selectedGrade = gradeId === 'grade-1' ? 'grade-1' : 'grade-2';
  db.prepare(
    `INSERT INTO progress (user_id, selected_grade_id, subscription_type, subscribed_unit_ids, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       subscription_type = excluded.subscription_type,
       subscribed_unit_ids = excluded.subscribed_unit_ids,
       updated_at = excluded.updated_at`,
  ).run(userId, selectedGrade, subscriptionType, JSON.stringify(subscribedUnitIds), now);
}

/** Calculates authoritative order amount in EGP piasters on server (never trusting client pricing). */
export async function calculateOrderAmountPiasters(options: {
  gradeId: string;
  plan: 'unit' | 'term';
  unitIds: string[];
}): Promise<number | null> {
  if (options.gradeId !== 'grade-1' && options.gradeId !== 'grade-2') {
    return null;
  }
  const pricing = await getMergedPricing();
  const grade = pricing[options.gradeId];
  if (!grade) return null;

  if (options.plan === 'term') {
    return Math.round(grade.fullTermPlan.price * 100);
  }

  const uniqueUnitIds = Array.from(new Set(options.unitIds));
  if (uniqueUnitIds.length === 0) return null;

  let totalEgp = 0;
  for (const id of uniqueUnitIds) {
    const item = grade.individualItems.find((i) => i.id === id);
    if (!item) return null;
    totalEgp += item.price;
  }
  return totalEgp > 0 ? Math.round(totalEgp * 100) : null;
}

export function createPaymentOrder(options: {
  userId: string;
  provider: PaymentProvider;
  plan: 'unit' | 'term';
  gradeId: string;
  unitIds: string[];
  amountPiasters: number;
}): PaymentOrderRecord {
  if (options.gradeId !== 'grade-1' && options.gradeId !== 'grade-2') {
    throw new Error('invalid_grade_id');
  }
  const db = getDb();
  const id = `ord_${crypto.randomUUID()}`;
  const now = Date.now();
  const cleanGrade = options.gradeId;
  const cleanUnits = options.plan === 'unit' ? Array.from(new Set(options.unitIds)) : [];

  db.prepare(
    `
    INSERT INTO payment_orders (
      id, user_id, provider, plan, grade_id, unit_ids, amount_piasters, status, expires_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
  `,
  ).run(
    id,
    options.userId,
    options.provider,
    options.plan,
    cleanGrade,
    JSON.stringify(cleanUnits),
    Math.trunc(options.amountPiasters),
    now + PENDING_ORDER_TTL_MS,
    now,
    now,
  );

  return getPaymentOrderById(id)!;
}

/**
 * Returns a still-fresh pending order for the same user + provider + plan +
 * unit set, so a repeated checkout does not create duplicate pending orders.
 * Returns null when there is none (or it expired).
 */
export function findFreshPendingOrder(options: {
  userId: string;
  provider: PaymentProvider;
  plan: 'unit' | 'term';
  unitIds: string[];
}): PaymentOrderRecord | null {
  const db = getDb();
  const now = Date.now();
  const wantedUnits = JSON.stringify(
    options.plan === 'unit' ? Array.from(new Set(options.unitIds)).sort() : [],
  );
  const rows = db
    .prepare(
      `SELECT * FROM payment_orders
       WHERE user_id = ? AND provider = ? AND plan = ? AND status = 'pending'
         AND (expires_at IS NULL OR expires_at > ?)
       ORDER BY created_at DESC`,
    )
    .all(options.userId, options.provider, options.plan, now) as unknown as PaymentOrderRecord[];
  for (const row of rows) {
    let rowUnits: string[] = [];
    try {
      rowUnits = JSON.parse(row.unit_ids || '[]');
    } catch {
      rowUnits = [];
    }
    if (JSON.stringify([...rowUnits].sort()) === wantedUnits) return row;
  }
  return null;
}

/** Deletes stale pending orders. Run periodically / from ops (see docs/ops.md). */
export function purgeExpiredPendingOrders(): number {
  const db = getDb();
  const result = db
    .prepare(
      `DELETE FROM payment_orders WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at <= ?`,
    )
    .run(Date.now());
  return Number(result.changes);
}

export function getPaymentOrderById(orderId: string): PaymentOrderRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM payment_orders WHERE id = ?').get(orderId) as
    PaymentOrderRecord | undefined;
  return row || null;
}

/**
 * Atomically records a verified webhook event and grants user entitlements if paid amount matches.
 * Duplicate webhook deliveries with the same eventId return ok + idempotent=true safely.
 */
