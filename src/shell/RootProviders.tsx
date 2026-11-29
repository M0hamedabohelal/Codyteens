'use client';

import React, { ReactNode } from 'react';
import { ThemeProvider, NotificationProvider } from '@/shared/context';
import { AuthProvider } from '@/features/auth';
import { CurriculumProvider } from '@/features/curriculum';
import { ProgressProvider } from '@/features/progress';
import { PricingProvider } from '@/features/billing/model/PricingContext';
import { ErrorBoundary } from '@/shared/ui';

export function RootProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <PricingProvider>
              <CurriculumProvider>
                <ProgressProvider>
                  {children}
                </ProgressProvider>
              </CurriculumProvider>
            </PricingProvider>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default RootProviders;
