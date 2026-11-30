'use client';

import React, { ReactNode } from 'react';
import { CurriculumProvider } from '@/features/curriculum';
import { ProgressProvider } from '@/features/progress';

export interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <CurriculumProvider>
      <ProgressProvider>
        {children}
      </ProgressProvider>
    </CurriculumProvider>
  );
}

export default AppProviders;
