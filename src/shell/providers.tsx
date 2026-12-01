'use client';

import React, { ReactNode } from 'react';
import { ThemeProvider, NotificationProvider } from '@/shared/context';
import { AuthProvider } from '@/features/auth';
import { PricingProvider } from '@/features/billing/model/PricingContext';
import { CurriculumProvider } from '@/features/curriculum';
import { ProgressProvider } from '@/features/progress';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';

/**
 * Shared top-level providers mounted across all marketing and app routes.
 */
export function RootProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <PricingProvider>{children}</PricingProvider>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

/**
 * Curriculum and progress providers scoped to authenticated/interactive app routes
 * so marketing/pricing pages avoid loading full curriculum state.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <CurriculumProvider>
      <ProgressProvider>{children}</ProgressProvider>
    </CurriculumProvider>
  );
}

export default RootProviders;
