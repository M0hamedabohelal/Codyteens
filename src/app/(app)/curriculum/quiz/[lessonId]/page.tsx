import React from 'react';
import { LessonQuizClient } from './LessonQuizClient';

export default async function QuizPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  return <LessonQuizClient lessonId={lessonId} />;
}
