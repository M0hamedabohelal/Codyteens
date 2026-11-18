import React from 'react';
import { CumulativeQuizClient } from './CumulativeQuizClient';

export default async function CumulativeTopicPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;
  return <CumulativeQuizClient topicId={topicId} />;
}
