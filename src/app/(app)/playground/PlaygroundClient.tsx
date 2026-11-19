'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { UniversalCodeEditor } from '@/features/programming';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { Card } from '@/shared/ui/Card';
import {
  Code2,
  Sparkles,
  Zap,
  ShieldCheck,
  Download,
  BookOpen,
  Laptop,
  Terminal,
  Layers,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/shared/ui/Button';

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

      {/* 2. Page Header Hero */}
      <div className="p-6 sm:p-8 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-heading font-semibold text-xs border border-[var(--primary)]/20">
              <Sparkles className="w-3.5 h-3.5" />
              المعمل البرمجي السحابي 2.0
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 font-heading font-semibold text-xs border border-emerald-500/20">
              <Zap className="w-3.5 h-3.5" />
              تشغيل فوري في المتصفح (WebAssembly)
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] font-mono text-xs">
              5 لغات برمجة معتمدة
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-heading font-black text-[var(--ink)] tracking-tight">
            محرر الأكواد التفاعلي الشامل (Online IDE)
          </h1>

          <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-3xl font-body">
            اكتب، عدّل، وشغّل أشهر لغات البرمجة العالمية (بايثون 3، جافاسكريبت، تطوير الويب HTML/CSS، سي بلس بلس، وقواعد البيانات SQL) مباشرة في متصفحك أو التابلت المدرسي دون الحاجة لتثبيت أي برامج!
          </p>
        </div>

        {/* Quick Language Badges Bar */}
        <div className="flex lg:flex-col items-start gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--ink-muted)]">
            <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
            <span>بيئة تنفيذ معزولة وآمنة 100%</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--ink-muted)]">
            <Download className="w-4 h-4 text-[var(--accent)]" />
            <span>تنزيل وحفظ الكود بضغطة زر</span>
          </div>
        </div>
      </div>

      {/* 3. Main Universal Code Editor */}
      <div className="space-y-3">
        <UniversalCodeEditor
          initialLanguage="python"
          height="620px"
          showLanguageSelector={true}
        />
      </div>

      {/* 4. Supported Languages Information Cards */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[var(--primary)]" />
            <span>اللغات والتقنيات المدعومة داخل المحرر</span>
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/programming')}
            className="text-xs font-bold text-[var(--primary)]"
          >
            <span>استعراض المسار العملي</span>
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card padding="md" className="space-y-2 border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center text-lg">
                🐍
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--ink)]">بايثون (Python 3)</h3>
                <span className="text-[11px] text-[var(--ink-muted)]">اللغة المعتمدة لوزارة التربية والتعليم</span>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              تعمل بواسطة مفسر Pyodide الحقيقي المبني على WebAssembly، يدعم الدوال، الحلقات، القوائم، والمكتبات الرياضية.
            </p>
          </Card>

          <Card padding="md" className="space-y-2 border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center text-lg">
                🟨
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--ink)]">جافاسكريبت (JavaScript ES6)</h3>
                <span className="text-[11px] text-[var(--ink-muted)]">لغة الويب وتطبيقات العصر</span>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              تنفيذ فوري وسريع للأكواد والخوارزميات في بيئة معزولة مع إظهار المخرجات في شاشة Console واضحة.
            </p>
          </Card>

          <Card padding="md" className="space-y-2 border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-400 border border-orange-500/20 flex items-center justify-center text-lg">
                🌐
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--ink)]">تطوير الويب (HTML / CSS / JS)</h3>
                <span className="text-[11px] text-[var(--ink-muted)]">معاينة حية تفاعلية مباشرة</span>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              صمم واجهات الويب وشاهد النتيجة والتفاعل المباشر فوراً في شاشة المعاينة الحية المدمجة.
            </p>
          </Card>

          <Card padding="md" className="space-y-2 border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center text-lg">
                ⚡
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--ink)]">سي بلس بلس (C / C++)</h3>
                <span className="text-[11px] text-[var(--ink-muted)]">البرمجة الهيكلية والخوارزميات</span>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              تنفيذ برامج C++ القياسية، جمل الطباعة، الحلقات، الشروط، وتراكيب البيانات.
            </p>
          </Card>

          <Card padding="md" className="space-y-2 border border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center text-lg">
                🗄️
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--ink)]">قواعد البيانات (SQL)</h3>
                <span className="text-[11px] text-[var(--ink-muted)]">منهج تكنولوجيا المعلومات ونظم البيانات</span>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              أنشئ الجداول واستعلم عن البيانات بواسطة CREATE و INSERT و SELECT وشاهد النتيجة في جدول منسق.
            </p>
          </Card>

          <Card padding="md" className="space-y-2 border border-[var(--line)] bg-gradient-to-br from-[var(--primary-soft)] to-transparent">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center text-lg shadow-sm">
                💡
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[var(--ink)]">جاهز للتابلت المدرسي</h3>
                <span className="text-[11px] text-[var(--primary)] font-semibold">100% متوافق بدون برامج</span>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
              يعمل على متصفح Chrome في تابلت الثانوية العامة والموبايل والكمبيوتر دون الحاجة لأي صلاحيات خاصة.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
