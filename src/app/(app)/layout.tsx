import React from 'react';
import { AppProviders } from '@/shell/providers/AppProviders';
import { AppShell } from '@/shell/layouts/AppShell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProviders>
      <AppShell showFooter={true}>
        {children}
      </AppShell>
    </AppProviders>
  );
}
