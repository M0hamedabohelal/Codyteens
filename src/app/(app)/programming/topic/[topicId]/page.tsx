import React from 'react';
import { TopicClient } from './TopicClient';

export default async function TopicPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;
  return <TopicClient topicId={topicId} />;
}
