'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { RequireAuth } from '@/shell/guards';
import { ProgressReportPage } from '@/features/progress/pages/ProgressReportPage';

export default function ProgressPage() {
  const router = useRouter();
  return (
    <RequireAuth>
      <ProgressReportPage onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)} />
    </RequireAuth>
  );
}
