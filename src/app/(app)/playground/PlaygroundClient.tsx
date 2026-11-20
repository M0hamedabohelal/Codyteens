'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { UniversalCodeEditor } from '@/features/programming';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';

export function PlaygroundClient() {
  const router = useRouter();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* 1. Breadcrumb Navigation */}
      <Breadcrumb
        items={[
          { label: 'الرئيسية', onClick: () => router.push('/') },
          { label: 'المعمل البرمجي ومحرر الأكواد', active: true }
        ]}
      />

      <h1 className="sr-only">محرر الأكواد أونلاين والمعمل البرمجي التفاعلي</h1>

      {/* 2. Main Universal Code Editor */}
      <div className="space-y-3">
        <UniversalCodeEditor
          initialLanguage="python"
          height="620px"
          showLanguageSelector={true}
        />
      </div>
    </div>
  );
}
