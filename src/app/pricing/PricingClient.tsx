'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  X,
  ChevronDown,
  Layers,
  Sparkles,
  CreditCard,
  ArrowLeft,
  GraduationCap,
  Crown,
  Calendar,
  Code2,
  Terminal,
  BookOpen,
  Lock,
} from 'lucide-react';
import { MarketingNavbar } from '@/features/marketing/components/MarketingNavbar';
import { MarketingFooter } from '@/features/marketing/components/MarketingFooter';
import { usePricing } from '@/features/billing/model/PricingContext';
import { DEFAULT_ACCESS_CONTROL_POLICY } from '@/lib/accessControl';

const CheckoutModal = dynamic(
  () => import('@/features/billing/components/CheckoutModal').then(m => m.CheckoutModal),
  { ssr: false }
);
import {
  PROGRAMMING_PRICING,
  PROGRAMMING_PRICING_ITEMS,
  type PricingItem,
} from '@/features/billing/data/pricingPlans';
import { mockGrades } from '@/features/curriculum/grades';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { useAuth } from '@/features/auth';

const COMPARISON_ROWS = [
  { feature: 'محاور ونواتج التعلم المعتمدة لكل درس ووحدة', unit: true, term: true },
  { feature: 'تقييمات فورية بعد كل درس مع تفسير الإجابات', unit: true, term: true },
  { feature: 'متابعة نسبة الإنجاز والدرجات لكل وحدة دراسية', unit: true, term: true },
  { feature: 'امتحانات إلكترونية محاكية لشاشة التابلت المدرسي', unit: true, term: true },
  { feature: 'نماذج امتحانات الشهر ونصف ونهاية العام التراكمية', unit: false, term: true },
  { feature: 'تقارير الإنجاز الشاملة ومتابعة التقدم الدراسي', unit: false, term: true },
];

const FAQS = [
  {
    q: 'هل اشتراك المنهج الثانوي منفصل عن اشتراك تعليم لغات البرمجة؟',
    a: 'نعم، تم فصل اشتراكات منهج الثانوي (تكنولوجيا المعلومات والاتصالات الوزارية) تماماً عن مسارات تعليم لغات البرمجة (Python, JavaScript, HTML, Scratch). يمكن للطالب الاشتراك في المنهج الدراسي فقط، أو في لغات البرمجة فقط، أو الجمع بينهما بحرية تامة.',
  },
  {
    q: 'ما الفرق بين نظام الصف الأول والصف الثاني الثانوي؟',
    a: 'الصف الأول الثانوي مقسم إلى فصلين دراسيين (الترم الأول والترم الثاني) ولكل ترم وحداته وامتحاناته المستقلة، بينما الصف الثاني الثانوي يدرس مقرراً متكاملاً على مدار العام (على بعضه بالوحدات المباشرة فقط).',
  },
  {
    q: 'كيف يتم تفعيل حسابي بعد الدفع عبر فودافون كاش أو إنستاباي؟',
    a: 'بمجرد تحويل المبلغ إلى رقم المحفظة أو معرف إنستاباي وإرسال الإيصال عبر واتساب، يقوم المشرف بمراجعة التحويل وتفعيل الباقة على حسابك في أقرب وقت.',
  },
  {
    q: 'ما هو نظام الدفع بالوحدة؟ وهل تظل الوحدة مفتوحة معي؟',
    a: 'نظام الدفع بالوحدة يتيح لك فتح وحدة دراسية واحدة أو مسار برمجي محدد، وتظل مفتوحة بحسابك طوال العام مع كامل دروسها واختباراتها وتدريباتها.',
  },
  {
    q: 'هل المحاضرة التجريبية الأولى مجانية حقاً؟',
    a: 'نعم، الدرس الأول في المنهج متاح مجاناً 100% لجميع الطلاب لمعاينة الشرح وطريقة التدريب العملي قبل اتخاذ قرار الاشتراك.',
  },
];

export function PricingClient() {
  const router = useRouter();
  const { user, isAuthenticated, isReady } = useAuth();
  const {
    gradePricingFor,
    isTerm2Locked,
    accessPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
  } = usePricing();

  // Top Category Tab: Secondary Curriculum vs Programming Languages
  const [activeCategory, setActiveCategory] = useState<'secondary' | 'programming'>('secondary');

  // Secondary Curriculum Settings
  const [selectedGradeId, setSelectedGradeId] = useState<string>(user?.gradeId || 'grade-1');
  const [billingCycle, setBillingCycle] = useState<'term' | 'unit'>('term');
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const first = gradePricingFor(user?.gradeId || 'grade-1').individualItems[0];
    return first ? [first.id] : [];
  });
  const [itemsOpen, setItemsOpen] = useState(false);

  // Modal checkout state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState<{
    initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
    initialUnitIds?: string[];
    gradeId?: string;
    customTitle?: string;
    customPrice?: number;
  }>({});

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Sync with user's registered grade if logged in
  useEffect(() => {
    if (user?.gradeId) {
      setSelectedGradeId(user.gradeId);
    }
  }, [user?.gradeId]);

  // Reset unit selection when secondary grade changes
  useEffect(() => {
    const first = gradePricingFor(selectedGradeId).individualItems[0];
    setSelectedIds(first ? [first.id] : []);
    setItemsOpen(false);
  }, [selectedGradeId, gradePricingFor]);

  const gradePricing = gradePricingFor(selectedGradeId);
  const activeGradeObj = mockGrades.find(g => g.id === selectedGradeId) || mockGrades[0];
  const isGrade1 = selectedGradeId === 'grade-1';

  const ownedUnits = new Set(user?.subscribedUnitIds || []);
  const ownsFullYear = user?.subscriptionType === 'term';
  const ownsTerm1 =
    ownsFullYear || (ownedUnits.has('g1-unit-1') && ownedUnits.has('g1-unit-2'));
  const ownsTerm2 =
    ownsFullYear || (ownedUnits.has('g1-unit-3') && ownedUnits.has('g1-unit-4'));

  const toggleItem = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? (prev.length > 1 ? prev.filter(x => x !== id) : prev) : [...prev, id]));
  };

  const effectiveIds = useMemo(() => {
    const unlockedItems = gradePricing.individualItems.filter(
      i => accessPolicy.units?.[i.id]?.mode !== 'locked'
    );
    const selectableSelectedIds = selectedIds.filter(
      id => accessPolicy.units?.[id]?.mode !== 'locked'
    );
    return selectableSelectedIds.length
      ? selectableSelectedIds
      : unlockedItems[0]
      ? [unlockedItems[0].id]
      : [];
  }, [gradePricing.individualItems, accessPolicy.units, selectedIds]);
  const pickedItems = gradePricing.individualItems.filter(i => effectiveIds.includes(i.id));
  const selectedTotal = pickedItems.reduce((sum, i) => sum + i.price, 0);
  const countLabel =
    pickedItems.length === 1
      ? 'وحدة واحدة'
      : pickedItems.length === 2
      ? 'وحدتين'
      : `${pickedItems.length} وحدات`;

  const handleOpenCheckout = (config: {
    initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
    initialUnitIds?: string[];
    gradeId?: string;
    customTitle?: string;
    customPrice?: number;
  }) => {
    // Wait for session hydration before deciding whether to open checkout or redirect to signup
    if (!isReady) return;
    if (!isAuthenticated) {
      router.push(`/signup?next=/pricing`);
      return;
    }
    setModalConfig(config);
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col selection:bg-[var(--primary)] selection:text-white relative">
      <MarketingNavbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Page Header */}
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>خطط دراسية وبرمجية مفصولة ومرنة</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold font-heading text-[var(--ink)] leading-[1.3] mb-4">
              <span className="block">باقات واشتراكات منصة CodyTeens</span>
              <span className="block mt-1.5 text-[var(--primary)]">اختر ما يناسب مسارك وتطلعاتك</span>
            </h1>
            <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
              فصل كامل بين مقررات المناهج الثانوية (أولى وتانية ثانوي) وبين مسارات تعليم لغات البرمجة العملية — اشترك في المنهج الدراسي فقط، أو في لغات البرمجة فقط، أو كلاهما!
            </p>

            {/* 1. Main Category Tabs: Secondary Curriculum vs Programming Languages */}
            <div className="mt-8 flex items-center justify-center">
              <div className="p-1.5 rounded-2xl bg-[var(--surface)] border-2 border-[var(--primary)]/30 shadow-md flex flex-col sm:flex-row gap-1.5 sm:gap-2 max-w-full w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setActiveCategory('secondary')}
                  className={`px-4 sm:px-6 py-3 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeCategory === 'secondary'
                      ? 'bg-[var(--primary)] text-white dark:text-slate-950 shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>اشتراكات المنهج الثانوي (أولى وتانية ثانوي)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCategory('programming')}
                  className={`px-4 sm:px-6 py-3 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeCategory === 'programming'
                      ? 'bg-brand-purple text-white shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                  }`}
                >
                  <Code2 className="w-4 h-4 shrink-0" />
                  <span>اشتراكات تعليم لغات البرمجة (مستقلة)</span>
                </button>
              </div>
            </div>
          </div>

          {/* ========================================================= */}
          {/* CATEGORY 1: SECONDARY CURRICULUM SUBSCRIPTIONS            */}
          {/* ========================================================= */}
          {activeCategory === 'secondary' && (
            <div className="space-y-12 animate-fade-in">
              <h2 className="sr-only">باقات المنهج الثانوي</h2>
              {/* Secondary Grade Switcher */}
              <div className="text-center space-y-4">
                <span className="text-xs font-bold text-[var(--ink-muted)] block">اختر المرحلة الثانوية:</span>
                <div className="flex flex-wrap justify-center sm:inline-flex p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs gap-1.5 sm:gap-2 max-w-full">
                  {mockGrades.map(grade => {
                    const isSelected = selectedGradeId === grade.id;
                    const isG1 = grade.id === 'grade-1';

                    return (
                      <button
                        key={grade.id}
                        type="button"
                        onClick={() => setSelectedGradeId(grade.id)}
                        className={`px-3.5 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-[var(--primary)] text-white dark:text-slate-950 shadow-xs'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                        }`}
                      >
                        <GraduationCap className="w-4 h-4" />
                        <span>{grade.name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-normal ${isSelected ? 'bg-white/20 text-white dark:bg-slate-950/15 dark:text-slate-950' : 'bg-slate-100 text-slate-600'}`}>
                          {isG1 ? 'ترمين' : 'بالوحدات'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Structure Explanation Banner */}
                <div className="max-w-2xl mx-auto">
                  {isGrade1 ? (
                    <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-900 dark:text-blue-200 text-xs font-bold flex items-center justify-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>
                        الصف الأول الثانوي مقسم إلى فصلين دراسيين مع اختبار تراكمي بعد كل وحدة
                        {isTerm2Locked ? ' — الترم الثاني مقفول بالكامل حالياً أثناء الترم الأول.' : '.'}
                      </span>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 text-purple-900 dark:text-purple-200 text-xs font-bold flex items-center justify-center gap-2">
                      <Layers className="w-4 h-4 text-purple-600 shrink-0" />
                      <span>الصف الثاني الثانوي مقرر العام الدراسي كاملاً على بعضه (مقسم بالوحدات المباشرة فقط من الوحدة 1 إلى 4).</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Plans Grid for Grade 1 (Term 1 / Term 2 / Full Year / Per Unit) */}
              {isGrade1 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-stretch">
                  {/* Term 1 Plan */}
                  <div className="p-7 rounded-[24px] bg-[var(--surface)] border-2 border-[var(--primary)]/40 shadow-soft flex flex-col justify-between relative hover:border-[var(--primary)] transition-all">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[var(--primary-soft)] text-[var(--primary)]">
                          <Calendar className="w-3.5 h-3.5" />
                          الترم الأول
                        </div>
                        {ownsTerm1 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25">
                            <Check className="w-3 h-3" />
                            مُفعّل بحسابك
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-black font-heading text-[var(--ink)] mb-1">
                        باقة الترم الأول (الوحدتان 1 و 2)
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)] mb-5 leading-relaxed">
                        محاور نظم التشغيل والخوارزميات، كويزات الدروس، وامتحان نصف العام التراكمي.
                      </p>

                      <div className="mb-6">
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-[var(--primary)]">
                            {gradePricing.term1Plan?.price ?? 110}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)]">ج.م / للفصل الدراسي الأول</span>
                        </div>
                        <span className="text-xs text-[var(--ink-muted)] line-through">
                          {gradePricing.term1Plan?.originalPrice ?? 130} ج.م
                        </span>
                      </div>

                      <ul className="space-y-2.5 text-xs text-[var(--ink)] font-semibold mb-6">
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                          <span>الوحدة 1: نظم التشغيل والبرمجيات الحرة</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                          <span>الوحدة 2: التفكير الخوارزمي وخرائط التدفق</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                          <span>كويزات الدروس الفورية + اختبار تراكمي بعد كل وحدة</span>
                        </li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => handleOpenCheckout({
                        initialPlan: 'term-1',
                        gradeId: 'grade-1',
                        customTitle: 'باقة الترم الأول — الصف الأول الثانوي',
                        customPrice: gradePricing.term1Plan?.price ?? 110,
                      })}
                      className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
                    >
                      <span>الاشتراك في الترم الأول ({gradePricing.term1Plan?.price ?? 110} ج.م)</span>
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                    </button>
                  </div>

                  {/* Term 2 Plan */}
                  <div
                    className={`p-7 rounded-[24px] bg-[var(--surface)] border-2 flex flex-col justify-between relative transition-all ${
                      isTerm2Locked
                        ? 'border-dashed border-slate-300 dark:border-slate-700 opacity-75'
                        : 'border-emerald-500/40 shadow-soft hover:border-emerald-500'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                        <div
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            isTerm2Locked
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {isTerm2Locked ? <Lock className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                          الترم الثاني
                        </div>
                        {isTerm2Locked && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                            <Lock className="w-3 h-3" />
                            مغلق حالياً
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-black font-heading text-[var(--ink)] mb-1">
                        باقة الترم الثاني (الوحدتان 3 و 4)
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)] mb-5 leading-relaxed">
                        {isTerm2Locked
                          ? 'محتوى واشتراك الترم الثاني مقفول بالكامل أثناء الفصل الدراسي الأول، وسيُفتح تلقائياً مع بداية الترم الثاني.'
                          : 'شروحات تصميم صفحات الويب HTML والأمن الرقمي، كويزات الدروس، واختبار تراكمي بعد كل وحدة.'}
                      </p>

                      <div className="mb-6">
                        <div className="flex items-baseline gap-2">
                          <span className={`text-4xl font-black ${isTerm2Locked ? 'text-slate-400' : 'text-emerald-600'}`}>
                            {gradePricing.term2Plan?.price ?? 110}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)]">ج.م / للفصل الدراسي الثاني</span>
                        </div>
                        <span className="text-xs text-[var(--ink-muted)] line-through">
                          {gradePricing.term2Plan?.originalPrice ?? 130} ج.م
                        </span>
                      </div>

                      <ul className="space-y-2.5 text-xs text-[var(--ink)] font-semibold mb-6">
                        <li className="flex items-center gap-2">
                          <Check className={`w-3.5 h-3.5 shrink-0 ${isTerm2Locked ? 'text-slate-400' : 'text-emerald-600'}`} />
                          <span>الوحدة 3: تصميم صفحات الويب بلغة HTML</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className={`w-3.5 h-3.5 shrink-0 ${isTerm2Locked ? 'text-slate-400' : 'text-emerald-600'}`} />
                          <span>الوحدة 4: الأمن الرقمي والأخلاقيات والـ AI</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className={`w-3.5 h-3.5 shrink-0 ${isTerm2Locked ? 'text-slate-400' : 'text-emerald-600'}`} />
                          <span>كويزات الدروس الفورية + اختبار تراكمي بعد كل وحدة</span>
                        </li>
                      </ul>
                    </div>

                    {isTerm2Locked ? (
                      <button
                        type="button"
                        disabled
                        className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 cursor-not-allowed flex items-center justify-center gap-1.5"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>مغلق حالياً (يفتح في الترم الثاني)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!isReady}
                        onClick={() => handleOpenCheckout({
                          initialPlan: 'term-2',
                          gradeId: 'grade-1',
                          customTitle: 'باقة الترم الثاني — الصف الأول الثانوي',
                          customPrice: gradePricing.term2Plan?.price ?? 110,
                        })}
                        className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
                      >
                        <span>الاشتراك في الترم الثاني ({gradePricing.term2Plan?.price ?? 110} ج.م)</span>
                        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                      </button>
                    )}
                  </div>

                  {/* Full Year (Both Terms) Featured Plan */}
                  <div className="p-7 rounded-[24px] bg-[var(--surface)] border-2 border-brand-purple shadow-lg ring-2 ring-brand-purple/20 flex flex-col justify-between relative">
                    <div className="absolute -top-3 left-6 bg-brand-purple text-white text-[10px] font-black px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                      <Crown className="w-3 h-3 text-amber-300" />
                      <span>الأكثر توفيراً للعام كاملاً</span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[var(--accent-soft)] text-[var(--accent)]">
                          <Sparkles className="w-3.5 h-3.5" />
                          الترمين معاً
                        </div>
                        {ownsFullYear && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25">
                            <Check className="w-3 h-3" />
                            مُفعّل بحسابك
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-black font-heading text-[var(--ink)] mb-1">
                        باقة العام كاملاً (أولى ثانوي)
                      </h3>
                      <p className="text-xs text-[var(--ink-muted)] mb-5 leading-relaxed">
                        {isTerm2Locked
                          ? 'تُفتح وحدات الترم الأول فوراً، وتُفتح وحدات واختبارات الترم الثاني تلقائياً عند بداية الفصل الدراسي الثاني.'
                          : 'وصول كامل للترمين معاً (الوحدات 1، 2، 3، 4) وكافة الدروس وبنك الأسئلة والامتحانات التراكمية.'}
                      </p>

                      <div className="mb-6">
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-brand-purple">
                            {gradePricing.fullTermPlan.price}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)]">ج.م / للعام الدراسي كاملاً</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--ink-muted)] line-through">
                            {gradePricing.fullTermPlan.originalPrice} ج.م
                          </span>
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            وفر {gradePricing.fullTermPlan.discountPercentage}
                          </span>
                        </div>
                      </div>

                      <ul className="space-y-2.5 text-xs text-[var(--ink)] font-semibold mb-6">
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                          <span>كافة وحدات الصف الأول الأربع (ترم أول + ترم ثانٍ)</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                          <span>اختبار تراكمي بعد كل وحدة + محاكاة التابلت</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                          <span>أعلى توفير دون الحاجة للدفع في كل ترم</span>
                        </li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => handleOpenCheckout({
                        initialPlan: 'term',
                        gradeId: 'grade-1',
                        customTitle: 'باقة العام كاملاً (الترمين) — الصف الأول الثانوي',
                        customPrice: gradePricing.fullTermPlan.price,
                      })}
                      className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-brand-purple hover:bg-brand-purple/90 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
                    >
                      <span>الاشتراك في العام كاملاً ({gradePricing.fullTermPlan.price} ج.م)</span>
                      <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                    </button>
                  </div>
                </div>
              )}

              {/* Plans Grid for Grade 2 (Full Course on its own / Per Unit) */}
              {!isGrade1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
                  {/* Full Continuous Course Plan */}
                  <div className="p-8 rounded-[24px] bg-[var(--surface)] border-2 border-[var(--primary)] ring-2 ring-[var(--primary)]/20 shadow-lg flex flex-col justify-between relative">
                    <div className="absolute -top-3.5 left-8 bg-gradient-to-l from-[var(--danger)] to-orange-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-[var(--gold)]" />
                      <span>{gradePricing.fullTermPlan.badge}</span>
                    </div>

                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)] mb-3">
                        مقرر العام كاملاً بالوحدات
                      </div>
                      <h3 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                        باقة منهج الصف الثاني كاملاً
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
                        وصول شامل وغير محدود لكافة وحدات الصف الثاني الثانوي الأربع (نظم المعلومات، الخوارزميات، قواعد البيانات، والشبكات والـ AI) وبنك الأسئلة والامتحانات التراكمية.
                      </p>

                      <div className="mb-6">
                        <div className="flex items-baseline gap-2.5 flex-wrap mb-1">
                          <span className="text-5xl font-black font-heading text-[var(--primary)]">
                            {gradePricing.fullTermPlan.price}
                          </span>
                          <span className="text-sm text-[var(--ink-muted)]">ج.م / للمقرر كاملاً</span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--danger)] text-white text-xs font-black shadow-xs">
                            وفر 20%
                          </span>
                        </div>
                        <span className="text-sm text-[var(--ink-muted)] line-through">
                          {gradePricing.fullTermPlan.originalPrice} ج.م
                        </span>
                      </div>

                      <ul className="space-y-3 mb-8 text-xs sm:text-sm">
                        <li className="flex items-center gap-2.5 text-[var(--ink)] font-semibold">
                          <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                          <span>فتح كافة وحدات ودروس الصف الثاني الثانوي الأربع</span>
                        </li>
                        <li className="flex items-center gap-2.5 text-[var(--ink)]">
                          <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                          <span>تغطية شاملة لنواتج التعلم وبنك أسئلة بتصحيح فوري</span>
                        </li>
                        <li className="flex items-center gap-2.5 text-[var(--ink)]">
                          <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                          <span>كافة الامتحانات التراكمية ونماذج التابلت الوزارية</span>
                        </li>
                      </ul>
                    </div>

                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => handleOpenCheckout({
                        initialPlan: 'term',
                        gradeId: 'grade-2',
                        customTitle: 'باقة منهج الصف الثاني الثانوي كاملاً',
                        customPrice: gradePricing.fullTermPlan.price,
                      })}
                      className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2"
                    >
                      <span>الاشتراك في منهج الصف الثاني كاملاً ({gradePricing.fullTermPlan.price} ج.م)</span>
                      <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
                    </button>
                  </div>

                  {/* Single Unit Selector for Grade 2 */}
                  <div className="p-8 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-alt)] text-[var(--ink-muted)] mb-3">
                        مرونة الدفع بالوحدة
                      </div>
                      <h3 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                        الاشتراك بالوحدة المنفردة
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
                        اختر أي وحدة دراسية محددة ترغب في دراستها ومراجعتها بـ {gradePricing.perUnitPrice} ج.م فقط للوحدة.
                      </p>

                      <div className="space-y-2 mb-6">
                        <span className="text-xs font-bold text-[var(--ink-muted)] block">اختر وحدة أو أكثر:</span>
                        {gradePricing.individualItems.map(item => {
                          const isSelected = effectiveIds.includes(item.id);
                          const isOwned = ownsFullYear || ownedUnits.has(item.id);
                          const unitOverride = accessPolicy.units?.[item.id];
                          const adminLocked = unitOverride?.mode === 'locked';
                          const freePreview = unitOverride?.mode === 'free_preview';
                          return (
                            <button
                              key={item.id}
                              type="button"
                              disabled={adminLocked}
                              onClick={() => { if (!adminLocked) toggleItem(item.id); }}
                              className={`w-full flex items-center justify-between gap-2 p-3 rounded-xl border text-right transition-all ${
                                adminLocked
                                  ? 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/50 opacity-65 cursor-not-allowed'
                                  : isSelected
                                  ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20 cursor-pointer'
                                  : 'border-[var(--line)] bg-[var(--bg-alt)] hover:border-[var(--primary)]/40 cursor-pointer'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center ${isSelected && !adminLocked ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-[var(--line)]'}`}>
                                  {isSelected && !adminLocked && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                                </span>
                                <span className="text-xs font-bold text-[var(--ink)] truncate">{item.shortName}</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {adminLocked ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300">
                                    مغلقة من الإدارة
                                  </span>
                                ) : (
                                  <>
                                    {freePreview && (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--success)]/12 text-[var(--success)]">
                                        متاحة مجاناً
                                      </span>
                                    )}
                                    {isOwned && (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--success)]/12 text-[var(--success)]">
                                        مُفعّلة
                                      </span>
                                    )}
                                    <span className="text-xs font-bold text-[var(--primary)]">{item.price} ج.م</span>
                                  </>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => handleOpenCheckout({
                        initialPlan: 'unit',
                        gradeId: 'grade-2',
                        initialUnitIds: effectiveIds,
                        customPrice: selectedTotal,
                        customTitle: `${countLabel} — الصف الثاني الثانوي`,
                      })}
                      className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-[var(--bg-alt)] hover:bg-[var(--line)] border border-[var(--line)] text-[var(--ink)] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2"
                    >
                      <span>تفعيل {countLabel} ({selectedTotal} ج.م)</span>
                      <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
                    </button>
                  </div>
                </div>
              )}

              {/* Per-Unit Card for Grade 1 */}
              {isGrade1 && (
                <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-[var(--primary)]">مرونة اختيار الوحدات المنفردة</span>
                    <h3 className="text-base font-bold text-[var(--ink)]">
                      تريد شراء وحدة معينة فقط من الصف الأول؟ ({gradePricing.perUnitPrice} ج.م للوحدة)
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {isTerm2Locked
                        ? 'يمكنك تحديد أي وحدة من وحدات الترم الأول وتفعيلها بمفردها (وحدات الترم الثاني مغلقة حالياً).'
                        : 'يمكنك تحديد أي وحدة من وحدات الترم الأول أو الثاني وتفعيلها بمفردها على حسابك.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!isReady}
                    onClick={() => handleOpenCheckout({
                      initialPlan: 'unit',
                      gradeId: 'grade-1',
                      initialUnitIds: ['g1-unit-1'],
                    })}
                    className="shrink-0 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--surface)] hover:bg-[var(--bg-alt)] border border-[var(--line)] text-[var(--ink)] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  >
                    اختيار الوحدات المنفردة
                  </button>
                </div>
              )}

              {/* Secondary Curriculum Independent Notice */}
              <div className="max-w-3xl mx-auto p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs leading-relaxed text-center font-semibold">
                🔔 <strong>تأكيد هام:</strong> اشتراكات المنهج الثانوي مخصصة لدروس المناهج الدراسية الوزارية وكويزات الدروس ونماذج امتحانات التابلت المدرسية، ومفصولة تماماً عن مسارات تعليم لغات البرمجة دون أي إلزام أو تكاليف إضافية.
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* CATEGORY 2: INDEPENDENT PROGRAMMING LANGUAGES TRACKS       */}
          {/* ========================================================= */}
          {activeCategory === 'programming' && (
            <div className="space-y-12 animate-fade-in">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-bold text-brand-purple px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800">
                  تعليم لغات البرمجة والتطبيق العملي
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-brand-navy">
                  مسارات لغات البرمجة العملية (مستقلة تماماً)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                  تعلم البرمجة الحقيقية بكتابة الكود وتشغيله فورياً داخل المتصفح مع تصحيح ذكي ومشاريع تطبيقية — غير مرتبطة باشتراك المنهج الثانوي.
                </p>
              </div>

              {/* Featured: All-in-One Programming Pass */}
              <div className="max-w-4xl mx-auto p-8 rounded-[28px] bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white shadow-xl relative overflow-hidden border-2 border-purple-400/40">
                <div className="absolute top-4 left-6 bg-amber-400 text-slate-950 text-xs font-black px-3.5 py-1 rounded-full shadow-md flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5" />
                  <span>{PROGRAMMING_PRICING.bundlePlan.badge}</span>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                  <div className="space-y-3 max-w-xl">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-purple-200 backdrop-blur-xs">
                      <Terminal className="w-3.5 h-3.5" />
                      وصول شامل لكافة لغات ومسارات البرمجة
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black font-heading leading-tight">
                      {PROGRAMMING_PRICING.bundlePlan.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
                      {PROGRAMMING_PRICING.bundlePlan.description}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">Python تفاعلي</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">JavaScript ويب</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">HTML5 وتطوير المواقع</span>
                      <span className="px-2.5 py-1 rounded-lg bg-white/10 text-[11px] font-bold">Scratch خوارزميات</span>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col items-center sm:items-end space-y-4">
                    <div className="text-center sm:text-left">
                      <div className="flex items-baseline gap-2">
                        <span className="text-5xl font-black text-amber-300">
                          {PROGRAMMING_PRICING.bundlePlan.price}
                        </span>
                        <span className="text-xs text-purple-200">ج.م / اشتراك شامل</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm text-purple-300 line-through">
                          {PROGRAMMING_PRICING.bundlePlan.originalPrice} ج.م
                        </span>
                        <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                          وفر {PROGRAMMING_PRICING.bundlePlan.discountPercentage}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!isReady}
                      onClick={() => handleOpenCheckout({
                        initialPlan: 'bundle',
                        customTitle: PROGRAMMING_PRICING.bundlePlan.name,
                        customPrice: PROGRAMMING_PRICING.bundlePlan.price,
                      })}
                      className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-black text-sm bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-lg transition-transform hover:scale-105 cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2"
                    >
                      <span>الاشتراك في الباقة الشاملة (220 ج.م)</span>
                      <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Individual Programming Tracks Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto items-stretch">
                {PROGRAMMING_PRICING.tracks.map(track => {
                  const langData = mockProgrammingLanguages.find(l => l.id === track.languageId);
                  const hasReadyTopics = (langData?.topics.length ?? 0) > 0;
                  const isOwned = ownsFullYear || ownedUnits.has(track.id);

                  return (
                    <div
                      key={track.id}
                      className={`p-6 rounded-[22px] bg-[var(--surface)] border shadow-xs transition-all flex flex-col justify-between ${
                        hasReadyTopics
                          ? 'border-[var(--line)] hover:border-[var(--accent)] hover:shadow-soft'
                          : 'border-dashed border-[var(--line)] opacity-80'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/20">
                            {track.badge}
                          </span>
                          {isOwned ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--success)]/12 text-[var(--success)]">
                              <Check className="w-3 h-3" />
                              مُفعّل
                            </span>
                          ) : !hasReadyTopics ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/12 text-[var(--gold)]">
                              قريباً
                            </span>
                          ) : null}
                        </div>
                        <h3 className="text-base font-black text-[var(--ink)]">
                          {track.shortName}
                        </h3>
                        <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                          {hasReadyTopics
                            ? track.description
                            : 'جاري تجهيز الدروس والتمارين التفاعلية لهذا المسار وسيتاح للاشتراك قريباً.'}
                        </p>
                        <div className="pt-2">
                          <span className="text-2xl font-black text-[var(--accent)]">{track.price}</span>
                          <span className="text-xs text-[var(--ink-muted)] mr-1">ج.م / للمسار كاملاً</span>
                        </div>
                      </div>

                      <div className="pt-5 mt-4 border-t border-[var(--line)]">
                        {hasReadyTopics ? (
                          <button
                            type="button"
                            disabled={!isReady}
                            onClick={() => handleOpenCheckout({
                              initialPlan: 'unit',
                              initialUnitIds: [track.id],
                              customTitle: track.name,
                              customPrice: track.price,
                            })}
                            className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-[var(--bg-alt)] hover:bg-[var(--accent)] hover:text-white text-[var(--ink)] border border-[var(--line)] hover:border-transparent transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-1.5"
                          >
                            <span>{isOwned ? 'مُفعّل بحسابك' : `الاشتراك بالمسار (${track.price} ج.م)`}</span>
                            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] cursor-not-allowed flex items-center justify-center gap-1.5"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>قريباً — قيد التجهيز</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* COMPARISON TABLE & FAQ                                    */}
          {/* ========================================================= */}
          <div className="mt-20 max-w-4xl mx-auto mb-20">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                مقارنة مزايا الاشتراكات
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">
                جدول يوضح الفروق بين اشتراك الوحدة المنفردة واشتراك الباقات الكاملة
              </p>
            </div>

            <div className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] overflow-x-auto shadow-xs">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[var(--bg-alt)] border-b border-[var(--line)]">
                    <th className="py-3.5 sm:py-4 px-3.5 sm:px-6 font-semibold text-[var(--ink)]">الميزة التعليمية</th>
                    <th className="py-3.5 sm:py-4 px-2.5 sm:px-6 font-semibold text-[var(--ink)] text-center w-20 sm:w-44">
                      الوحدة
                    </th>
                    <th className="py-3.5 sm:py-4 px-2.5 sm:px-6 font-semibold text-[var(--primary)] text-center w-24 sm:w-52">
                      الباقة الكاملة
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-alt)]/50 transition-colors">
                      <td className="py-3.5 sm:py-4 px-3.5 sm:px-6 text-[var(--ink)] font-medium">{row.feature}</td>
                      <td className="py-3.5 sm:py-4 px-2.5 sm:px-6 text-center text-xs">
                        {row.unit ? (
                          <Check className="w-5 h-5 text-[var(--primary)] mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-slate-300 mx-auto" />
                        )}
                      </td>
                      <td className="py-3.5 sm:py-4 px-2.5 sm:px-6 text-center text-xs">
                        {row.term ? (
                          <Check className="w-5 h-5 text-[var(--primary)] mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-slate-300 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="max-w-3xl mx-auto mb-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                الأسئلة الشائعة حول التسعير والاشتراك
              </h2>
            </div>
            <div className="space-y-4">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-[16px] bg-[var(--surface)] border border-[var(--line)] overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-4 px-6 text-right flex items-center justify-between gap-4 font-semibold text-[var(--ink)] text-sm focus:outline-none cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[var(--ink-muted)] transition-transform duration-200 shrink-0 ${
                          isOpen ? 'rotate-180 text-[var(--primary)]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-4 pt-1 text-sm text-[var(--ink-muted)] leading-relaxed border-t border-[var(--line)]/50">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <MarketingFooter />

      {/* Checkout Modal (lazy-loaded on demand) */}
      {checkoutOpen && (
        <CheckoutModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          initialPlan={modalConfig.initialPlan || 'term'}
          initialUnitIds={modalConfig.initialUnitIds || effectiveIds}
          gradeId={modalConfig.gradeId || selectedGradeId}
          customTitle={modalConfig.customTitle}
          customPrice={modalConfig.customPrice}
          onNavigate={path => router.push(path)}
        />
      )}
    </div>
  );
}
