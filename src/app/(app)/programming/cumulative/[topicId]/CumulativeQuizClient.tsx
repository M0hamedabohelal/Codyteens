'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { CumulativeQuizPage } from '@/features/quiz/pages/CumulativeQuizPage';

export function CumulativeQuizClient({ topicId }: { topicId: string }) {
  const router = useRouter();

  return (
    <CumulativeQuizPage
      topicId={topicId}
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
    />
  );
}
