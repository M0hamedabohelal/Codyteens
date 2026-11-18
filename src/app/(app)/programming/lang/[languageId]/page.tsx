import React from 'react';
import { LanguageClient } from './LanguageClient';

export default async function LanguagePage({
  params,
}: {
  params: Promise<{ languageId: string }>;
}) {
  const { languageId } = await params;
  return <LanguageClient languageId={languageId} />;
}
