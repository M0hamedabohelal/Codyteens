/**
 * Pricing composition: bundled defaults + admin overrides → the exact shape
 * the storefront renders (per-unit price, term plan with computed original
 * price / discount, and individual items).
 *
 * The original price of a term is the sum of its items — the same rule the
 * hardcoded plans followed (e.g. 75×4 + 120 + 100 = 520 for grade 2).
 */
import { GRADE_PRICING, type GradePricing, type PricingItem } from '@/features/billing/data/pricingPlans';
import { getPricingOverrides, type GradePricingOverride } from '@/lib/store';

const round = (n: number) => Math.round(n * 100) / 100;

export function mergeGradePricing(
  gradeId: string,
  override: GradePricingOverride | undefined
): GradePricing {
  const base = GRADE_PRICING[gradeId];
  if (!base) return GRADE_PRICING['grade-2'];

  const perUnitPrice = override?.perUnitPrice ?? base.perUnitPrice;

  const individualItems: PricingItem[] = base.individualItems.map(item => ({
    ...item,
    price: item.category === 'theoretical' ? perUnitPrice : override?.itemPrices?.[item.id] ?? item.price,
  }));

  const termPrice = override?.termPrice ?? base.fullTermPlan.price;
  const originalPrice = round(individualItems.reduce((sum, i) => sum + i.price, 0));
  const discount = originalPrice > 0 ? Math.max(0, Math.round((1 - termPrice / originalPrice) * 100)) : 0;

  return {
    ...base,
    perUnitPrice,
    fullTermPlan: {
      ...base.fullTermPlan,
      price: termPrice,
      originalPrice,
      discountPercentage: `${discount}%`,
      // Keep the marketing badge consistent with the computed discount.
      badge: discount > 0 ? `الأكثر توفيراً • وفر ${discount}%` : 'الأكثر توفيراً',
    },
    individualItems,
  };
}

export async function getMergedPricing(): Promise<Record<string, GradePricing>> {
  const overrides = await getPricingOverrides();
  const pricing: Record<string, GradePricing> = {};
  for (const gradeId of Object.keys(GRADE_PRICING)) {
    pricing[gradeId] = mergeGradePricing(gradeId, overrides[gradeId]);
  }
  return pricing;
}
