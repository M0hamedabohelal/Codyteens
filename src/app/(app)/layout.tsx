import React from 'react';
import type { Metadata } from 'next';
import { AppProviders } from '@/shell/providers/AppProviders';
import { AppShell } from '@/shell/layouts/AppShell';
import { RequireAuth } from '@/shell/guards';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <RequireAuth>
        <AppShell showFooter={true}>
          {children}
        </AppShell>
      </RequireAuth>
    </AppProviders>
  );
}
