'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LessonQuizPage } from '@/features/quiz/pages/LessonQuizPage';

export function LessonQuizClient({ lessonId }: { lessonId: string }) {
  const router = useRouter();

  return (
    <LessonQuizPage
      lessonId={lessonId}
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
    />
  );
}
