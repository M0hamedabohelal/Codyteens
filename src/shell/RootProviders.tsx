'use client';

import React, { ReactNode } from 'react';
import { ThemeProvider, NotificationProvider } from '@/shared/context';
import { AuthProvider } from '@/features/auth';

export function RootProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          {children}
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default RootProviders;
