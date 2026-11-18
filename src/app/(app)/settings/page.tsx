'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';

export default function AppSettingsPage() {
  const router = useRouter();
  return <SettingsPage onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)} />;
}
