'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';

export default function AppSettingsPage() {
  const router = useRouter();
  return (
    <RequireAuth>
      <SettingsPage onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)} />
    </RequireAuth>
  );
}
