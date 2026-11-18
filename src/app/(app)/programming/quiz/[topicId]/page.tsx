import React from 'react';
import { TopicQuizClient } from './TopicQuizClient';

export default async function TopicQuizPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;
  return <TopicQuizClient topicId={topicId} />;
}
