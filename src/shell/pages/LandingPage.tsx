import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useAuth } from '@/features/auth';
import { Button, Modal } from '@/shared/ui';
import {
  CheckoutModal,
  INDIVIDUAL_ITEMS,
  FULL_TERM_PLAN,
  getItemById,
  PricingItem
} from '@/features/billing';
import {
  Play,
  FileText,
  CheckSquare,
  Code2,
  ArrowLeft,
  Trophy,
  BookOpen,
  Layout,
  Clock,
  Sparkles,
  Crown,
  Layers,
  Check,
  CreditCard,
  Tablet,
  CheckCircle2,
  Terminal,
  Zap,
  RotateCcw,
  Star,
  ShieldAlert,
  Flame
} from 'lucide-react';

export interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { isAuthenticated } = useAuth();

  // Video and Checkout Modal States
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<'unit' | 'term'>('term');
  const [selectedLandingUnitId, setSelectedLandingUnitId] = useState<string>('unit-1');

  // Interactive Hero Showcase States
  const [activeDemoTab, setActiveDemoTab] = useState<'code' | 'tablet'>('code');
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [codeExecuted, setCodeExecuted] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);

  const selectedLandingItem: PricingItem = getItemById(selectedLandingUnitId);

  const handleStartLearning = () => {
    if (isAuthenticated) {
      onNavigate('/dashboard');
    } else {
      onNavigate('/login');
    }
  };

  const handleSubscribeClick = (plan: 'unit' | 'term') => {
    if (!isAuthenticated) {
      sessionStorage.setItem('pending_plan', plan);
      if (plan === 'unit') {
        sessionStorage.setItem('pending_unit_id', selectedLandingUnitId);
      }
      onNavigate('/login');
      return;
    }
    setSelectedPlanForCheckout(plan);
    setCheckoutOpen(true);
  };

  // Run Code Simulation
  const handleRunCode = () => {
    if (isRunningCode) return;
    setIsRunningCode(true);
    setTimeout(() => {
      setIsRunningCode(false);
      setCodeExecuted(true);
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.65 }
        });
      } catch {
        // ignore
      }
    }, 450);
  };

  // Quiz Option Selection
  const handleSelectQuizOption = (optionIndex: number) => {
    setSelectedQuizOption(optionIndex);
    if (optionIndex === 2) {
      // Correct Option
      try {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.65 }
        });
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="relative overflow-hidden bg-slate-50 dark:bg-[#070C18] min-h-screen text-right font-cairo transition-colors duration-200">
      {/* ========================================================= */}
      {/* 1. ATMOSPHERIC TECH LIGHTING & GRID BACKGROUND             */}
      {/* ========================================================= */}
      <div className="absolute inset-0 bg-tech-grid opacity-60 dark:opacity-30 pointer-events-none" />

      {/* Ambient Gradient Glows */}
      <div className="absolute -top-32 -right-20 w-[650px] h-[650px] bg-gradient-to-br from-indigo-500/20 via-blue-500/10 to-transparent rounded-full blur-3xl pointer-events-none animate-glow-pulse" />
      <div className="absolute -top-20 -left-20 w-[550px] h-[550px] bg-gradient-to-bl from-cyan-500/20 via-indigo-500/10 to-transparent rounded-full blur-3xl pointer-events-none animate-glow-pulse" />
      <div className="absolute top-[600px] right-1/3 w-[450px] h-[450px] bg-gradient-to-tr from-purple-500/15 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 pb-20 space-y-16 sm:space-y-24">
        {/* ========================================================= */}
        {/* HERO SECTION                                              */}
        {/* ========================================================= */}
        <section id="hero" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2 sm:pt-6">
          {/* Right Column: High-Energy Headlines & CTAs (RTL) */}
          <div className="lg:col-span-6 space-y-6">
            {/* Top Glowing Shimmer Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-indigo-50 via-blue-50 to-purple-50 dark:from-indigo-950/60 dark:to-purple-950/60 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-700 dark:text-cyan-300 text-xs font-bold shadow-xs">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600 dark:bg-cyan-400"></span>
              </span>
              <span>المنصة الذكية الأولى لطلاب الثانوي • دفعة 2026/2027</span>
            </div>

            {/* Main Punchy Tech Headline */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-black text-slate-900 dark:text-white tracking-tight leading-[1.18]">
                افهم البرمجة بذكاء،
                <span className="block mt-2 bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
                  واقفل امتحان التابلت 🚀
                </span>
              </h1>
            </div>

            {/* High-Impact Supporting Text */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-xl">
              منصة تفاعلية ممتعة تدمج بين <strong className="text-slate-900 dark:text-white font-bold">محاكي كتابة الكود الفوري (Python)</strong>، وشروحات نواتج التعلم الوزارية، وبنك أسئلة يحاكي امتحانات التابلت وكتيب المفاهيم بدقة 100%.
            </p>

            {/* Hero Interactive CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={handleStartLearning}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-600 text-white font-black text-base shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <span>ابدأ التعلم الآن مجاناً</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </button>

              <button
                onClick={() => setShowVideoModal(true)}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-white/90 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-cyan-400 font-bold text-base border border-slate-200 dark:border-slate-800 shadow-soft hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-cyan-400 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-indigo-600 dark:fill-cyan-400 ml-0.5" />
                </div>
                <span>شاهد جولة في المنصة</span>
              </button>
            </div>

            {/* Trust Badges - Modern Glass Pills */}
            <div className="pt-3 flex flex-wrap items-center gap-2.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>محاكي امتحان التابلت المدرسي</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-700 dark:text-cyan-300">
                <Code2 className="w-4 h-4 text-indigo-600 dark:text-cyan-400" />
                <span>محرر بايثون فوري بدون إنترنت</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200/60 dark:border-blue-800/60 text-blue-700 dark:text-sky-300">
                <FileText className="w-4 h-4 text-blue-600 dark:text-sky-400" />
                <span>ملخصات وكتيب المفاهيم (PDF)</span>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* Left Column: Interactive IDE & Tablet Simulator (SHOWCASE) */}
          {/* ========================================================= */}
          <div className="lg:col-span-6 relative">
            {/* Ambient Multi-Color Glow Behind Terminal */}
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-3xl blur-xl opacity-40 group-hover:opacity-60 transition duration-500 animate-glow-pulse" />

            {/* Floating Gamified Badge 1: Top Left */}
            <div className="absolute -top-5 -left-4 z-30 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xl animate-float">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-black text-slate-800 dark:text-white">+250 XP مكتسبة</p>
                <p className="text-[9px] text-slate-500 dark:text-slate-400">تقفيل كود بايثون 🐍</p>
              </div>
            </div>

            {/* Floating Gamified Badge 2: Bottom Right */}
            <div className="absolute -bottom-5 -right-4 z-30 hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 shadow-xl animate-float-delayed">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-black text-slate-800 dark:text-white">100% محاكي الوزارة</p>
                <p className="text-[9px] text-slate-500 dark:text-slate-400">تحديث امتحان التابلت</p>
              </div>
            </div>

            {/* Main Showcase Terminal Window */}
            <div className="relative z-20 rounded-2xl overflow-hidden bg-[#0D1117] border border-slate-800 shadow-2xl transition-all">
              {/* Window Header Bar with Tabs and Controls */}
              <div className="bg-[#161B22] px-4 py-3 flex items-center justify-between border-b border-slate-800 select-none">
                {/* Traffic Light Dots */}
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/90 inline-block shadow-xs" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/90 inline-block shadow-xs" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/90 inline-block shadow-xs" />
                </div>

                {/* Interactive Mode Switcher Tabs */}
                <div className="flex items-center gap-1 bg-[#0D1117] p-1 rounded-xl border border-slate-800 text-xs font-bold">
                  <button
                    onClick={() => setActiveDemoTab('code')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      activeDemoTab === 'code'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>محرر كود بايثون</span>
                  </button>

                  <button
                    onClick={() => setActiveDemoTab('tablet')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      activeDemoTab === 'tablet'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span>امتحان التابلت</span>
                  </button>
                </div>

                {/* Status Indicator */}
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Python 3.12</span>
                </div>
              </div>

              {/* =================================================== */}
              {/* TAB 1: INTERACTIVE PYTHON CODE EDITOR               */}
              {/* =================================================== */}
              {activeDemoTab === 'code' && (
                <div className="p-4 sm:p-5 space-y-4">
                  {/* File Tab Title */}
                  <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800/80 pb-2.5">
                    <div className="flex items-center gap-2 font-mono">
                      <Terminal className="w-4 h-4 text-indigo-400" />
                      <span className="text-slate-200 font-bold">solve_problem.py</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">الصف الثاني الثانوي</span>
                    </div>

                    {/* Interactive Run Button */}
                    <button
                      onClick={handleRunCode}
                      disabled={isRunningCode}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs shadow-md shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <Play className="w-3 h-3 fill-slate-950" />
                      <span>{isRunningCode ? 'جاري التشغيل...' : 'تشغيل الكود ▶️'}</span>
                    </button>
                  </div>

                  {/* Code Editor Body */}
                  <div className="font-mono text-xs sm:text-[13px] leading-relaxed text-left dir-ltr space-y-1 overflow-x-auto py-1">
                    <p className="text-slate-500 italic"># منهج الحاسب وتكنولوجيا المعلومات - الوزاري</p>
                    <p>
                      <span className="text-purple-400 font-bold">def</span>{' '}
                      <span className="text-cyan-400 font-bold">calculate_readiness</span>
                      <span className="text-slate-300">(exam_score):</span>
                    </p>
                    <p className="pl-4">
                      <span className="text-purple-400 font-bold">if</span>{' '}
                      <span className="text-slate-300">exam_score &gt;= </span>
                      <span className="text-amber-400 font-bold">95</span>
                      <span className="text-slate-300">:</span>
                    </p>
                    <p className="pl-8 text-emerald-400">
                      <span className="text-purple-400 font-bold">return</span>{' '}
                      <span>&quot;🌟 ممتاز! جاهز تماماً لتقفيل امتحان التابلت&quot;</span>
                    </p>
                    <p className="pl-4">
                      <span className="text-purple-400 font-bold">return</span>{' '}
                      <span className="text-emerald-400">&quot;تدرب أكثر على بنك الأسئلة&quot;</span>
                    </p>
                    <p className="pt-2">
                      <span className="text-cyan-400">print</span>
                      <span className="text-slate-300">(calculate_readiness(</span>
                      <span className="text-amber-400 font-bold">98</span>
                      <span className="text-slate-300">))</span>
                    </p>
                  </div>

                  {/* Simulated Terminal Output Drawer */}
                  <div className="rounded-xl bg-[#090D13] p-3.5 border border-slate-800 text-left dir-ltr font-mono text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 border-b border-slate-800/80 pb-1">
                      <span className="text-indigo-400 font-bold">Output Console</span>
                      <span>Execution Time: 0.02s</span>
                    </div>

                    {codeExecuted ? (
                      <div className="space-y-1 pt-1 animate-fade-in">
                        <p className="text-emerald-400 font-bold">
                          &gt; 🌟 ممتاز! جاهز تماماً لتقفيل امتحان التابلت
                        </p>
                        <p className="text-slate-400 text-[11px]">
                          &gt; Process finished with exit code 0 (100% Correct)
                        </p>
                      </div>
                    ) : (
                      <p className="text-slate-600 text-[11px] py-1">
                        اضغط على زر &quot;تشغيل الكود ▶️&quot; لمعاينة المخرجات الفورية...
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* =================================================== */}
              {/* TAB 2: TABLET EXAM QUESTION SIMULATOR               */}
              {/* =================================================== */}
              {activeDemoTab === 'tablet' && (
                <div className="p-4 sm:p-5 space-y-4">
                  {/* Tablet Exam Header Bar */}
                  <div className="flex items-center justify-between bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-bold text-[10px]">
                        سؤال 1 من 15
                      </span>
                      <span className="text-slate-300 font-bold">امتحان تجريبي لتابلت الوزارة</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-amber-400 font-mono text-xs font-bold">
                      <Clock className="w-3.5 h-3.5" />
                      <span>18:45</span>
                    </div>
                  </div>

                  {/* Question Prompt */}
                  <div className="space-y-1.5">
                    <h4 className="text-sm sm:text-base font-bold text-white leading-relaxed">
                      ما هو ناتج تنفيذ أمر الطباعة التالي في لغة بايثون؟
                    </h4>
                    <div className="rounded-lg bg-[#090D13] p-2.5 font-mono text-xs text-left dir-ltr text-emerald-400 border border-slate-800">
                      text = &quot;Python&quot;
                      <br />
                      print(len(text) * 2)
                    </div>
                  </div>

                  {/* Interactive Options */}
                  <div className="space-y-2 pt-1">
                    {[
                      { index: 1, text: '10' },
                      { index: 2, text: '12 (الإجابة الصحيحة)' },
                      { index: 3, text: '6' },
                      { index: 4, text: 'Error' },
                    ].map(opt => {
                      const isSelected = selectedQuizOption === opt.index;
                      const isCorrect = opt.index === 2;
                      return (
                        <button
                          key={opt.index}
                          onClick={() => handleSelectQuizOption(opt.index)}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-all text-right cursor-pointer ${
                            isSelected
                              ? isCorrect
                                ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-500/20'
                                : 'bg-rose-950/60 border-rose-500 text-rose-300'
                              : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-xs font-mono">
                              {opt.index}
                            </span>
                            <span>{opt.text}</span>
                          </div>
                          {isSelected && isCorrect && (
                            <span className="text-xs text-emerald-400 font-bold">✓ إجابة نموذجية (+20 XP)</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 2. FOUR FEATURES BENTO GRID (Hyper-Modern Cards)          */}
        {/* ========================================================= */}
        <section id="features" className="relative z-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Feature 1: شروحات فيديو تفاعلية */}
            <div className="group rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft hover:shadow-card-hover hover:border-indigo-500/40 transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/25 mb-4 group-hover:scale-110 transition-transform">
                <Play className="w-5 h-5 fill-white ml-0.5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">شروحات فيديو تفاعلية</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                تغطية نواتج التعلم الوزارية بالصوت والصورة مع أمثلة برمجية واقعية.
              </p>
            </div>

            {/* Feature 2: ملخصات PDF وكتيب المفاهيم */}
            <div className="group rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft hover:shadow-card-hover hover:border-amber-500/40 transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-amber-500/25 mb-4 group-hover:scale-110 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">كتيب المفاهيم و PDF</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                مذكرات ملونة جاهزة للطباعة تلخص القواعد والخوارزميات في نقاط سريعة.
              </p>
            </div>

            {/* Feature 3: بنك أسئلة امتحان التابلت */}
            <div className="group rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft hover:shadow-card-hover hover:border-emerald-500/40 transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 mb-4 group-hover:scale-110 transition-transform">
                <CheckSquare className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">بنك أسئلة التابلت</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                نماذج امتحانات إلكترونية بمؤقت زمني وتصحيح فوري تحاكي نظام التابلت.
              </p>
            </div>

            {/* Feature 4: بيئة تشغيل بايثون حية */}
            <div className="group rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft hover:shadow-card-hover hover:border-cyan-500/40 transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-cyan-500/25 mb-4 group-hover:scale-110 transition-transform">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">محرر بايثون تفاعلي</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                اكتب الكود وجربه فورياً على التابلت أو الهاتف بدون الحاجة لتثبيت برامج.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 3. ABOUT SECTION ("عن المنصة")                             */}
        {/* ========================================================= */}
        <section id="about" className="pt-4 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black text-indigo-600 dark:text-cyan-400 bg-indigo-50 dark:bg-indigo-950/60 px-4 py-1.5 rounded-full border border-indigo-200/60 dark:border-indigo-800/60">
              لماذا CodeWay هي خيارك الأول؟
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              بوابتك الذكية للتفوق في الحاسب والبرمجة
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              صُممت المنصة وفق أحدث معايير وزارة التربية والتعليم المصرية لتمنحك فهمًا عمليًا وتفوقًا مضمونًا في امتحانات منتصف ونهاية العام.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900/80 rounded-2xl p-7 border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4 hover:shadow-card-hover transition-all">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-cyan-400 flex items-center justify-center font-bold">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">تغطية وزارية شاملة</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                شرح كل درس ونواتج تعلمه بالتفصيل، مع فيديوهات مبسطة وملخصات PDF جاهزة للمذاكرة والمراجعة النهائية.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900/80 rounded-2xl p-7 border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4 hover:shadow-card-hover transition-all">
              <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">تطبيق برمجي فوري</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                محرر كود تفاعلي داخل المتصفح للغتي Python و JavaScript، لتدريب الطالب على كتابة الكود بنفسه ومعرفة النتيجة فوراً.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900/80 rounded-2xl p-7 border border-slate-200/80 dark:border-slate-800 shadow-soft space-y-4 hover:shadow-card-hover transition-all">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">نظام التقييم التراكمي</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                امتحانات سريعة بعد كل درس، وامتحانات شاملة بعد كل وحدة تقيس مستواك وتعدك للحصول على الدرجة النهائية.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 4. PRICING SECTION ("الاشتراك")                         */}
        {/* ========================================================= */}
        <section id="pricing" className="pt-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black text-indigo-600 dark:text-cyan-400 bg-indigo-50 dark:bg-indigo-950/60 px-4 py-1.5 rounded-full border border-indigo-200/60 dark:border-indigo-800/60">
              خطط الاشتراك والدفع
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              خيارات اشتراك مرنة تناسب كل طالب
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              ادفع بالوحدة التي تحتاجها فقط، أو اشترك في باقة الترم الكامل للوصول لجميع الوحدات والمسار العملي مع توفير استثنائي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto pt-2">
            {/* Plan 1: Per Unit / Track */}
            <div className="bg-white dark:bg-slate-900/90 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft flex flex-col justify-between space-y-6 hover:border-indigo-500/40 transition-all">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-cyan-400 flex items-center justify-center font-bold">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-cyan-400">
                    مرونة كاملة بالوحدة
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">باقة الوحدة / المسار</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    ادفع فقط للوحدة أو لغة البرمجة التي ترغب في مذاكرتها الآن.
                  </p>
                </div>

                {/* Interactive Unit / Track Selector */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                    اختر الوحدة لمعاينة السعر والمحتوى:
                  </label>
                  <select
                    value={selectedLandingUnitId}
                    onChange={e => setSelectedLandingUnitId(e.target.value)}
                    className="w-full text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-slate-800 dark:text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <optgroup label="📘 الوحدات الدراسية النظرية (75 ج.م للوحدة)">
                      {INDIVIDUAL_ITEMS.filter(u => u.category === 'theoretical').map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name} — {u.price} ج.م
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="💻 مسارات البرمجة العملية (100 - 120 ج.م للغة)">
                      {INDIVIDUAL_ITEMS.filter(u => u.category === 'practical').map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name} — {u.price} ج.م
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {/* Dynamic Price Display */}
                <div className="pt-2 pb-1 border-y border-slate-200/60 dark:border-slate-800 space-y-1">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-black text-slate-900 dark:text-white">
                        {selectedLandingItem.price}
                      </span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        جنيه مصري / {selectedLandingItem.category === 'practical' ? 'للمسار العملي' : 'للوحدة الدراسية'}
                      </span>
                    </div>
                    {selectedLandingItem.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-cyan-400">
                        {selectedLandingItem.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-indigo-600 dark:text-cyan-400 font-bold">
                    الوحدة المحددة: {selectedLandingItem.shortName}
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>فتح كامل لجميع دروس وشروحات {selectedLandingItem.shortName}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>
                      {selectedLandingItem.category === 'practical'
                        ? 'محرر أكواد تفاعلي متكامل داخل المتصفح وتطبيقات حية'
                        : 'مذكرة ملخص PDF ملونة وشاملة للطباعة والمذاكرة'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>كويز تفاعلي بعد كل درس + امتحان شامل لنهاية الوحدة</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>صلاحية دائمة للوحدة المفتوحة طوال العام الدراسي</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleSubscribeClick('unit')}
                className="w-full py-3.5 px-4 rounded-xl bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-700 text-indigo-600 dark:text-cyan-400 font-bold text-sm border border-indigo-200 dark:border-slate-700 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>اشترك في {selectedLandingItem.shortName.split(':')[0]} ({selectedLandingItem.price} ج.م)</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </button>
            </div>

            {/* Plan 2: Full Term VIP (FEATURED GLOW) */}
            <div className="relative bg-white dark:bg-slate-900/90 rounded-2xl border-2 border-indigo-600 dark:border-cyan-500 p-6 sm:p-8 shadow-xl shadow-indigo-500/10 flex flex-col justify-between space-y-6">
              <div className="absolute -top-3.5 right-6 px-4 py-1 rounded-full text-xs font-black bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-md flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{FULL_TERM_PLAN.badge}</span>
              </div>

              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
                    <Crown className="w-5 h-5" />
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-black bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-cyan-400">
                    شامل كل شيء
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">باقة الترم بالكامل - VIP</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    وصول غير محدود لجميع الوحدات والمسار العملي والمراجعات النهائية.
                  </p>
                </div>

                <div className="pt-2 pb-1 border-y border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-indigo-600 dark:text-cyan-400">
                      {FULL_TERM_PLAN.price}
                    </span>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">جنيه مصري / للترم كاملاً</span>
                    <span className="text-xs text-slate-400 line-through mr-auto">{FULL_TERM_PLAN.originalPrice} ج.م</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      فتح جميع وحدات المنهج الأربعة (المنهج كاملاً)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="font-bold text-slate-900 dark:text-white">
                      الوصول الكامل لمسار البرمجة (Python + JS)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>بنك امتحانات التابلت ونماذج الوزارة الاسترشادية</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>مراجعات ليلة الامتحان التراكمية وكبسولة المفاهيم</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleSubscribeClick('term')}
                className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-600 text-white font-black text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all cursor-pointer flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Crown className="w-4 h-4" />
                <span>اشترك في الترم بالكامل الآن ({FULL_TERM_PLAN.price} ج.م)</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </button>
            </div>
          </div>

          {/* Full Pricing Link */}
          <div className="text-center pt-2">
            <button
              onClick={() => onNavigate('/pricing')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              <span>عرض جدول مقارنة الميزات الكامل وطرق الدفع والأسئلة الشائعة</span>
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
            </button>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 5. FINAL HIGH-TECH CTA BANNER                             */}
        {/* ========================================================= */}
        <section className="pt-4">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-800/40 text-white p-8 sm:p-12 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-right">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-2.5 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-cyan-300 text-xs font-bold border border-indigo-400/30">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>انضم لأكثر من 15,000 طالب متفوق</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                ابدأ رحلتك في البرمجة والتفوق الدراسي اليوم
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                انضم لزملائك في الصفين الأول والثاني الثانوي وابدأ دراسة أول درس الآن واختبر مستواك فورياً.
              </p>
            </div>

            <button
              onClick={handleStartLearning}
              className="relative z-10 px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 transform hover:-translate-y-0.5 active:translate-y-0 transition-all shrink-0 cursor-pointer flex items-center gap-2"
            >
              <span>ابدأ الآن مجاناً</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </button>
          </div>
        </section>
      </div>

      {/* Intro Video Modal */}
      <Modal
        isOpen={showVideoModal}
        onClose={() => setShowVideoModal(false)}
        title="فيديو تعريفي عن منصة CodeWay"
        subtitle="شاهد جولة سريعة داخل المنهج والمسار العملي"
        maxWidth="xl"
      >
        <div className="space-y-4">
          <div className="aspect-video w-full rounded-2xl bg-slate-950 overflow-hidden relative shadow-lg">
            <video
              src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
              controls
              autoPlay
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              تعلّم البرمجة وافهم منهجك بخطوات بسيطة مع نخبة من معلمي الحاسب الآلي.
            </p>
            <Button variant="primary" size="sm" onClick={() => { setShowVideoModal(false); handleStartLearning(); }}>
              ابدأ التعلم الآن
            </Button>
          </div>
        </div>
      </Modal>

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        initialPlan={selectedPlanForCheckout}
        initialUnitId={selectedLandingUnitId}
        onNavigate={onNavigate}
      />
    </div>
  );
};
