import React from 'react';
import { CumulativeClient } from './CumulativeClient';

export default async function CumulativeExamPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;
  return <CumulativeClient examId={examId} />;
}
