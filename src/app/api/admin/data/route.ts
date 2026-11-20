import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import { loadStore } from '@/lib/store';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { getMergedPricing } from '@/lib/pricing';

/**
 * Real platform data for the admin dashboard: every registered account,
 * subscription breakdown, and voucher usage — collected server-side at
 * login/signup and voucher redemption.
 */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  const store = await loadStore();

  const students = store.users.filter(u => u.role === 'student');
  const termSubs = students.filter(u => u.subscriptionType === 'term').length;
  const unitSubs = students.filter(u => u.subscriptionType === 'unit').length;
  const free = students.filter(u => !u.subscriptionType || u.subscriptionType === 'none').length;

  // Revenue = the price of every activated entitlement (admin-set prices apply):
  // term subscribers pay their grade's term price, unit subscribers pay the
  // sum of the specific units/tracks they activated.
  const pricing = await getMergedPricing();
  let revenue = 0;
  let paidStudents = 0;
  for (const u of students) {
    const gradePricing = pricing[u.gradeId || ''] || pricing['grade-2'];
    if (u.subscriptionType === 'term') {
      revenue += gradePricing.fullTermPlan.price;
      paidStudents++;
    } else if (u.subscriptionType === 'unit') {
      for (const itemId of u.subscribedUnitIds || []) {
        const item = gradePricing.individualItems.find(i => i.id === itemId);
        if (item) revenue += item.price;
      }
      paidStudents++;
    }
  }

  // Subscription splits per grade — powers the dashboard's grade switch.
  const gradeSubs: Record<string, { students: number; term: number; unit: number; free: number; revenue: number }> = {};
  for (const gradeId of Object.keys(GRADE_PRICING)) {
    const inGrade = students.filter(u => (u.gradeId || '') === gradeId);
    const gradePricing = pricing[gradeId];
    let gradeRevenue = 0;
    for (const u of inGrade) {
      if (u.subscriptionType === 'term') {
        gradeRevenue += gradePricing.fullTermPlan.price;
      } else if (u.subscriptionType === 'unit') {
        for (const itemId of u.subscribedUnitIds || []) {
          const item = gradePricing.individualItems.find(i => i.id === itemId);
          if (item) gradeRevenue += item.price;
        }
      }
    }
    gradeSubs[gradeId] = {
      students: inGrade.length,
      term: inGrade.filter(u => u.subscriptionType === 'term').length,
      unit: inGrade.filter(u => u.subscriptionType === 'unit').length,
      free: inGrade.filter(u => !u.subscriptionType || u.subscriptionType === 'none').length,
      revenue: gradeRevenue,
    };
  }

  // Per-item buyer counts: students who bought a SPECIFIC unit or programming
  // language (unit-plan subscribers). Term buyers are reported separately
  // because a term purchase includes every item by definition.
  const itemBreakdown: Record<string, Record<string, number>> = {};
  for (const [gradeId, gradePricing] of Object.entries(GRADE_PRICING)) {
    itemBreakdown[gradeId] = {};
    for (const item of gradePricing.individualItems) {
      itemBreakdown[gradeId][item.id] = students.filter(
        u => u.subscriptionType === 'unit' && (u.subscribedUnitIds || []).includes(item.id)
      ).length;
    }
  }

  return NextResponse.json({
    users: store.users,
    stats: {
      students: students.length,
      admins: store.users.length - students.length,
      termSubs,
      unitSubs,
      free,
      revenue,
      paidStudents,
      gradeSubs,
      itemBreakdown,
      byGrade: students.reduce<Record<string, number>>((acc, u) => {
        const key = u.gradeId || 'unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {}),
      voucherRedemptions: Object.values(store.voucherUsage).reduce((sum, v) => sum + v.usedCount, 0),
    },
    voucherUsage: store.voucherUsage,
  });
}
