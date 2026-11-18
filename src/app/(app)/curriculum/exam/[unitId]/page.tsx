import React from 'react';
import { UnitExamClient } from './UnitExamClient';

export default async function ExamPage({
  params,
}: {
  params: Promise<{ unitId: string }>;
}) {
  const { unitId } = await params;
  return <UnitExamClient unitId={unitId} />;
}
