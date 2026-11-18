'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { UnitExamPage } from '@/features/quiz/pages/UnitExamPage';

export function CumulativeClient({ examId }: { examId: string }) {
  const router = useRouter();

  return (
    <UnitExamPage
      cumulativeExamId={examId}
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
    />
  );
}
