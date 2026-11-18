'use client';

import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  BookOpen,
  Code2,
  Trophy,
  Sparkles,
  FileText,
  Clock,
  Terminal,
  Tablet,
  Check,
  ChevronLeft,
} from 'lucide-react';

export function HeroShowcase() {
  const [activeTab, setActiveTab] = useState<'understand' | 'apply' | 'progress'>('apply');
  const [codeOutput, setCodeOutput] = useState<string | null>(null);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [selectedExamOption, setSelectedExamOption] = useState<number | null>(1);
  const [examSubmitted, setExamSubmitted] = useState(false);

  // Python demo execution
  const runPythonDemo = () => {
    setIsRunningCode(true);
    setCodeOutput(null);
    setTimeout(() => {
      setIsRunningCode(false);
      setCodeOutput('>>> جاري ترجمة كود Python 3.12...\nالمجموع الكلي: 78 / 80\nالنسبة المئوية: 97.5% - تقدير: ممتاز 🏆');
    }, 600);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto select-none">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-[var(--primary)]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-72 h-72 rounded-full bg-[var(--accent)]/10 blur-3xl pointer-events-none" />

      {/* Main Showcase Application Window */}
      <div className="relative bg-[var(--surface)] rounded-[28px] border border-[var(--line)] shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
        {/* Window Title Bar */}
        <div className="px-5 py-4 bg-[var(--bg-alt)]/80 border-b border-[var(--line)] flex items-center justify-between gap-4">
          {/* Window Traffic Lights */}
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-400/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-400/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-400/80 inline-block" />
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--line)]/60 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('understand')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'understand'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>01 افهم</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('apply')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'apply'
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>02 طبّق</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'progress'
                  ? 'bg-amber-500/10 text-[var(--gold)] shadow-xs'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>03 تقدّم</span>
            </button>
          </div>

          {/* Badge */}
          <div className="hidden sm:flex items-center gap-1 text-[11px] font-semibold text-[var(--primary)]">
            <Sparkles className="w-3 h-3" />
            <span>معاينة تفاعلية</span>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: افهم (Curriculum & Lesson Studio)                  */}
        {/* ======================================================== */}
        {activeTab === 'understand' && (
          <div className="p-6 sm:p-7 space-y-5 animate-fade-in text-right">
            {/* Header info */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
                الوحدة 2 • التفكير الحوسبي وحل المشكلات
              </span>
              <span className="text-xs text-[var(--ink-muted)] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>15 دقيقة شرح</span>
              </span>
            </div>

            {/* Video Preview Card */}
            <div className="relative rounded-[20px] bg-slate-900 text-white p-5 overflow-hidden border border-slate-800 shadow-md">
              <div className="relative z-10 flex flex-col justify-between h-40">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-md">
                    الدرس الأول: خرائط التدفق (Flowcharts)
                  </span>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                    HD 1080p
                  </span>
                </div>

                <div className="flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer">
                    <Play className="w-6 h-6 fill-white ml-0.5" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>شرح معتمد وفقاً لكتيب المفاهيم الوزاري</span>
                  <span className="font-mono">14:32</span>
                </div>
              </div>
            </div>

            {/* Lesson Features Grid */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-[var(--ink)]">ملخص PDF للطباعة</span>
                  <span className="text-[10px] text-[var(--ink-muted)]">جاهز للتحميل والمذاكرة</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-[var(--ink)]">أسئلة الوزارة ونواتج التعلم</span>
                  <span className="text-[10px] text-[var(--ink-muted)]">محلولة خطوة بخطوة</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: طبّق (Interactive Python IDE Studio)               */}
        {/* ======================================================== */}
        {activeTab === 'apply' && (
          <div className="p-5 sm:p-6 space-y-4 animate-fade-in text-right">
            {/* Editor Top Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 font-mono">
                  <Terminal className="w-4 h-4 text-[var(--primary)]" />
                  main.py
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-semibold font-mono">
                  Python 3.12
                </span>
              </div>

              <button
                type="button"
                onClick={runPythonDemo}
                disabled={isRunningCode}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>{isRunningCode ? 'جاري التشغيل...' : 'تشغيل الكود'}</span>
              </button>
            </div>

            {/* Monaco / VS Code Style Editor */}
            <div className="rounded-[18px] bg-[#0E1714] text-slate-100 p-4 font-mono text-xs sm:text-sm border border-[#1C332A] shadow-inner text-left overflow-x-auto" dir="ltr">
              <div className="space-y-1">
                <p className="text-slate-500">
                  <span className="inline-block w-6 text-slate-600 select-none">1</span>
                  <span className="text-emerald-400"># حساب مجموع درجات المنهج والنسبة</span>
                </p>
                <p>
                  <span className="inline-block w-6 text-slate-600 select-none">2</span>
                  <span className="text-cyan-400">grades</span> = [<span className="text-amber-400">20</span>, <span className="text-amber-400">20</span>, <span className="text-amber-400">19</span>, <span className="text-amber-400">19</span>]
                </p>
                <p>
                  <span className="inline-block w-6 text-slate-600 select-none">3</span>
                  <span className="text-cyan-400">total</span> = <span className="text-purple-400">sum</span>(grades)
                </p>
                <p>
                  <span className="inline-block w-6 text-slate-600 select-none">4</span>
                  <span className="text-purple-400">print</span>(<span className="text-amber-300">f"المجموع الكلي: &#123;total&#125; / 80"</span>)
                </p>
                <p className="flex items-center">
                  <span className="inline-block w-6 text-slate-600 select-none">5</span>
                  <span className="text-purple-400">print</span>(<span className="text-amber-300">"النتيجة: متفوق 🌟"</span>)
                  <span className="w-2 h-4 bg-emerald-400 ml-1 animate-pulse" />
                </p>
              </div>
            </div>

            {/* Terminal Output */}
            <div className="rounded-[14px] bg-[var(--bg-alt)] border border-[var(--line)] p-3 text-right">
              <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] mb-1">
                <span className="font-semibold">نافذة المخرجات (Console Output):</span>
                <span className="text-[10px] text-emerald-600 font-mono">Exit Code: 0</span>
              </div>
              <pre className="font-mono text-xs text-[var(--ink)] whitespace-pre-wrap leading-relaxed text-right" dir="rtl">
                {codeOutput || 'اضغط على زر "تشغيل الكود" أعلاه لرؤية المخرجات فورياً...'}
              </pre>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: تقدّم (Tablet Exam Simulator & Mastery)           */}
        {/* ======================================================== */}
        {activeTab === 'progress' && (
          <div className="p-5 sm:p-6 space-y-4 animate-fade-in text-right">
            {/* Exam Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <div>
                <span className="text-xs font-bold text-[var(--ink)] block">
                  امتحان محاكاة التابلت المدرسي
                </span>
                <span className="text-[10px] text-[var(--ink-muted)]">
                  السؤال 3 من 15 • مدة الامتحان: 45 دقيقة
                </span>
              </div>
              <div className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-bold font-mono">
                42:15 متبقية
              </div>
            </div>

            {/* The Question */}
            <div className="p-4 rounded-[16px] bg-[var(--bg-alt)] border border-[var(--line)]">
              <p className="text-xs sm:text-sm font-semibold text-[var(--ink)] leading-relaxed mb-3">
                ما هي القيمة النهائية للمتغير <span className="font-mono text-[var(--primary)] font-bold">x</span> بعد تنفيذ الكود التالي؟
              </p>
              <div className="p-2.5 rounded-lg bg-slate-900 text-emerald-400 font-mono text-xs text-left mb-3" dir="ltr">
                x = 5<br />
                for i in range(3):<br />
                &nbsp;&nbsp;&nbsp;&nbsp;x += i
              </div>

              {/* Multiple Choice Options */}
              <div className="space-y-2">
                {[
                  { id: 0, text: '5 (لم تتغير)' },
                  { id: 1, text: '8 (5 + 0 + 1 + 2)' },
                  { id: 2, text: '11' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedExamOption(opt.id);
                      setExamSubmitted(true);
                    }}
                    className={`w-full p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      selectedExamOption === opt.id
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                        : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                    }`}
                  >
                    <span>{opt.text}</span>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        selectedExamOption === opt.id
                          ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                          : 'border-[var(--line)]'
                      }`}
                    >
                      {selectedExamOption === opt.id && <Check className="w-2.5 h-2.5" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Instant Answer Feedback */}
            {examSubmitted && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>إجابة صحيحة! أحسنت، range(3) تولد الأرقام 0 و 1 و 2. (+10 درجات)</span>
              </div>
            )}
          </div>
        )}

        {/* Bottom Status Bar */}
        <div className="px-5 py-3 bg-[var(--bg-alt)]/60 border-t border-[var(--line)] flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-[var(--ink)]">منظومة المتفوق 2026</span>
          </div>
          <span>انقر بين التبويبات الثلاثة لتجربة بيئة التعلم</span>
        </div>
      </div>

      {/* Floating Pill: Official Ministry Curriculum */}
      <div className="hidden sm:flex absolute -top-4 -left-4 z-20 items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--ink)]">
        <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
        <span>مطابق لمواصفات وزارة التربية والتعليم</span>
      </div>

      {/* Floating Pill: Streak / Mastery */}
      <div className="hidden sm:flex absolute -bottom-4 -right-4 z-20 items-center gap-2 px-3.5 py-2 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--ink)]">
        <span className="text-base">🔥</span>
        <span>متابعة تقدم ذكية وتدريب لحظي</span>
      </div>
    </div>
  );
}

export default HeroShowcase;
