'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { UnitExamPage } from '@/features/quiz/pages/UnitExamPage';

export function UnitExamClient({ unitId }: { unitId: string }) {
  const router = useRouter();

  return (
    <UnitExamPage
      unitId={unitId}
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
    />
  );
}
