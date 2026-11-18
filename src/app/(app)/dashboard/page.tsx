'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { StudentDashboardPage } from '@/features/dashboard/pages/StudentDashboardPage';

export default function DashboardPage() {
  const router = useRouter();
  return (
    <RequireAuth>
      <StudentDashboardPage onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)} />
    </RequireAuth>
  );
}
