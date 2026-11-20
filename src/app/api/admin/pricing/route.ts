import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import { setPricingOverrides, getPricingOverrides, type GradePricingOverride } from '@/lib/store';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { getMergedPricing } from '@/lib/pricing';

const VALID_GRADES = Object.keys(GRADE_PRICING);
const clampPrice = (n: unknown): number | undefined => {
  const num = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(num)) return undefined;
  return Math.min(1000000, Math.max(0, Math.round(num)));
};

/**
 * Update subscription prices. Body: { [gradeId]: { perUnitPrice?, termPrice?,
 * itemPrices?: { [itemId]: number } } } — merges into the stored overrides and
 * returns the newly merged public pricing.
 */
export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: Record<string, { perUnitPrice?: number; termPrice?: number; itemPrices?: Record<string, number> }> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const current = await getPricingOverrides();
  const next: Record<string, GradePricingOverride> = { ...current };

  for (const [gradeId, update] of Object.entries(body)) {
    if (!VALID_GRADES.includes(gradeId) || !update || typeof update !== 'object') continue;
    const merged: GradePricingOverride = { ...next[gradeId] };

    const perUnitPrice = clampPrice(update.perUnitPrice);
    if (perUnitPrice !== undefined) merged.perUnitPrice = perUnitPrice;

    const termPrice = clampPrice(update.termPrice);
    if (termPrice !== undefined) merged.termPrice = termPrice;

    if (update.itemPrices && typeof update.itemPrices === 'object') {
      const itemPrices: Record<string, number> = { ...merged.itemPrices };
      const validIds = GRADE_PRICING[gradeId].individualItems
        .filter(i => i.category !== 'theoretical')
        .map(i => i.id);
      for (const [itemId, price] of Object.entries(update.itemPrices)) {
        if (!validIds.includes(itemId)) continue;
        const clean = clampPrice(price);
        if (clean !== undefined) itemPrices[itemId] = clean;
      }
      merged.itemPrices = itemPrices;
    }

    next[gradeId] = merged;
  }

  await setPricingOverrides(next);
  const pricing = await getMergedPricing();
  return NextResponse.json({ success: true, pricing });
}
