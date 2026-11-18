import React from 'react';
import { LessonDetailClient } from './LessonDetailClient';

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { lessonId } = await params;
  const { section } = await searchParams;

  return (
    <LessonDetailClient
      lessonId={lessonId}
      initialSection={section === 'pdf' ? 'pdf' : 'video'}
    />
  );
}
