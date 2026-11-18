'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  BookOpen,
  Code2,
  Trophy,
  Sparkles,
  FileText,
  Clock,
  Terminal,
  Check,
  X,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Flame,
} from 'lucide-react';

interface QuestionOption {
  id: number;
  letter: string;
  text: string;
  isCorrect: boolean;
  explanation: string;
}

interface ExamQuestion {
  id: number;
  title: string;
  topic: string;
  codeSnippet?: {
    lang: string;
    lines: { num: number; code: string; highlight?: boolean }[];
  };
  options: QuestionOption[];
}

const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 1,
    title: 'ما هي القيمة النهائية للمتغير x بعد تنفيذ الكود التالي؟',
    topic: 'تتبّع الحلقات التكرارية (Loop Tracing)',
    codeSnippet: {
      lang: 'Python 3.12',
      lines: [
        { num: 1, code: 'x = 5' },
        { num: 2, code: 'for i in range(3):' },
        { num: 3, code: '    x += i', highlight: true },
      ],
    },
    options: [
      {
        id: 0,
        letter: 'أ',
        text: '5 (القيمة لم تتغير)',
        isCorrect: false,
        explanation: 'خطأ شائع: حلقة for تُنفّذ 3 دورات وتُغيّر قيمة x في كل دورة وليست ثابتة.',
      },
      {
        id: 1,
        letter: 'ب',
        text: '8 (الناتج: 5 + 0 + 1 + 2)',
        isCorrect: true,
        explanation: 'إجابة صحيحة وممتازة! 🎉 دالة range(3) تولد الأرقام (0، 1، 2)، فيكون الناتج: 5 + 0 + 1 + 2 = 8.',
      },
      {
        id: 2,
        letter: 'ج',
        text: '11 (افتراض أن المدى يبدأ من 1)',
        isCorrect: false,
        explanation: 'غير صحيح: دالة range(3) في بايثون تبدأ دائماً من 0 وليس 1 (تولد 0, 1, 2).',
      },
      {
        id: 3,
        letter: 'د',
        text: '6 (دورة واحدة فقط)',
        isCorrect: false,
        explanation: 'غير صحيح: الحلقة تستمر لـ 3 دورات كاملة (i=0 ثم i=1 ثم i=2) وليس دورة واحدة.',
      },
    ],
  },
  {
    id: 2,
    title: 'ما الذي ستطبعه دالة print على الشاشة بعد تشغيل هذا الكود؟',
    topic: 'فهرسة القوائم (List Indexing)',
    codeSnippet: {
      lang: 'Python 3.12',
      lines: [
        { num: 1, code: 'languages = ["بايثون", "جافاسكريبت", "كوتلن"]' },
        { num: 2, code: 'print(languages[1])', highlight: true },
      ],
    },
    options: [
      {
        id: 0,
        letter: 'أ',
        text: 'بايثون',
        isCorrect: false,
        explanation: 'خطأ: الفهرسة في بايثون تبدأ من الصفر، فالعنصر languages[0] هو "بايثون".',
      },
      {
        id: 1,
        letter: 'ب',
        text: 'جافاسكريبت',
        isCorrect: true,
        explanation: 'إجابة عبقرية! 🎯 الفهرس [0] هو الأول، والفهرس [1] يطابق دائماً العنصر الثاني في القائمة.',
      },
      {
        id: 2,
        letter: 'ج',
        text: 'كوتلن',
        isCorrect: false,
        explanation: 'غير صحيح: "كوتلن" هي العنصر الثالث وتقع عند الفهرس languages[2].',
      },
      {
        id: 3,
        letter: 'د',
        text: 'IndexError (خطأ في الفهرس)',
        isCorrect: false,
        explanation: 'غير صحيح: القائمة تحتوي على 3 عناصر، والفهرس 1 صالح تماماً.',
      },
    ],
  },
  {
    id: 3,
    title: 'في خرائط التدفق (Flowcharts)، ما هو الرمز القياسي المستخدم لتمثيل اتخاذ القرار والشرط؟',
    topic: 'خرائط التدفق والمعايير الوزارية',
    options: [
      {
        id: 0,
        letter: 'أ',
        text: 'المستطيل (Rectangle)',
        isCorrect: false,
        explanation: 'المستطيل يُستخدم للعمليات الحسابية والمعالجة (Process) وليس لاتخاذ القرار.',
      },
      {
        id: 1,
        letter: 'ب',
        text: 'المعين (Rhombus / Diamond)',
        isCorrect: true,
        explanation: 'أحسنت! 🏆 شكل المعين يمثل الشرط والتفرع (Decision) بفرعين نعم/لا (True/False).',
      },
      {
        id: 2,
        letter: 'ج',
        text: 'متوازي الأضلاع (Parallelogram)',
        isCorrect: false,
        explanation: 'متوازي الأضلاع مخصص لعمليات الإدخال (Input) والإخراج (Output).',
      },
      {
        id: 3,
        letter: 'د',
        text: 'الشكل البيضاوي (Oval)',
        isCorrect: false,
        explanation: 'الشكل البيضاوي مخصص لنقطتي البداية والنهاية (Start / End).',
      },
    ],
  },
];

export function HeroShowcase() {
  const [activeTab, setActiveTab] = useState<'understand' | 'apply' | 'progress'>('progress');
  
  // Tab 1 state: Video preview simulation
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  // Tab 2 state: Python demo execution
  const [codeOutput, setCodeOutput] = useState<string | null>(null);
  const [isRunningCode, setIsRunningCode] = useState(false);

  // Tab 3 state: Tablet exam questions & answers
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  // Default to question 0 having option 1 ('8') selected as the initial showcase preview
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number | null>>({
    0: 1,
  });

  // Live countdown timer simulation (starts at 42:15)
  const [secondsRemaining, setSecondsRemaining] = useState(42 * 60 + 15);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const runPythonDemo = () => {
    setIsRunningCode(true);
    setCodeOutput(null);
    setTimeout(() => {
      setIsRunningCode(false);
      setCodeOutput('>>> جاري تشغيل main.py عبر Python 3.12...\nالمجموع الكلي: 78 / 80\nالنسبة المئوية: 97.5% - التقدير: ممتاز 🏆\n[تم الانتهاء بنجاح - Exit Code: 0]');
    }, 550);
  };

  const currentQ = EXAM_QUESTIONS[currentQuestionIndex];
  const selectedOptionId = selectedAnswers[currentQuestionIndex] ?? null;
  const selectedOption = currentQ.options.find((opt) => opt.id === selectedOptionId);
  const isAnswered = selectedOptionId !== null;
  const isCorrect = selectedOption?.isCorrect ?? false;

  const handleSelectOption = (optId: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: optId,
    }));
  };

  const handleResetCurrentQuestion = () => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: null,
    }));
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto select-none">
      {/* Decorative ambient background glows */}
      <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-[var(--primary)]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-72 h-72 rounded-full bg-[var(--accent)]/10 blur-3xl pointer-events-none" />

      {/* Floating Pill: Official Ministry Curriculum */}
      <div className="hidden sm:flex absolute -top-3.5 right-6 z-20 items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)]/95 backdrop-blur-md border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--ink)]">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
          مطابق لمواصفات وزارة التربية والتعليم
        </span>
      </div>

      {/* Floating Pill: Streak / Mastery */}
      <div className="hidden sm:flex absolute -bottom-3.5 left-6 z-20 items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)]/95 backdrop-blur-md border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--ink)]">
        <Flame className="w-4 h-4 text-amber-500 animate-bounce" />
        <span>متابعة تقدم ذكية وتدريب تابلت لحظي</span>
      </div>

      {/* Main Showcase Application Window */}
      <div className="relative bg-[var(--surface)] rounded-[28px] border border-[var(--line)] shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
        {/* Window Title Bar */}
        <div className="px-4 sm:px-5 py-3.5 bg-[var(--bg-alt)]/85 border-b border-[var(--line)] flex items-center justify-between gap-2 sm:gap-4">
          {/* Window Traffic Lights */}
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/90 shadow-xs inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-400/90 shadow-xs inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/90 shadow-xs inline-block" />
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface)] border border-[var(--line)]/70 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('understand')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'understand'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] shadow-xs font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>01 افهم</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('apply')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'apply'
                  ? 'bg-[var(--primary-soft)] text-[var(--primary)] shadow-xs font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>02 طبّق</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeTab === 'progress'
                  ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 shadow-xs font-bold'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>03 تقدّم</span>
            </button>
          </div>

          {/* Interactive Badge */}
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold text-[var(--primary)] bg-[var(--primary-soft)] px-2.5 py-1 rounded-full border border-[var(--primary)]/20">
            <Sparkles className="w-3 h-3 text-[var(--primary)]" />
            <span>معاينة تفاعلية</span>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: افهم (Curriculum & Lesson Studio)                  */}
        {/* ======================================================== */}
        {activeTab === 'understand' && (
          <div className="p-5 sm:p-6 space-y-4 animate-fade-in text-right">
            {/* Header info */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)]">
                الوحدة 2 • التفكير الحوسبي والخوارزميات
              </span>
              <span className="text-xs text-[var(--ink-muted)] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>15 دقيقة شرح مركز</span>
              </span>
            </div>

            {/* Video Preview Card */}
            <div className="relative rounded-[20px] bg-slate-950 text-white p-5 overflow-hidden border border-slate-800 shadow-md">
              <div className="relative z-10 flex flex-col justify-between h-44">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-md">
                    الدرس الأول: خرائط التدفق (Flowcharts)
                  </span>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-950/70 px-2 py-0.5 rounded border border-emerald-800/40">
                    FHD 1080p
                  </span>
                </div>

                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setIsPlayingVideo(!isPlayingVideo)}
                    className="w-14 h-14 rounded-full bg-[var(--primary)] text-white flex items-center justify-center shadow-xl hover:scale-110 active:scale-95 transition-all cursor-pointer"
                    title={isPlayingVideo ? 'إيقاف مؤقت' : 'تشغيل العرض'}
                  >
                    {isPlayingVideo ? (
                      <Pause className="w-6 h-6 fill-white" />
                    ) : (
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    )}
                  </button>
                </div>

                <div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 mb-2 overflow-hidden">
                    <div
                      className={`h-full bg-[var(--primary)] rounded-full transition-all duration-300 ${
                        isPlayingVideo ? 'w-2/3 animate-pulse' : 'w-1/4'
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>
                      {isPlayingVideo
                        ? 'جاري استعراض الشرح بالفيديو عالي الدقة...'
                        : 'انقر لتشغيل مقطع من شرح كتيب المفاهيم'}
                    </span>
                    <span className="font-mono text-emerald-400">
                      {isPlayingVideo ? '04:18 / 14:32' : '14:32'}
                    </span>
                  </div>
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
                  <span className="block text-xs font-bold text-[var(--ink)]">ملخص PDF معتمد</span>
                  <span className="text-[10px] text-[var(--ink-muted)]">مطابق لكتيب المفاهيم</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-[var(--ink)]">نواتج تعلم الوزارة</span>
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
                  solution.py
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-semibold font-mono">
                  Python 3.12
                </span>
              </div>

              <button
                type="button"
                onClick={runPythonDemo}
                disabled={isRunningCode}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-75"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>{isRunningCode ? 'جاري التشغيل...' : 'تشغيل الكود'}</span>
              </button>
            </div>

            {/* Monaco / VS Code Style Editor */}
            <div className="rounded-[18px] bg-[#0A1210] text-slate-100 p-4 font-mono text-xs sm:text-sm border border-[#162A23] shadow-inner text-left overflow-x-auto" dir="ltr">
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
                  <span className="text-purple-400">print</span>(<span className="text-amber-300">f&quot;المجموع الكلي: &#123;total&#125; / 80&quot;</span>)
                </p>
                <p className="flex items-center">
                  <span className="inline-block w-6 text-slate-600 select-none">5</span>
                  <span className="text-purple-400">print</span>(<span className="text-amber-300">&quot;النتيجة: متفوق 🌟&quot;</span>)
                  <span className="w-2 h-4 bg-emerald-400 ml-1 animate-pulse" />
                </p>
              </div>
            </div>

            {/* Terminal Output */}
            <div className="rounded-[14px] bg-[var(--bg-alt)] border border-[var(--line)] p-3 text-right">
              <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)] mb-1">
                <span className="font-semibold">نافذة المخرجات التفاعلية (Console):</span>
                <span className="text-[10px] text-emerald-600 font-mono font-semibold">Exit Code: 0</span>
              </div>
              <pre className="font-mono text-xs text-[var(--ink)] whitespace-pre-wrap leading-relaxed text-right font-medium" dir="rtl">
                {codeOutput || 'اضغط على زر "تشغيل الكود" لرؤية التنفيذ الفوري في المتصفح دون الحاجة لتثبيت أي برامج...'}
              </pre>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: تقدّم (Tablet Exam Simulator & Interactive Logic) */}
        {/* ======================================================== */}
        {activeTab === 'progress' && (
          <div className="p-5 sm:p-6 space-y-4 animate-fade-in text-right">
            {/* Exam Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[var(--ink)] block">
                    امتحان محاكاة التابلت المدرسي
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold">
                    محاكاة رسمية
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-[var(--ink-muted)]">
                  <span>السؤال {currentQuestionIndex + 1} من {EXAM_QUESTIONS.length}</span>
                  <span>•</span>
                  <span>{currentQ.topic}</span>
                </div>
              </div>

              {/* Live Countdown Timer */}
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs font-bold font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(secondsRemaining)} متبقية</span>
              </div>
            </div>

            {/* Question Progress Tracker */}
            <div className="flex items-center gap-1.5 w-full">
              {EXAM_QUESTIONS.map((q, idx) => {
                const isCurrent = idx === currentQuestionIndex;
                const ans = selectedAnswers[idx];
                const answered = ans !== undefined && ans !== null;
                const correct = answered && q.options.find((o) => o.id === ans)?.isCorrect;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentQuestionIndex(idx)}
                    className={`flex-1 h-2 rounded-full transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--primary)] ring-2 ring-[var(--primary)]/30'
                        : answered
                        ? correct
                          ? 'bg-emerald-500'
                          : 'bg-rose-400'
                        : 'bg-[var(--line)] hover:bg-[var(--line)]/80'
                    }`}
                    title={`السؤال ${idx + 1}`}
                  />
                );
              })}
            </div>

            {/* Question Card */}
            <div className="p-4 rounded-[18px] bg-[var(--bg-alt)] border border-[var(--line)] space-y-3">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs sm:text-sm font-bold text-[var(--ink)] leading-relaxed">
                  {currentQ.title}
                </p>
                <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--line)]">
                  10 درجات
                </span>
              </div>

              {/* Code Snippet Box (if present) */}
              {currentQ.codeSnippet && (
                <div className="rounded-xl bg-[#09110F] text-slate-100 p-3 font-mono text-xs border border-[#162A23] shadow-inner text-left" dir="ltr">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-1.5 mb-2">
                    <span className="text-emerald-400 font-semibold">{currentQ.codeSnippet.lang}</span>
                    <span className="text-slate-500 font-mono">snippet</span>
                  </div>
                  <div className="space-y-1">
                    {currentQ.codeSnippet.lines.map((l) => (
                      <div
                        key={l.num}
                        className={`flex items-center px-1 rounded ${
                          l.highlight ? 'bg-emerald-950/40 text-emerald-300 font-semibold' : ''
                        }`}
                      >
                        <span className="w-5 text-slate-600 select-none text-[11px]">{l.num}</span>
                        <span>{l.code}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Multiple Choice Options */}
              <div className="space-y-2 pt-1">
                {currentQ.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  const showCorrectIndicator = isAnswered && opt.isCorrect;
                  const showWrongIndicator = isAnswered && isSelected && !opt.isCorrect;

                  let borderStyle = 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--primary)]/60 hover:bg-[var(--surface)]';
                  if (isSelected) {
                    if (opt.isCorrect) {
                      borderStyle = 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/25';
                    } else {
                      borderStyle = 'border-rose-400 bg-rose-500/10 text-rose-800 dark:text-rose-300 ring-2 ring-rose-500/25';
                    }
                  } else if (isAnswered && opt.isCorrect) {
                    borderStyle = 'border-emerald-500/70 border-dashed bg-emerald-500/5 text-emerald-800 dark:text-emerald-300';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(opt.id)}
                      className={`w-full p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${borderStyle}`}
                    >
                      <div className="flex items-center gap-2.5 text-right">
                        <span
                          className={`w-6 h-6 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 border ${
                            isSelected
                              ? opt.isCorrect
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-rose-600 text-white border-rose-600'
                              : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border-[var(--line)]'
                          }`}
                        >
                          {opt.letter}
                        </span>
                        <span>{opt.text}</span>
                      </div>

                      <div className="shrink-0 mr-2">
                        {showCorrectIndicator && (
                          <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                        {showWrongIndicator && (
                          <div className="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xs">
                            <X className="w-3 h-3" />
                          </div>
                        )}
                        {!showCorrectIndicator && !showWrongIndicator && (
                          <div className="w-4 h-4 rounded-full border border-[var(--line)]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Instant Answer Feedback Logic */}
            {isAnswered && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-semibold animate-fade-in ${
                  isCorrect
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  )}
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">
                        {isCorrect ? 'إجابة صحيحة ومطابقة لنموذج الإجابة الوزاري (+10 درجات)' : 'إجابة غير صحيحة — راجع التوضيح التالي:'}
                      </span>
                      {!isCorrect && (
                        <button
                          type="button"
                          onClick={handleResetCurrentQuestion}
                          className="text-[11px] underline hover:text-rose-900 dark:hover:text-rose-200 cursor-pointer flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          إعادة المحاولة
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] font-normal leading-relaxed opacity-95">
                      {selectedOption?.explanation}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation & Controls */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] hover:bg-[var(--bg-alt)] disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
                السؤال السابق
              </button>

              <span className="text-[11px] text-[var(--ink-muted)]">
                اختر إجابة لرؤية التصحيح الفوري
              </span>

              <button
                type="button"
                onClick={() => setCurrentQuestionIndex((prev) => Math.min(EXAM_QUESTIONS.length - 1, prev + 1))}
                disabled={currentQuestionIndex === EXAM_QUESTIONS.length - 1}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] disabled:opacity-40 disabled:pointer-events-none cursor-pointer transition-colors"
              >
                السؤال التالي
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Bottom Status Bar */}
        <div className="px-5 py-3 bg-[var(--bg-alt)]/70 border-t border-[var(--line)] flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-[var(--ink)]">منظومة المتفوق 2026</span>
          </div>
          <span className="text-[11px]">جرّب التبديل بين التبويبات (افهم • طبّق • تقدّم)</span>
        </div>
      </div>
    </div>
  );
}

export default HeroShowcase;
