'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { TheoreticalCurriculumPage } from '@/features/curriculum/pages/TheoreticalCurriculumPage';

export default function CurriculumPage() {
  const router = useRouter();

  return (
    <TheoreticalCurriculumPage
      onNavigate={(path, param) => router.push(param ? `${path}/${param}` : path)}
      onSelectLesson={lessonId => router.push(`/curriculum/lesson/${lessonId}`)}
      onSelectLessonQuiz={lessonId => router.push(`/curriculum/quiz/${lessonId}`)}
      onSelectLessonPdf={lessonId => router.push(`/curriculum/lesson/${lessonId}?section=pdf`)}
      onSelectUnitExam={unitId => router.push(`/curriculum/exam/${unitId}`)}
      onSelectCumulativeExam={examId => router.push(`/curriculum/cumulative/${examId}`)}
    />
  );
}
