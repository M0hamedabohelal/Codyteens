'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { PracticalCurriculumPage } from '@/features/programming/pages/PracticalCurriculumPage';

export default function ProgrammingPage() {
  const router = useRouter();

  return (
    <PracticalCurriculumPage
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      onSelectLanguage={languageId => router.push(`/programming/lang/${languageId}`)}
    />
  );
}
