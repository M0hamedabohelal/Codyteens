'use client';

import React, { ReactNode } from 'react';
import { ErrorBoundary } from '@/shared/ui';
import { NotificationProvider } from '@/shared/context';
import { CurriculumProvider } from '@/features/curriculum';
import { ProgressProvider } from '@/features/progress';

export interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ErrorBoundary>
      <CurriculumProvider>
        <ProgressProvider>
          <NotificationProvider>
            {children}
          </NotificationProvider>
        </ProgressProvider>
      </CurriculumProvider>
    </ErrorBoundary>
  );
}

export default AppProviders;
