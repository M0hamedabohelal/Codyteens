import { getDb } from './connection';
import { parseJsonStringArray, VALID_UNIT_OR_TRACK_RE, type UserRecord } from './schema';
import { getUserById } from './users';

/** Returns registered students for Admin portal. */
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
  const rows = db
    .prepare('SELECT * FROM users WHERE role = ? ORDER BY created_at DESC')
    .all('student') as unknown as UserRecord[];

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    gradeId: r.grade_id,
    studentPhone: r.student_phone,
    parentPhone: r.parent_phone,
    subscriptionType: r.subscription_type,
    subscribedUnitIds: parseJsonStringArray(r.subscribed_unit_ids),
    createdAt: r.created_at,
  }));
}

/** Updates a student's grade and/or subscription entitlements directly from the Admin dashboard. */
export function updateStudentAdminControls(
  userId: string,
  updates: {
    gradeId?: 'grade-1' | 'grade-2';
    subscriptionType?: 'none' | 'unit' | 'term';
    subscribedUnitIds?: string[];
  },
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
      new Set(updates.subscribedUnitIds.filter((id) => VALID_UNIT_OR_TRACK_RE.test(id))),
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
  // Both writes in one transaction (4.3): a crash between them used to
  // leave users and progress disagreeing about the subscription.
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    db.prepare(
      `
    UPDATE users
    SET grade_id = ?, subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE id = ?
  `,
    ).run(nextGradeId, nextSubscriptionType, unitsJson, now, userId);

    db.prepare(
      `
    UPDATE progress
    SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
    WHERE user_id = ?
  `,
    ).run(nextSubscriptionType, unitsJson, now, userId);
    db.exec('COMMIT;');
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }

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

/**
 * Self-service grade change (PATCH /api/auth/grade): updates users.grade_id
 * AND progress.selected_grade_id together in one transaction, so payments
 * and vouchers (which read users.grade_id) can never disagree with the
 * progress display. The subscription policy (blocked after a subscription)
 * is enforced by the route, not here.
 */
export function updateStudentGrade(
  userId: string,
  gradeId: 'grade-1' | 'grade-2',
): { id: string; gradeId: string } | null {
  const existing = getUserById(userId);
  if (!existing || existing.role !== 'student') {
    return null;
  }

  const db = getDb();
  const now = Date.now();
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    db.prepare('UPDATE users SET grade_id = ?, updated_at = ? WHERE id = ?').run(
      gradeId,
      now,
      userId,
    );
    db.prepare(
      `INSERT INTO progress (user_id, selected_grade_id, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         selected_grade_id = excluded.selected_grade_id,
         updated_at = excluded.updated_at`,
    ).run(userId, gradeId, now);
    db.exec('COMMIT;');
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }

  return { id: userId, gradeId };
}
