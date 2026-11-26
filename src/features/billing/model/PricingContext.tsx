'use client';

/**
 * Live pricing: fetches the admin-managed catalog from /api/pricing and falls
 * back to the bundled defaults until (or if) the request fails, so every
 * storefront surface always renders valid prices.
 */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GRADE_PRICING,
  ALL_PRICING_ITEMS,
  type FullTermPlan,
  type GradePricing,
  type PricingItem,
} from '@/features/billing/data/pricingPlans';

type PricingMap = Record<string, GradePricing>;

interface PricingApi {
  pricing: PricingMap;
  ready: boolean;
  gradePricingFor: (gradeId?: string) => GradePricing;
  itemById: (id?: string, gradeId?: string) => PricingItem | undefined;
  refresh: () => Promise<void>;
}

const PricingContext = createContext<PricingApi | null>(null);

export const PricingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pricing, setPricing] = useState<PricingMap>(GRADE_PRICING);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/pricing', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { pricing?: PricingMap };
      if (data.pricing && Object.keys(data.pricing).length > 0) {
        setPricing(data.pricing);
      }
    } catch {
      // Keep bundled defaults offline.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const gradePricingFor = useCallback(
    (gradeId?: string) => pricing[gradeId || 'grade-2'] || pricing['grade-2'] || GRADE_PRICING['grade-2'],
    [pricing]
  );

  const itemById = useCallback(
    (id?: string, gradeId?: string): PricingItem | undefined => {
      if (gradeId && pricing[gradeId]) {
        const match = pricing[gradeId].individualItems.find(i => i.id === id);
        if (match) return match;
      }
      for (const grade of Object.values(pricing)) {
        const match = grade.individualItems.find(i => i.id === id);
        if (match) return match;
      }
      return ALL_PRICING_ITEMS.find(i => i.id === id);
    },
    [pricing]
  );

  return (
    <PricingContext.Provider value={{ pricing, ready, gradePricingFor, itemById, refresh }}>
      {children}
    </PricingContext.Provider>
  );
};

export function usePricing(): PricingApi {
  const ctx = useContext(PricingContext);
  if (!ctx) throw new Error('usePricing must be used within PricingProvider');
  return ctx;
}

/** Term plan helper for surfaces that only need the default grade's plan. */
export function useTermPlan(gradeId?: string): FullTermPlan {
  return usePricing().gradePricingFor(gradeId).fullTermPlan;
}
