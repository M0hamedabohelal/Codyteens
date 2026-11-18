'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { StudentDashboardPage } from '@/features/dashboard/pages/StudentDashboardPage';

export default function DashboardPage() {
  const router = useRouter();
  return <StudentDashboardPage onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)} />;
}
