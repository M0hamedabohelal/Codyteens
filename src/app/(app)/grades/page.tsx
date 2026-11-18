'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { GradeSelectionPage } from '@/features/onboarding/pages/GradeSelectionPage';

export default function GradesPage() {
  const router = useRouter();
  return <GradeSelectionPage onNavigate={path => router.push(path)} />;
}
