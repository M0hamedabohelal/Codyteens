'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';

const UniversalCodeEditor = dynamic(
  () => import('@/features/programming/components/UniversalCodeEditor').then(m => m.UniversalCodeEditor),
  {
    ssr: false,
    loading: () => (
      <div className="h-[620px] rounded-[20px] bg-slate-950 border border-[var(--line)] flex flex-col items-center justify-center gap-3 text-slate-300">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
        <span className="text-xs font-heading">جاري تجهيز المعمل البرمجي ومحرر الأكواد...</span>
      </div>
    ),
  }
);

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
          storageKey="playground"
        />
      </div>
    </div>
  );
}
