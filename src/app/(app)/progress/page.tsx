'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ProgressReportPage } from '@/features/progress/pages/ProgressReportPage';

export default function ProgressPage() {
  const router = useRouter();
  return <ProgressReportPage onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)} />;
}
