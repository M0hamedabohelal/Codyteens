import crypto from 'node:crypto';
import { getDb, getUserById, resolveSubscriptionEntitlements } from '@/lib/server/db';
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
  status: 'pending' | 'paid' | 'failed' | 'canceled';
  provider_ref: string | null;
  raw_payload: string | null;
  created_at: number;
  updated_at: number;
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
      id, user_id, provider, plan, grade_id, unit_ids, amount_piasters, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
  `,
  ).run(
    id,
    options.userId,
    options.provider,
    options.plan,
    cleanGrade,
    JSON.stringify(cleanUnits),
    Math.trunc(options.amountPiasters),
    now,
    now,
  );

  return getPaymentOrderById(id)!;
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
export function fulfillPaymentWebhook(options: {
  eventId: string;
  provider: PaymentProvider;
  orderId: string;
  paidAmountPiasters: number;
  providerRef: string;
  rawPayload: string;
}): {
  ok: boolean;
  idempotent?: boolean;
  status: number;
  error?: string;
} {
  const db = getDb();
  const now = Date.now();

  const existingEvent = db
    .prepare('SELECT event_id FROM payment_webhook_events WHERE event_id = ?')
    .get(options.eventId);
  if (existingEvent) {
    return { ok: true, idempotent: true, status: 200 };
  }

  const order = getPaymentOrderById(options.orderId);
  if (!order) {
    return { ok: false, status: 404, error: 'order_not_found' };
  }

  if (order.provider !== options.provider) {
    return { ok: false, status: 400, error: 'provider_mismatch' };
  }

  if (order.status === 'paid') {
    return { ok: true, idempotent: true, status: 200 };
  }

  if (order.status !== 'pending') {
    return { ok: false, status: 409, error: 'order_not_pending' };
  }

  if (options.paidAmountPiasters < order.amount_piasters) {
    return { ok: false, status: 400, error: 'amount_mismatch' };
  }

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const dupInsideTx = db
      .prepare('SELECT event_id FROM payment_webhook_events WHERE event_id = ?')
      .get(options.eventId);
    if (dupInsideTx) {
      db.exec('COMMIT;');
      return { ok: true, idempotent: true, status: 200 };
    }

    const freshOrder = getPaymentOrderById(options.orderId);
    if (!freshOrder) {
      db.exec('ROLLBACK;');
      return { ok: false, status: 404, error: 'order_not_found' };
    }
    if (freshOrder.status === 'paid') {
      db.exec('COMMIT;');
      return { ok: true, idempotent: true, status: 200 };
    }
    if (freshOrder.status !== 'pending') {
      db.exec('ROLLBACK;');
      return { ok: false, status: 409, error: 'order_not_pending' };
    }

    const user = getUserById(freshOrder.user_id);
    if (!user) {
      db.exec('ROLLBACK;');
      return { ok: false, status: 404, error: 'user_not_found' };
    }

    let currentUnits: string[] = [];
    try {
      currentUnits = JSON.parse(user.subscribed_unit_ids || '[]');
    } catch {
      currentUnits = [];
    }
    let orderUnits: string[] = [];
    try {
      orderUnits = JSON.parse(freshOrder.unit_ids || '[]');
    } catch {
      orderUnits = [];
    }

    const resolved = resolveSubscriptionEntitlements({
      gradeId: freshOrder.grade_id || user.grade_id,
      currentType: user.subscription_type,
      currentUnits,
      grantedPlan: freshOrder.plan,
      grantedUnitIds: orderUnits,
    });

    if (!resolved.ok) {
      db.exec('ROLLBACK;');
      return { ok: false, status: 400, error: resolved.error };
    }

    const orderUpdate = db
      .prepare(
        `UPDATE payment_orders
       SET status = 'paid', provider_ref = ?, raw_payload = ?, updated_at = ?
       WHERE id = ? AND status = 'pending'`,
      )
      .run(options.providerRef, options.rawPayload.slice(0, 8000), now, freshOrder.id);

    if (orderUpdate.changes !== 1) {
      db.exec('ROLLBACK;');
      return { ok: true, idempotent: true, status: 200 };
    }

    db.prepare(
      'INSERT INTO payment_webhook_events (event_id, provider, order_id, received_at) VALUES (?, ?, ?, ?)',
    ).run(options.eventId, options.provider, freshOrder.id, now);

    const unitsJson = JSON.stringify(resolved.finalUnits);
    db.prepare(
      `UPDATE users
       SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
       WHERE id = ?`,
    ).run(resolved.newSubscriptionType, unitsJson, now, user.id);

    db.prepare(
      `UPDATE progress
       SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
       WHERE user_id = ?`,
    ).run(resolved.newSubscriptionType, unitsJson, now, user.id);

    db.exec('COMMIT;');
    return { ok: true, status: 200 };
  } catch {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    return { ok: false, status: 500, error: 'fulfillment_failed' };
  }
}
