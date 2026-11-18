import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { CheckoutModal } from '../components/pricing/CheckoutModal';
import {
  INDIVIDUAL_ITEMS,
  FULL_TERM_PLAN,
  getItemById,
  PricingItem
} from '../data/pricingPlans';
import {
  Play,
  FileText,
  CheckSquare,
  Code2,
  ArrowLeft,
  Trophy,
  BookOpen,
  Layout,
  ListTodo,
  FolderCode,
  User,
  Sparkles,
  Crown,
  Layers,
  Check,
  CreditCard,
  Smartphone,
  Send,
  Ticket
} from 'lucide-react';

export interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { isAuthenticated } = useAuth();

  const [showVideoModal, setShowVideoModal] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<'unit' | 'term'>('term');
  const [selectedLandingUnitId, setSelectedLandingUnitId] = useState<string>('unit-1');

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

  return (
    <div className="relative overflow-hidden bg-[#F8FAFE] dark:bg-slate-950 min-h-screen text-right font-cairo transition-colors duration-200">
      {/* 1. Organic Wavy Background Layers */}
      <div className="absolute top-0 inset-x-0 h-[680px] pointer-events-none overflow-hidden z-0 dark:opacity-20">
        {/* Soft gradient ambient glow */}
        <div className="absolute -top-40 right-1/4 w-[600px] h-[600px] bg-gradient-to-br from-[#D9E8FF]/60 via-[#EAF2FF]/40 to-transparent rounded-full blur-3xl opacity-70" />
        <div className="absolute -top-20 left-10 w-[500px] h-[500px] bg-gradient-to-bl from-[#E2ECFF]/70 via-[#F0F5FF]/30 to-transparent rounded-full blur-3xl opacity-60" />

        {/* Smooth SVG Waves matching the design */}
        <svg
          className="absolute top-0 right-0 w-full h-full text-[#E8F1FD]/50 preserve-3d"
          viewBox="0 0 1440 680"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M-100 0H1540V460C1380 490 1250 430 1100 480C950 530 820 620 680 610C540 600 420 500 280 520C140 540 30 630 -100 640V0Z"
            fill="url(#wave-gradient-1)"
          />
          <path
            d="M-100 0H1540V380C1320 420 1180 340 1020 390C860 440 760 540 600 520C440 500 360 410 200 440C80 460 -20 540 -100 550V0Z"
            fill="url(#wave-gradient-2)"
          />
          <defs>
            <linearGradient id="wave-gradient-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E4EFFF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F5F9FF" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="wave-gradient-2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DCEBFF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-12 sm:space-y-16">
        {/* ========================================================= */}
        {/* HERO SECTION                                              */}
        {/* ========================================================= */}
        <section id="hero" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-4 sm:pt-8">
          {/* Right Column: Headlines & Call to Action (RTL) */}
          <div className="lg:col-span-6 space-y-5">
            {/* Ministry / Target Audience Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF4FF] dark:bg-slate-800 border border-[#DCE6FC] dark:border-slate-700 text-[#1C276A] dark:text-sky-300 text-xs font-bold w-fit shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#12B76A] animate-pulse" />
              <span>منهج الحاسب وتكنولوجيا المعلومات • المرحلة الثانوية</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-1.5">
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-black text-[#1C276A] dark:text-white tracking-tight leading-[1.25]">
                افهم المنهج، اتقن البرمجة،
              </h1>
              <div className="text-2xl sm:text-3xl lg:text-[38px] font-black text-[#2563EB] dark:text-sky-400 tracking-tight leading-[1.3]">
                وتفوّق في امتحان التابلت الوزاري.
              </div>
            </div>

            {/* Supporting Text */}
            <p className="text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed max-w-xl font-normal">
              منصة تعليمية متكاملة لطلاب الصفين الأول والثاني الثانوي — تجمع بين شروحات نواتج التعلم الوزارية، ملخصات كتيب المفاهيم، التدريب العملي لكتابة الكود، ونماذج امتحانات تفاعلية تحاكي الاختبار الإلكتروني.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              {/* Primary Blue Button with Arrow */}
              <button
                onClick={handleStartLearning}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#2563EB]/25 hover:shadow-xl hover:shadow-[#2563EB]/35 transition-all duration-200 cursor-pointer"
              >
                <span>ابدأ التعلم الآن مجاناً</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </button>

              {/* Secondary White Pill Button with Play Icon */}
              <button
                onClick={() => setShowVideoModal(true)}
                className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#1C276A] dark:text-slate-200 hover:text-[#2563EB] dark:hover:text-sky-400 font-bold text-sm sm:text-base border border-[#DCE6FC] dark:border-slate-800 shadow-soft transition-all duration-200 cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-[#EEF4FF] dark:bg-slate-800 text-[#2563EB] dark:text-sky-400 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-[#2563EB] dark:fill-sky-400 ml-0.5" />
                </div>
                <span>شاهد جولة داخل المنصة</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#475569] dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#12B76A] flex items-center justify-center text-[10px] font-black">✓</span>
                <span>مطابق لمواصفات وزارة التربية والتعليم</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center text-[10px] font-black">✓</span>
                <span>ملخصات وكتيب المفاهيم (PDF)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-sky-100 dark:bg-sky-950/60 text-sky-600 flex items-center justify-center text-[10px] font-black">✓</span>
                <span>محاكي امتحان التابلت المدرسي</span>
              </div>
            </div>
          </div>

          {/* Left Column: Authentic Curriculum Preview (Grounded, High Authority, No 3D Toy Tropes) */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            {/* Main Grounded Dashboard Card */}
            <div className="w-full max-w-[560px] bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 shadow-xl shadow-slate-200/50 dark:shadow-black/40 border border-[#DCE6FC] dark:border-slate-800 transition-all duration-300">
              {/* Header Bar: Ministry Badge & Grade Status */}
              <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-[#EEF3FC] dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#EEF4FF] dark:bg-slate-800 text-[#2563EB] dark:text-sky-400 flex items-center justify-center font-bold text-sm">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-black text-[#1C276A] dark:text-white">
                      المنهج الوزاري التفاعلي
                    </h3>
                    <p className="text-[10px] text-[#64748B] dark:text-slate-400 font-medium">
                      الصف الثاني الثانوي • الفصل الدراسي الأول
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#12B76A] dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60 text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#12B76A] animate-pulse" />
                  <span>معتمد وزارياً</span>
                </div>
              </div>

              {/* Unit Card Preview (Realistic Thanawya Unit) */}
              <div className="rounded-xl border border-[#DCE6FC] dark:border-slate-800 bg-[#F8FAFD] dark:bg-slate-950 p-4 space-y-3.5">
                {/* Unit Header */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-bold">
                        الوحدة 2
                      </span>
                      <h4 className="text-xs sm:text-sm font-black text-[#1C276A] dark:text-white">
                        التفكير الحوسبي والخوارزميات (Python)
                      </h4>
                    </div>
                    <p className="text-[10px] text-[#64748B] dark:text-slate-400">
                      4 دروس • اختبار تراكمي شامل
                    </p>
                  </div>

                  {/* Progress Ring / Percentage */}
                  <div className="text-left">
                    <span className="text-xs font-black text-[#12B76A] font-mono">75%</span>
                    <span className="block text-[9px] text-[#64748B] dark:text-slate-400 font-medium">3 من 4 دروس</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#E2E8F0] dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#12B76A] h-full w-[75%] rounded-full transition-all duration-500" />
                </div>

                {/* Lessons List mimicking the authentic Accordion */}
                <div className="space-y-2 pt-1">
                  {/* Lesson 1: Completed */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-[#12B76A] flex items-center justify-center text-[10px] font-bold">
                        ✓
                      </span>
                      <span className="font-bold text-[#1C276A] dark:text-slate-200">
                        1. مبادئ التفكير الحوسبي وتفكيك المشكلات
                      </span>
                    </div>
                    <span className="text-[10px] text-[#12B76A] font-semibold">مكتمل</span>
                  </div>

                  {/* Lesson 2: Active (Current) */}
                  <div className="p-2.5 rounded-lg bg-[#EEF4FF] dark:bg-slate-800/90 border-2 border-[#2563EB]/40 dark:border-sky-500/40 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-[10px] font-bold">
                          2
                        </span>
                        <span className="font-bold text-xs text-[#1C276A] dark:text-white">
                          خرائط التدفق (Flowcharts) والرموز القياسية
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] dark:text-sky-300 text-[10px] font-bold">
                        الدرس الحالي
                      </span>
                    </div>

                    {/* Lesson Actions (Showcase Preview - Non-clickable) */}
                    <div className="flex items-center gap-2 pt-1 select-none pointer-events-none">
                      <div
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#2563EB] text-white text-[11px] font-bold shadow-xs cursor-default"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        <span>فيديو الشرح</span>
                      </div>

                      <div
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#DCE6FC] dark:border-slate-700 text-[#1C276A] dark:text-slate-200 text-[11px] font-bold shadow-2xs cursor-default"
                      >
                        <FileText className="w-3 h-3 text-[#2563EB] dark:text-sky-400" />
                        <span>ملف PDF</span>
                      </div>

                      <div
                        className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#DCE6FC] dark:border-slate-700 text-[#1C276A] dark:text-slate-200 text-[11px] font-bold shadow-2xs cursor-default"
                      >
                        <CheckSquare className="w-3 h-3 text-[#2563EB] dark:text-sky-400" />
                        <span>اختبار درس</span>
                      </div>
                    </div>
                  </div>

                  {/* Lesson 3: Upcoming */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/70 dark:bg-slate-900/60 border border-[#E2E8F0]/70 dark:border-slate-800 text-xs opacity-75">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center text-[10px] font-bold">
                        3
                      </span>
                      <span className="font-medium text-[#64748B] dark:text-slate-400">
                        بناء الخوارزميات والكود الزائف (Pseudocode)
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">قريباً</span>
                  </div>
                </div>
              </div>

              {/* Bottom Quick Feature Strip */}
              <div className="mt-3.5 pt-3 border-t border-[#EEF3FC] dark:border-slate-800 flex items-center justify-between text-[11px] text-[#475569] dark:text-slate-400 font-medium">
                <div className="flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-[#2563EB] dark:text-sky-400" />
                  <span>بيئة كود عملية للتابلت</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>تدريب على أسئلة الوزارة</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 2. FOUR FEATURES HORIZONTAL BAR (Exact Screenshot Style)   */}
        {/* ========================================================= */}
        <section id="features" className="relative z-20">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#DCE6FC] dark:border-slate-800 shadow-soft-lg p-4 sm:p-6 lg:p-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#EEF3FC] dark:divide-slate-800">
              {/* Feature 1 (Rightmost): شرح بالفيديو */}
              <div id="video-feature" className="flex items-center gap-3.5 p-3 sm:px-4 lg:px-6">
                <div className="w-12 h-12 rounded-xl bg-[#EEF4FF] dark:bg-slate-800 text-[#315BEF] dark:text-[#38BDF8] flex items-center justify-center shrink-0 border border-[#DCE6FC]/60 dark:border-slate-700">
                  <Play className="w-6 h-6 fill-[#315BEF] dark:fill-[#38BDF8]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1C276A] dark:text-white">شرح بالفيديو</h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">دروس منظمة وواضحة</p>
                </div>
              </div>

              {/* Feature 2: ملخصات PDF */}
              <div id="pdf-feature" className="flex items-center gap-3.5 p-3 sm:px-4 lg:px-6">
                <div className="w-12 h-12 rounded-xl bg-[#EEF4FF] dark:bg-slate-800 text-[#315BEF] dark:text-[#38BDF8] flex items-center justify-center shrink-0 border border-[#DCE6FC]/60 dark:border-slate-700">
                  <FileText className="w-6 h-6 text-[#315BEF] dark:text-[#38BDF8]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1C276A] dark:text-white">ملخصات PDF</h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">راجع أهم النقاط في أي وقت</p>
                </div>
              </div>

              {/* Feature 3: اختبارات متنوعة */}
              <div id="exams-preview" className="flex items-center gap-3.5 p-3 sm:px-4 lg:px-6">
                <div className="w-12 h-12 rounded-xl bg-[#EEF4FF] dark:bg-slate-800 text-[#315BEF] dark:text-[#38BDF8] flex items-center justify-center shrink-0 border border-[#DCE6FC]/60 dark:border-slate-700">
                  <CheckSquare className="w-6 h-6 text-[#315BEF] dark:text-[#38BDF8]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1C276A] dark:text-white">اختبارات متنوعة</h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">اختبر نفسك وتأكد من فهمك</p>
                </div>
              </div>

              {/* Feature 4 (Leftmost): تعلم البرمجة عملياً */}
              <div id="practical-preview" className="flex items-center gap-3.5 p-3 sm:px-4 lg:px-6">
                <div className="w-12 h-12 rounded-xl bg-[#EEF4FF] dark:bg-slate-800 text-[#315BEF] dark:text-[#38BDF8] flex items-center justify-center shrink-0 border border-[#DCE6FC]/60 dark:border-slate-700">
                  <Code2 className="w-6 h-6 text-[#315BEF] dark:text-[#38BDF8]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1C276A] dark:text-white">تعلم البرمجة عملياً</h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">من خلال أمثلة وتطبيقات عملية</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 3. ABOUT SECTION ("عن المنصة")                             */}
        {/* ========================================================= */}
        <section id="about" className="pt-6 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black text-[#315BEF] dark:text-sky-400 bg-[#EEF4FF] dark:bg-slate-800 px-3.5 py-1 rounded-full border border-[#DCE6FC] dark:border-slate-700">
              عن منصة CodeWay
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1C276A] dark:text-white">
              بوابتك الذكية للتفوق في الحاسب الآلي والبرمجة
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
              صُممت المنصة خصيصاً لتلائم طلاب الصفين الأول والثاني الثانوي في جمهورية مصر العربية، لتقديم تجربة تعليمية رائدة تجمع بين فهم نواتج التعلم الوزارية والتطبيق العملي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-[#DCE6FC] dark:border-slate-800 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-lg bg-[#EEF4FF] dark:bg-slate-800 text-[#315BEF] dark:text-sky-400 flex items-center justify-center font-bold">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1C276A] dark:text-white">منهج وزاري معتمد</h3>
              <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                تغطية شاملة للوحدات والدروس وفق أحدث معايير وزارة التربية والتعليم، مع ملخصات PDF قابلة للتحميل.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-[#DCE6FC] dark:border-slate-800 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-lg bg-[#F5F3FF] dark:bg-purple-950/40 text-[#8B5CF6] dark:text-purple-400 flex items-center justify-center font-bold">
                <Code2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1C276A] dark:text-white">تطبيق برمجي حي</h3>
              <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                محرر كود تفاعلي للغتي Python و JavaScript يمكّن الطالب من كتابة الكود وتنفيذه فورياً داخل المتصفح.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-[#DCE6FC] dark:border-slate-800 shadow-soft space-y-3">
              <div className="w-12 h-12 rounded-lg bg-[#ECFDF5] dark:bg-emerald-950/40 text-[#22A06B] dark:text-emerald-400 flex items-center justify-center font-bold">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1C276A] dark:text-white">نظام امتحانات تراكمي</h3>
              <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                اختبارات فهم سريعة بعد كل درس، وامتحانات تراكمية لنهاية الوحدات لتدريب الطالب على نمط الامتحانات النهائية.
              </p>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 4. PRICING SECTION ("الاشتراك")                         */}
        {/* ========================================================= */}
        <section id="pricing" className="pt-8 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black text-[#2563EB] dark:text-sky-400 bg-[#EEF4FF] dark:bg-slate-800 px-3.5 py-1 rounded-full border border-[#DCE6FC] dark:border-slate-700">
              باقات الاشتراك
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#1C276A] dark:text-white">
              خيارات اشتراك مرنة تناسب كل طالب
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
              ادفع بالوحدة التي تحتاجها فقط، أو اشترك في باقة الترم الكامل للوصول لجميع الوحدات والمسار العملي مع توفير استثنائي.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto pt-2">
            {/* Plan 1: Per Unit / Track */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#DCE6FC] dark:border-slate-800 p-6 sm:p-7 shadow-soft flex flex-col justify-between space-y-5 hover:border-[#2563EB]/40 transition-colors">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-[#EEF4FF] dark:bg-blue-950/40 text-[#2563EB] dark:text-sky-400 flex items-center justify-center font-bold">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#EEF4FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-sky-400">
                    مرونة بالوحدة واللغة
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-black text-[#1C276A] dark:text-white">باقة الوحدة / المسار</h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                    ادفع فقط للوحدة أو لغة البرمجة التي ترغب في مذاكرتها الآن.
                  </p>
                </div>

                {/* Interactive Unit / Track Selector */}
                <div className="space-y-1.5 pt-1">
                  <label className="block text-xs font-bold text-[#1C276A] dark:text-slate-200">
                    اختر الوحدة أو لغة البرمجة لمعاينة السعر:
                  </label>
                  <div className="relative">
                    <select
                      value={selectedLandingUnitId}
                      onChange={e => setSelectedLandingUnitId(e.target.value)}
                      className="w-full text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-[#DCE6FC] dark:border-slate-700 rounded-lg p-2.5 text-[#1C276A] dark:text-white focus:outline-none focus:border-[#2563EB] cursor-pointer"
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
                </div>

                {/* Dynamic Price Display */}
                <div className="pt-2 pb-1 border-y border-[#DCE6FC]/60 dark:border-slate-800 space-y-1">
                  <div className="flex items-baseline justify-between">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl font-black text-[#1C276A] dark:text-white transition-all">
                        {selectedLandingItem.price}
                      </span>
                      <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                        جنيه مصري / {selectedLandingItem.category === 'practical' ? 'للمسار العملي' : 'للوحدة الدراسية'}
                      </span>
                    </div>
                    {selectedLandingItem.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF4FF] dark:bg-blue-950 text-[#2563EB] dark:text-sky-400">
                        {selectedLandingItem.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#2563EB] dark:text-sky-400 font-bold">
                    الوحدة المحددة: {selectedLandingItem.shortName}
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-300">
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
                    <span>
                      {selectedLandingItem.category === 'practical'
                        ? 'تمارين برمجية فورية التصحيح مع تتبع الأخطاء'
                        : 'كويز تفاعلي بعد كل درس + امتحان شامل لنهاية الوحدة'}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>صلاحية دائمة للوحدة المفتوحة طوال العام الدراسي</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleSubscribeClick('unit')}
                className="w-full py-3 px-4 rounded-lg bg-white dark:bg-slate-800 hover:bg-[#EEF4FF] dark:hover:bg-slate-700 text-[#2563EB] dark:text-sky-400 font-bold text-xs sm:text-sm border border-[#2563EB]/30 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>اشترك في {selectedLandingItem.shortName.split(':')[0]} ({selectedLandingItem.price} ج.م)</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </button>
            </div>

            {/* Plan 2: Full Term VIP */}
            <div className="relative bg-white dark:bg-slate-900 rounded-xl border-2 border-[#2563EB] p-6 sm:p-7 shadow-xl shadow-[#2563EB]/10 flex flex-col justify-between space-y-5">
              <div className="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full text-xs font-black bg-[#2563EB] text-white shadow-sm flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{FULL_TERM_PLAN.badge}</span>
              </div>

              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-lg bg-[#2563EB] text-white flex items-center justify-center font-bold">
                    <Crown className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-[#EEF4FF] dark:bg-blue-950 text-[#2563EB] dark:text-sky-400">
                    شامل كل شيء
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-black text-[#1C276A] dark:text-white">باقة الترم بالكامل - VIP</h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                    وصول غير محدود لجميع الوحدات والمسار العملي والمراجعات النهائية.
                  </p>
                </div>

                <div className="pt-2 pb-1 border-y border-[#DCE6FC]/60 dark:border-slate-800">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-[#2563EB] dark:text-sky-400">
                      {FULL_TERM_PLAN.price}
                    </span>
                    <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">جنيه مصري / للترم كاملاً</span>
                    <span className="text-xs text-slate-400 line-through mr-auto">{FULL_TERM_PLAN.originalPrice} ج.م</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="font-bold text-[#1C276A] dark:text-white">
                      فتح جميع وحدات المنهج الأربعة (المنهج كاملاً)
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="font-bold text-[#1C276A] dark:text-white">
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
                className="w-full py-3.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs sm:text-sm shadow-md shadow-[#2563EB]/25 transition-all cursor-pointer flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Crown className="w-4 h-4" />
                <span>اشترك في الترم بالكامل ({FULL_TERM_PLAN.price} ج.م)</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </button>
            </div>
          </div>

          {/* Link to Full Pricing & Comparison Page */}
          <div className="text-center pt-2">
            <button
              onClick={() => onNavigate('/pricing')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#2563EB] dark:text-sky-400 hover:underline cursor-pointer"
            >
              <span>عرض جدول مقارنة الميزات الكامل وطرق الدفع والأسئلة الشائعة</span>
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
            </button>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 5. FINAL CTA BANNER                                       */}
        {/* ========================================================= */}
        <section className="pt-4">
          <div className="rounded-xl bg-gradient-to-r from-[#315BEF] to-[#5869DF] text-white p-8 sm:p-12 shadow-xl shadow-[#315BEF]/20 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-right">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                ابدأ رحلتك في البرمجة والتفوق الدراسي اليوم
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                انضم لزملائك في الصفين الأول والثاني الثانوي وابدأ دراسة أول درس الآن وبكل ثقة.
              </p>
            </div>

            <button
              onClick={handleStartLearning}
              className="px-8 py-4 rounded-xl bg-white hover:bg-slate-50 text-[#315BEF] font-black text-sm sm:text-base shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0 transition-all shrink-0 cursor-pointer flex items-center gap-2"
            >
              <span>ابدأ التعلم الآن</span>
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
            <p className="text-xs text-[#64748B]">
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
