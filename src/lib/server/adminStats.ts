import { getDb, listStudents } from './db';
import { getAdminEmails } from '@/lib/session';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { getMergedPricing } from '@/lib/pricing';

/**
 * P1-B: All admin statistics are sourced from SQLite (the single source of truth).
 * This eliminates the data inconsistency between store.json and SQLite.
 */
export async function getAdminStats() {
  const db = getDb();

  // 1. Get all students from SQLite
  const allStudents = listStudents();
  const students = allStudents; // already filtered to role='student'

  const termSubs = students.filter((s) => s.subscriptionType === 'term').length;
  const unitSubs = students.filter((s) => s.subscriptionType === 'unit').length;
  const free = students.filter((s) => !s.subscriptionType || s.subscriptionType === 'none').length;

  // 2. Revenue calculation from SQLite data
  const pricing = await getMergedPricing();
  let revenue = 0;
  let paidStudents = 0;
  for (const s of students) {
    const gradePricing = pricing[s.gradeId || ''] || pricing['grade-2'];
    if (s.subscriptionType === 'term') {
      revenue += gradePricing.fullTermPlan.price;
      paidStudents++;
    } else if (s.subscriptionType === 'unit') {
      for (const itemId of s.subscribedUnitIds || []) {
        const item = gradePricing.individualItems.find((i) => i.id === itemId);
        if (item) revenue += item.price;
      }
      paidStudents++;
    }
  }

  // 3. Per-grade breakdown
  const gradeSubs: Record<
    string,
    { students: number; term: number; unit: number; free: number; revenue: number }
  > = {};
  for (const gradeId of Object.keys(GRADE_PRICING)) {
    const inGrade = students.filter((s) => (s.gradeId || '') === gradeId);
    const gradePricing = pricing[gradeId];
    let gradeRevenue = 0;
    for (const s of inGrade) {
      if (s.subscriptionType === 'term') {
        gradeRevenue += gradePricing.fullTermPlan.price;
      } else if (s.subscriptionType === 'unit') {
        for (const itemId of s.subscribedUnitIds || []) {
          const item = gradePricing.individualItems.find((i) => i.id === itemId);
          if (item) gradeRevenue += item.price;
        }
      }
    }
    gradeSubs[gradeId] = {
      students: inGrade.length,
      term: inGrade.filter((s) => s.subscriptionType === 'term').length,
      unit: inGrade.filter((s) => s.subscriptionType === 'unit').length,
      free: inGrade.filter((s) => !s.subscriptionType || s.subscriptionType === 'none').length,
      revenue: gradeRevenue,
    };
  }

  // 4. Per-item buyer counts
  const itemBreakdown: Record<string, Record<string, number>> = {};
  for (const [gradeId, gradePricing] of Object.entries(GRADE_PRICING)) {
    itemBreakdown[gradeId] = {};
    for (const item of gradePricing.individualItems) {
      itemBreakdown[gradeId][item.id] = students.filter(
        (s) => s.subscriptionType === 'unit' && (s.subscribedUnitIds || []).includes(item.id),
      ).length;
    }
  }

  // 5. By grade aggregation
  const byGrade = students.reduce<Record<string, number>>((acc, s) => {
    const key = s.gradeId || 'unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  // 6. Voucher redemptions from SQLite (not store.json)
  const voucherRedemptionCount = (
    db.prepare('SELECT COUNT(*) as cnt FROM voucher_redemptions').get() as { cnt: number }
  ).cnt;

  // 7. Voucher usage details from SQLite
  const voucherRows = db
    .prepare('SELECT code, plan, is_active, used_count, max_uses FROM vouchers')
    .all() as Array<{
    code: string;
    plan: string;
    is_active: number;
    used_count: number;
    max_uses: number;
  }>;
  const voucherUsage: Record<
    string,
    { plan: string; isActive: boolean; usedCount: number; maxUses: number }
  > = {};
  for (const v of voucherRows) {
    voucherUsage[v.code] = {
      plan: v.plan,
      isActive: Boolean(v.is_active),
      usedCount: v.used_count,
      maxUses: v.max_uses,
    };
  }

  // 8. Admin count from env
  const admins = getAdminEmails().length;

  return {
    users: students.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      role: 'student' as const,
      gradeId: s.gradeId,
      studentPhone: s.studentPhone || undefined,
      parentPhone: s.parentPhone || undefined,
      subscriptionType: s.subscriptionType,
      subscribedUnitIds: s.subscribedUnitIds,
      createdAt: s.createdAt,
    })),
    stats: {
      students: students.length,
      admins,
      termSubs,
      unitSubs,
      free,
      revenue,
      paidStudents,
      gradeSubs,
      itemBreakdown,
      byGrade,
      voucherRedemptions: voucherRedemptionCount,
    },
    voucherUsage,
  };
}
