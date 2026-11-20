'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  X,
  HelpCircle,
  ChevronDown,
  Layers,
  Sparkles,
  ShieldCheck,
  CreditCard,
  MessageCircle,
  ArrowLeft,
  GraduationCap,
  Crown,
} from 'lucide-react';
import { MarketingNavbar } from '@/features/marketing/components/MarketingNavbar';
import { MarketingFooter } from '@/features/marketing/components/MarketingFooter';
import { CheckoutModal } from '@/features/billing/components/CheckoutModal';
import { usePricing } from '@/features/billing/model/PricingContext';
import type { PricingItem } from '@/features/billing/data/pricingPlans';
import { mockGrades } from '@/features/curriculum/data/mockCurriculum';
import { useAuth } from '@/features/auth';

const COMPARISON_ROWS = [
  { feature: 'شروحات الفيديو لجميع نواتج التعلم بدقة عالية', unit: true, term: true },
  { feature: 'ملخصات وكتيب المفاهيم الرسمية (PDF جاهزة للطباعة)', unit: true, term: true },
  { feature: 'كويز فوري بعد كل درس للتقييم والتصحيح التلقائي', unit: true, term: true },
  { feature: 'امتحانات إلكترونية محاكية لشاشة التابلت المدرسي', unit: true, term: true },
  { feature: 'محرر ومترجم لغة البرمجة الحي داخل المتصفح', unit: 'المسار العملي فقط', term: 'وصول شامل وغير محدود' },
  { feature: 'مراجعات ليلة الامتحان والامتحانات التراكمية', unit: false, term: true },
  { feature: 'نماذج امتحانات نصف ونهاية العام الاسترشادية', unit: false, term: true },
  { feature: 'دعم أكاديمي مباشر ومتابعة تقارير ولي الأمر', unit: false, term: true },
];

const FAQS = [
  {
    q: 'هل يختلف سعر الاشتراك باختلاف الصف الدراسي (أولى، تانية ثانوي)؟',
    a: 'نعم، تم تخصيص المحتوى والأسعار ونماذج الاختبارات لكل مرحلة دراسية بحسب عدد الوحدات ونواتج التعلم الوزارية والمسارات التطبيقية المقررة عليها.',
  },
  {
    q: 'كيف يتم تفعيل حسابي بعد الدفع عبر فودافون كاش أو إنستاباي؟',
    a: 'بمجرد تحويل المبلغ إلى رقم المحفظة أو معرف إنستاباي وإرسال الإيصال عبر واتساب، يقوم المشرف بمراجعة التحويل وتفعيل الباقة على حسابك في أقرب وقت.',
  },
  {
    q: 'ما هو نظام الدفع بالوحدة؟ وهل تظل الوحدة مفتوحة معي؟',
    a: 'نظام الدفع بالوحدة يتيح لك فتح وحدة دراسية واحدة أو مسار برمجي محدد، وتظل مفتوحة بحسابك طوال الفصل الدراسي مع كامل ملخصاتها واختباراتها ومحرر الكود الخاص بها.',
  },
  {
    q: 'هل يمكنني الترقية من باقة الوحدة إلى باقة الترم لاحقاً؟',
    a: 'نعم، يمكنك في أي وقت دفع فارق الاشتراك والترقية لباقة الترم بالكامل والاستفادة من المراجعات ونماذج الامتحانات النهائية التراكمية.',
  },
  {
    q: 'هل المحاضرة التجريبية الأولى مجانية حقاً؟',
    a: 'نعم، الدرس الأول في المنهج متاح مجاناً 100% لجميع الطلاب لمعاينة الشرح وطريقة التدريب العملي قبل اتخاذ قرار الاشتراك.',
  },
];

export default function PricingPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { gradePricingFor } = usePricing();

  const [selectedGradeId, setSelectedGradeId] = useState<string>(user?.gradeId || 'grade-2');
  const [billingCycle, setBillingCycle] = useState<'term' | 'unit'>('term');
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    const first = gradePricingFor(user?.gradeId || 'grade-2').individualItems[0];
    return first ? [first.id] : [];
  });
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [itemsOpen, setItemsOpen] = useState(false);

  // Sync with user's registered grade if logged in
  useEffect(() => {
    if (user?.gradeId) {
      setSelectedGradeId(user.gradeId);
    }
  }, [user?.gradeId]);

  // Reset the unit selection to the new grade's first unit when the grade changes (ids are grade-scoped)
  useEffect(() => {
    const first = gradePricingFor(selectedGradeId).individualItems[0];
    setSelectedIds(first ? [first.id] : []);
    setItemsOpen(false);
  }, [selectedGradeId, gradePricingFor]);

  const gradePricing = gradePricingFor(selectedGradeId);
  const activeGradeObj = mockGrades.find(g => g.id === selectedGradeId) || mockGrades[1];

  const toggleItem = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  // At least one item is always picked (defaults to the first unit) so the card shows a price
  const effectiveIds = selectedIds.length
    ? selectedIds
    : gradePricing.individualItems[0]
    ? [gradePricing.individualItems[0].id]
    : [];
  const pickedItems = gradePricing.individualItems.filter(i => effectiveIds.includes(i.id));
  const selectedTotal = pickedItems.reduce((sum, i) => sum + i.price, 0);
  const countLabel =
    pickedItems.length === 1
      ? 'عنصر واحد'
      : pickedItems.length === 2
      ? 'عنصرين'
      : `${pickedItems.length} عناصر`;

  const handleSubscribe = (plan: 'unit' | 'term', unitId?: string) => {
    setBillingCycle(plan);

    if (!isAuthenticated) {
      router.push(`/signup?next=/pricing`);
      return;
    }
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col selection:bg-[var(--primary)] selection:text-white relative">
      <MarketingNavbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>خطط دراسية مخصصة حسب المرحلة</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold font-heading text-[var(--ink)] leading-[1.3] mb-4">
              <span className="block">استثمر في تفوقك الدراسي</span>
              <span className="block mt-1.5 text-[var(--primary)]">بأفضل قيمة</span>
            </h1>
            <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
              اختر صفك الدراسي لمعاينة الباقات والوحدات المقررة عليك — اشترك في الترم كاملاً بأعلى توفير أو ادفع بالوحدة المنفردة.
            </p>

            {/* 1. Grade Stage Selector Tabs */}
            <div className="mt-8 flex items-center justify-center">
              <div className="p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs flex flex-wrap gap-2 justify-center max-w-full">
                {mockGrades.map(grade => {
                  const isSelected = selectedGradeId === grade.id;

                  return (
                    <button
                      key={grade.id}
                      type="button"
                      onClick={() => {
                        setSelectedGradeId(grade.id);
                        setSelectedIds([]);
                      }}
                      className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--primary)] text-white shadow-xs'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                      }`}
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>{grade.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Billing Cycle Toggle */}
            <div className="mt-5 inline-flex p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)]">
              <button
                type="button"
                onClick={() => setBillingCycle('term')}
                className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  billingCycle === 'term'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                الترم الكامل (الأكثر توفيراً)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('unit')}
                className={`px-5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  billingCycle === 'unit'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                بالوحدة الواحدة
              </button>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20 items-stretch">
            {/* Full Term Plan */}
            <div
              className={`p-8 rounded-[24px] bg-[var(--surface)] border transition-all relative flex flex-col justify-between ${
                billingCycle === 'term'
                  ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/20 shadow-lg'
                  : 'border-[var(--line)] shadow-xs'
              }`}
            >
              <div className="absolute -top-3.5 left-8 bg-gradient-to-l from-[var(--danger)] to-orange-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-[var(--gold)]" />
                <span>{gradePricing.fullTermPlan.badge}</span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)]">
                    شامل المنهج والعملي والمراجعات
                  </span>
                </div>

                <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                  {gradePricing.fullTermPlan.name}
                </h2>
                <p className="text-sm text-[var(--ink-muted)] mb-6">
                  {gradePricing.fullTermPlan.description}
                </p>

                <div className="mb-6">
                  <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                    <span className="text-5xl font-black font-heading text-[var(--primary)]">
                      {gradePricing.fullTermPlan.price}
                    </span>
                    <span className="text-sm text-[var(--ink-muted)]">ج.م / للفصل الدراسي كاملاً</span>
                    {gradePricing.fullTermPlan.discountPercentage && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--danger)] text-white text-sm font-black shadow-md">
                        خصم {gradePricing.fullTermPlan.discountPercentage}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm text-[var(--ink-muted)] line-through">
                      {gradePricing.fullTermPlan.originalPrice} ج.م
                    </span>
                    {gradePricing.fullTermPlan.discountPercentage && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-500/25">
                        <Check className="w-3.5 h-3.5" />
                        توفّر {gradePricing.fullTermPlan.originalPrice - gradePricing.fullTermPlan.price} ج.م
                      </span>
                    )}
                  </div>
                </div>

                <ul className="space-y-3 mb-8 text-sm">
                  <li className="flex items-center gap-2.5 text-[var(--ink)] font-semibold">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>فتح كافة وحدات ودروس {activeGradeObj.name} بدون قيود</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--ink)]">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>المسار العملي البرمجي الكامل ومحرر الأكواد التفاعلي المدمج</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--ink)]">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>مراجعات ليلة الامتحان التراكمية ونماذج التابلت الوزارية</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--ink)]">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>ملخصات كتيب المفاهيم الشاملة لجميع الدروس بصيغة PDF</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--ink)]">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>تقارير تقدم دورية ودعم مباشر للتساؤلات والمشكلات البرمجية</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSubscribe('term')}
                className="w-full py-3.5 px-6 rounded-[14px] font-semibold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <span>الاشتراك في باقة {activeGradeObj.name} كاملاً</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </button>
            </div>
            {/* Unit Plan */}
            <div
              className={`p-8 rounded-[24px] bg-[var(--surface)] border transition-all flex flex-col justify-between ${
                billingCycle === 'unit'
                  ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/10 shadow-md'
                  : 'border-[var(--line)] shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-alt)] text-[var(--ink-muted)]">
                    مرونة الدفع بالوحدة
                  </span>
                </div>
                <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">الوحدة الدراسية المنفردة</h2>
                <p className="text-sm text-[var(--ink-muted)] mb-6">
                  مناسبة لمراجعة وحدة محددة قبل امتحان الشهر أو دراسة موضوع بعينه وفق جدولك الخاص.
                </p>

                <div className="flex items-baseline gap-2 mb-6">
                  <span className="text-4xl font-bold font-heading text-[var(--ink)]">
                    {selectedTotal}
                  </span>
                  <span className="text-sm text-[var(--ink-muted)]">
                    ج.م /{' '}
                    {pickedItems.length > 1
                      ? 'إجمالي المختارات'
                      : pickedItems[0].category === 'theoretical'
                      ? 'للوحدة الدراسية الواحدة'
                      : 'للمسار البرمجي'}
                  </span>
                </div>

                {/* Pick what to buy — collapsible drop-down with grouped multi-select */}
                <div className="relative mb-6">
                  <span className="block text-xs font-bold text-[var(--primary)] mb-2">
                    اختر واحداً أو أكثر:
                  </span>

                  <button
                    type="button"
                    onClick={() => setItemsOpen(o => !o)}
                    className="w-full flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/50 transition-all cursor-pointer text-right"
                  >
                    <span className="text-xs font-bold text-[var(--ink)] flex-1 truncate">
                      {pickedItems.length > 1
                        ? `${countLabel} — ${selectedTotal} ج.م`
                        : pickedItems[0]?.shortName}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--ink-muted)] shrink-0 transition-transform ${itemsOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {itemsOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setItemsOpen(false)} />
                      <div className="absolute z-20 top-full mt-2 inset-x-0 p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--line)] shadow-lg space-y-3 max-h-72 overflow-y-auto">
                        <div>
                          <span className="block text-xs font-bold text-[var(--ink)] mb-2">
                            الوحدات الدراسية:
                          </span>
                          <div className="space-y-1.5">
                            {gradePricing.individualItems.filter(i => i.category === 'theoretical').map(u => {
                              const isSelected = effectiveIds.includes(u.id);
                              return (
                                <button
                                  key={u.id}
                                  type="button"
                                  onClick={() => toggleItem(u.id)}
                                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-right transition-all cursor-pointer ${
                                    isSelected
                                      ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20'
                                      : 'border-[var(--line)] bg-transparent hover:border-[var(--primary)]/40'
                                  }`}
                                >
                                  <span className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors ${isSelected ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-slate-300 bg-transparent'}`}>
                                    {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                                  </span>
                                  <span className="text-xs text-[var(--ink)] truncate">{u.shortName}</span>
                                  <span className="mr-auto text-xs font-bold text-[var(--primary)] shrink-0">{u.price} ج.م</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <span className="block text-xs font-bold text-[var(--ink)] mb-2">
                            لغات البرمجة:
                          </span>
                          <div className="space-y-1.5">
                            {gradePricing.individualItems.filter(i => i.category === 'practical').map(t => {
                              const isSelected = effectiveIds.includes(t.id);
                              return (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => toggleItem(t.id)}
                                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-right transition-all cursor-pointer ${
                                    isSelected
                                      ? 'border-[var(--primary)] bg-[var(--surface)] ring-1 ring-[var(--primary)]/20'
                                      : 'border-[var(--line)] bg-transparent hover:border-[var(--primary)]/40'
                                  }`}
                                >
                                  <span className={`w-4 h-4 rounded-md border-2 shrink-0 flex items-center justify-center transition-colors ${isSelected ? 'bg-[var(--primary)] border-[var(--primary)]' : 'border-slate-300 bg-transparent'}`}>
                                    {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
                                  </span>
                                  <span className="text-xs text-[var(--ink)] truncate">{t.shortName}</span>
                                  <span className="mr-auto text-xs font-bold text-[var(--primary)] shrink-0">{t.price} ج.م</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <ul className="space-y-3 mb-8 text-sm">
                  <li className="flex items-center gap-2.5 text-[var(--ink)]">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>جميع دروس وشروحات الوحدة بالفيديو عالي الدقة</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--ink)]">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>ملخص PDF شامل نواتج التعلم جاهز للطباعة</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--ink)]">
                    <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>كويز بعد كل درس + امتحان إلكتروني شامل للوحدة</span>
                  </li>
                  <li className="flex items-center gap-2.5 text-[var(--ink-muted)]">
                    <X className="w-4 h-4 text-slate-300 shrink-0" />
                    <span className="line-through">مراجعات ليلة الامتحان ونماذج الامتحانات التراكمية</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSubscribe('unit')}
                className="w-full py-3.5 px-6 rounded-[14px] font-semibold text-sm border border-[var(--line)] bg-[var(--bg-alt)] hover:bg-[var(--line)] text-[var(--ink)] transition-colors cursor-pointer"
              >
                اختيار وتفعيل {countLabel} ({selectedTotal} ج.م)
              </button>
            </div>

          </div>

          {/* Comparison Table */}
          <div className="max-w-4xl mx-auto mb-20">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                مقارنة مزايا الباقات لـ {activeGradeObj.name}
              </h3>
              <p className="text-sm text-[var(--ink-muted)]">
                جدول يوضح الفروق بين اشتراك الوحدة المنفردة واشتراك الفصل الدراسي كاملاً
              </p>
            </div>

            <div className="rounded-[20px] bg-[var(--surface)] border border-[var(--line)] overflow-hidden shadow-xs">
              <table className="w-full text-right text-sm">
                <thead>
                  <tr className="bg-[var(--bg-alt)] border-b border-[var(--line)]">
                    <th className="py-4 px-6 font-semibold text-[var(--ink)]">الميزة التعليمية</th>
                    <th className="py-4 px-6 font-semibold text-[var(--ink)] text-center w-36 sm:w-44">
                      الوحدة
                    </th>
                    <th className="py-4 px-6 font-semibold text-[var(--primary)] text-center w-40 sm:w-52">
                      الترم الكامل
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {COMPARISON_ROWS.map((row, idx) => (
                    <tr key={idx} className="hover:bg-[var(--bg-alt)]/50 transition-colors">
                      <td className="py-4 px-6 text-[var(--ink)] font-medium">{row.feature}</td>
                      <td className="py-4 px-6 text-center text-xs">
                        {typeof row.unit === 'boolean' ? (
                          row.unit ? (
                            <Check className="w-5 h-5 text-[var(--primary)] mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-slate-300 mx-auto" />
                          )
                        ) : (
                          <span className="text-[var(--ink-muted)]">{row.unit}</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center text-xs">
                        {typeof row.term === 'boolean' ? (
                          row.term ? (
                            <Check className="w-5 h-5 text-[var(--primary)] mx-auto" />
                          ) : (
                            <X className="w-5 h-5 text-slate-300 mx-auto" />
                          )
                        ) : (
                          <span className="text-[var(--primary)] font-medium">{row.term}</span>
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
              <h3 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                الأسئلة الشائعة حول التسعير والاشتراك
              </h3>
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

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        initialPlan={billingCycle}
        initialUnitIds={effectiveIds}
        gradeId={selectedGradeId}
        onNavigate={path => router.push(path)}
      />
    </div>
  );
}
