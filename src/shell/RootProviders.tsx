'use client';

import React, { ReactNode } from 'react';
import { ThemeProvider, NotificationProvider } from '@/shared/context';
import { AuthProvider } from '@/features/auth';
import { PricingProvider } from '@/features/billing/model/PricingContext';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';

export function RootProviders({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <PricingProvider>
              {children}
            </PricingProvider>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default RootProviders;
