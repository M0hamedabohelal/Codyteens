'use client';

import React, { useState } from 'react';
import { useAuth } from '@/features/auth';
import { CheckoutModal } from '@/features/billing/components/CheckoutModal';
import {
  INDIVIDUAL_ITEMS,
  FULL_TERM_PLAN,
  getItemById,
  PricingItem
} from '@/features/billing/data/pricingPlans';
import {
  Check,
  X,
  Sparkles,
  Crown,
  Layers,
  BookOpen,
  Code2,
  Trophy,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Send,
  Ticket,
  CreditCard,
  ArrowLeft,
  MessageCircle,
  CheckCircle2
} from 'lucide-react';

export interface PricingPageProps {
  onNavigate: (path: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  const { isAuthenticated } = useAuth();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<'unit' | 'term'>('term');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('unit-1');

  // FAQ open state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const selectedItem: PricingItem = getItemById(selectedUnitId);

  const handleSubscribeClick = (plan: 'unit' | 'term') => {
    if (!isAuthenticated) {
      sessionStorage.setItem('pending_plan', plan);
      if (plan === 'unit') {
        sessionStorage.setItem('pending_unit_id', selectedUnitId);
      }
      onNavigate('/login');
      return;
    }
    setSelectedPlanForCheckout(plan);
    setCheckoutOpen(true);
  };

  const handleFreeTrialClick = () => {
    if (isAuthenticated) {
      onNavigate('/curriculum');
    } else {
      onNavigate('/login');
    }
  };

  const faqs = [
    {
      q: 'كيف يتم تفعيل حسابي بعد الدفع عبر فودافون كاش أو إنستاباي؟',
      a: 'بمجرد تحويل المبلغ إلى رقم المحفظة أو معرف إنستاباي والضغط على زر "إرسال الإيصال عبر واتساب"، يقوم فريق الدعم بمراجعة التحويل وتفعيل الباقة فورياً على حسابك خلال أقل من 5 دقائق.'
    },
    {
      q: 'ما هو نظام الدفع بالوحدة؟ وهل تظل الوحدة مفتوحة معي؟',
      a: 'نظام الدفع بالوحدة يتيح لك فتح وحدة دراسية واحدة مقابل 75 ج.م، أو مسار لغة برمجة مقابل 100 إلى 120 ج.م. تظل هذه المادة مفتوحة بحسابك طوال العام الدراسي لمشاهدة شروحاتها وتطبيقها وحل اختباراتها في أي وقت.'
    },
    {
      q: 'هل يمكنني الترقية من باقة الوحدة إلى باقة الترم بالكامل لاحقاً؟',
      a: 'نعم بالتأكيد! يمكنك في أي وقت دفع فارق الاشتراك والترقية لباقة الترم بالكامل للحصول على باقي الوحدات والمسار العملي ومراجعات ليلة الامتحان.'
    },
    {
      q: 'من أين أحصل على كارت الشحن أو كود السنتر؟',
      a: 'كروت الشحن متوفرة في السناتر التعليمية والمكتبات الشريكة للمنصة في مختلف المحافظات، وتحتوي على كود شحن فوري يتم إدخاله في خانة "كود السنتر" ليتم التفعيل اللحظي بدون أي انتظار.'
    },
    {
      q: 'هل المحاضرة التجريبية الأولى مجانية حقاً؟',
      a: 'نعم، المحاضرة الأولى في كل وحدة دراسية متاحة مجاناً 100% لجميع الطلاب للاطلاع على أسلوب الشرح، تجربة حل الكويز، ومعاينة كتيب المفاهيم قبل اتخاذ قرار الاشتراك.'
    },
    {
      q: 'هل يمكنني فتح حسابي من التابلت المدرسي والكمبيوتر والهاتف؟',
      a: 'نعم، المنصة متوافقة تماماً وتعمل بسلاسة على تابلت الثانوية العامة، أجهزة الكمبيوتر، والهواتف الذكية مع حفظ تقدمك ومستواك تلقائياً.'
    }
  ];

  return (
    <div className="bg-[#F8FAFE] dark:bg-slate-950 min-h-screen text-right font-cairo transition-colors duration-200 pb-20">
      {/* 1. HERO HEADER */}
      <section className="relative overflow-hidden pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-[#DCE6FC] dark:border-slate-800 bg-white/70 dark:bg-slate-900/40 backdrop-blur-xs">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF4FF] dark:bg-slate-800 border border-[#DCE6FC] dark:border-slate-700 text-[#2563EB] dark:text-sky-400 text-xs font-bold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>خطط دراسية مرنة ومناسبة لجميع الطلاب</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#1C276A] dark:text-white tracking-tight leading-tight">
            استثمر في تفوقك الدراسي بأفضل قيمة
          </h1>

          <p className="text-sm sm:text-base text-[#475569] dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            منهج الحاسب وتكنولوجيا المعلومات للصفين الأول والثاني الثانوي — اختر الدفع بالوحدة حسب وتيرتك، أو اشترك في باقة الترم الكامل للوصول لكل شيء بدون قيود.
          </p>

          {/* Value Highlights */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 text-xs font-bold text-[#64748B] dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              محاضرة مجانية في كل دورة
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              تفعيل فوري وآمن
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ضمان استرداد خلال 48 ساعة
            </span>
          </div>
        </div>
      </section>

      {/* 2. PRICING CARDS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* CARD 1: FREE TRIAL */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#DCE6FC] dark:border-slate-800 p-6 sm:p-7 shadow-soft flex flex-col justify-between space-y-6 transition-all hover:border-slate-300 dark:hover:border-slate-700">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-bold">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300">
                  تجربة استكشافية
                </span>
              </div>

              <div>
                <h3 className="text-xl font-black text-[#1C276A] dark:text-white">التجربة المجانية</h3>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1">
                  محاضرة تمهيدية مجانية في كل دورة للاطلاع على جودة الشرح وأسلوب التدريس.
                </p>
              </div>

              <div className="pt-2 pb-1 border-y border-[#DCE6FC]/60 dark:border-slate-800">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-black text-[#1C276A] dark:text-white">0</span>
                  <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">جنيه مصري / مجاناً دائماً</span>
                </div>
              </div>

              {/* Feature Checklist */}
              <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>المحاضرة الأولى من كل وحدة دراسية مجاناً</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>معاينة ملخص كتيب المفاهيم للدرس التمهيدي</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>كويز الفهم التفاعلي بعد المحاضرة المجانية</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>تجربة محرر الأكواد في الأمثلة التمهيدية</span>
                </li>
                <li className="flex items-start gap-2 text-slate-400 dark:text-slate-600 line-through">
                  <X className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                  <span>باقي دروس ووحدات المنهج</span>
                </li>
                <li className="flex items-start gap-2 text-slate-400 dark:text-slate-600 line-through">
                  <X className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" />
                  <span>مراجعات ليلة الامتحان والامتحانات التراكمية</span>
                </li>
              </ul>
            </div>

            <button
              onClick={handleFreeTrialClick}
              className="w-full py-3 px-4 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#1C276A] dark:text-slate-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>ابدأ التجربة المجانية</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </button>
          </div>

          {/* CARD 2: PER UNIT / TRACK */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#DCE6FC] dark:border-slate-800 p-6 sm:p-7 shadow-soft flex flex-col justify-between space-y-6 transition-all hover:border-[#2563EB]/40">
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
                  ادفع فقط لما تحتاجه، وافتح الوحدة النظرية أو لغة البرمجة التي ترغب في دراستها الآن.
                </p>
              </div>

              {/* Interactive Unit / Track Selector */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-xs font-bold text-[#1C276A] dark:text-slate-200">
                  اختر الوحدة أو لغة البرمجة لمعاينة سعرها:
                </label>
                <div className="relative">
                  <select
                    value={selectedUnitId}
                    onChange={e => setSelectedUnitId(e.target.value)}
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
                    <span className="text-3xl sm:text-4xl font-black text-[#1C276A] dark:text-white transition-all">
                      {selectedItem.price}
                    </span>
                    <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                      جنيه مصري / {selectedItem.category === 'practical' ? 'للمسار العملي' : 'للوحدة الدراسية'}
                    </span>
                  </div>
                  {selectedItem.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF4FF] dark:bg-blue-950 text-[#2563EB] dark:text-sky-400">
                      {selectedItem.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#2563EB] dark:text-sky-400 font-bold">
                  الوحدة المحددة: {selectedItem.shortName}
                </p>
              </div>

              {/* Feature Checklist */}
              <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>فتح كامل لجميع دروس وشروحات {selectedItem.shortName}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    {selectedItem.category === 'practical'
                      ? 'محرر أكواد تفاعلي متكامل داخل المتصفح وتطبيقات حية'
                      : 'مذكرة ملخص PDF ملونة وشاملة للطباعة والمذاكرة'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    {selectedItem.category === 'practical'
                      ? 'تمارين برمجية فورية التصحيح مع تتبع الأخطاء'
                      : 'كويز تفاعلي بعد كل درس + امتحان شامل لنهاية الوحدة'}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>صلاحية دائمة للوحدة المفتوحة طوال العام الدراسي</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>إمكانية الترقية لباقة الترم في أي وقت مع خصم المدفوع</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleSubscribeClick('unit')}
              className="w-full py-3 px-4 rounded-lg bg-white dark:bg-slate-800 hover:bg-[#EEF4FF] dark:hover:bg-slate-700 text-[#2563EB] dark:text-sky-400 font-bold text-xs sm:text-sm border border-[#2563EB]/30 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>اشترك في {selectedItem.shortName.split(':')[0]} ({selectedItem.price} ج.م)</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </button>
          </div>

          {/* CARD 3: FULL TERM VIP (RECOMMENDED WITH BADGE) */}
          <div className="relative bg-white dark:bg-slate-900 rounded-xl border-2 border-[#2563EB] p-6 sm:p-7 shadow-xl shadow-[#2563EB]/10 flex flex-col justify-between space-y-6">
            {/* Top Badge */}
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
                  الحل المتكامل للدرجة النهائية: تغطية شاملة للمنهج النظري والمسار العملي والمراجعات.
                </p>
              </div>

              <div className="pt-2 pb-1 border-y border-[#DCE6FC]/60 dark:border-slate-800">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-[#2563EB] dark:text-sky-400">
                    {FULL_TERM_PLAN.price}
                  </span>
                  <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">جنيه مصري / للترم كاملاً</span>
                  <span className="text-xs text-slate-400 line-through mr-auto">{FULL_TERM_PLAN.originalPrice} ج.م</span>
                </div>
              </div>

              {/* Feature Checklist */}
              <ul className="space-y-2.5 text-xs text-[#475569] dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="font-bold text-[#1C276A] dark:text-white">
                    فتح كامل لجميع الوحدات النظرية الأربعة (كامل المنهج)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="font-bold text-[#1C276A] dark:text-white">
                    الوصول الكامل لمسارات البرمجة (Python + JavaScript)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>جميع مذكرات وملخصات المفاهيم الوزارية PDF</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>بنك أسئلة الوزارة ونماذج محاكاة امتحانات التابلت</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>مراجعات ليلة الامتحان التراكمية وملخصات كبسولة النجاح</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>أولوية الدعم الأكاديمي والاستفسارات عبر واتساب</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleSubscribeClick('term')}
              className="w-full py-3.5 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs sm:text-sm shadow-md shadow-[#2563EB]/25 transition-all cursor-pointer flex items-center justify-center gap-2 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Crown className="w-4 h-4" />
              <span>اشترك في باقة الترم الكامل ({FULL_TERM_PLAN.price} ج.م)</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. PAYMENT METHODS BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#DCE6FC] dark:border-slate-800 p-6 sm:p-8 shadow-soft">
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-black text-[#1C276A] dark:text-white">
              طرق دفع محلية متعددة تناسب كل طالب في مصر
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
              ادفع بالطريقة الأسهل بالنسبة لك مع تأكيد وتفعيل سريع لحسابك
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* 1. Vodafone Cash */}
            <div className="p-4 rounded-xl border border-[#DCE6FC] dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-center space-y-2 hover:border-[#2563EB]/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
                <Smartphone className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#1C276A] dark:text-white">فودافون كاش</h4>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-tight">
                والمحافظ الإلكترونية (أورنج / اتصالات / وي باي)
              </p>
            </div>

            {/* 2. InstaPay */}
            <div className="p-4 rounded-xl border border-[#DCE6FC] dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-center space-y-2 hover:border-[#2563EB]/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto">
                <Send className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#1C276A] dark:text-white">إنستاباي (InstaPay)</h4>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-tight">
                تحويل بنكي لحظي عبر المعرف الرسمي
              </p>
            </div>

            {/* 3. Center Voucher */}
            <div className="p-4 rounded-xl border border-[#DCE6FC] dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-center space-y-2 hover:border-[#2563EB]/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] dark:text-sky-400 flex items-center justify-center mx-auto">
                <Ticket className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#1C276A] dark:text-white">أكواد السناتر</h4>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-tight">
                كروت شحن مسبقة الدفع من السناتر والمكتبات
              </p>
            </div>

            {/* 4. Fawry & Cards */}
            <div className="p-4 rounded-xl border border-[#DCE6FC] dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-center space-y-2 hover:border-[#2563EB]/40 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                <CreditCard className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-[#1C276A] dark:text-white">فوري وكروت الدفع</h4>
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-tight">
                ماكينات فوري في أنحاء الجمهورية وكروت ميزة وفيزا
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DETAILED COMPARISON TABLE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#DCE6FC] dark:border-slate-800 overflow-hidden shadow-soft">
          <div className="p-6 border-b border-[#DCE6FC] dark:border-slate-800">
            <h2 className="text-lg sm:text-xl font-black text-[#1C276A] dark:text-white">
              جدول المقارنة الشاملة بين الباقات
            </h2>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              تعرّف على كافة الميزات المتاحة في كل خطة قبل الاختيار
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-[#DCE6FC] dark:border-slate-800 text-[#1C276A] dark:text-white font-bold">
                  <th className="py-3.5 px-4 sm:px-6 w-2/5">الميزة الأكاديمية</th>
                  <th className="py-3.5 px-4 text-center w-1/5">التجربة المجانية</th>
                  <th className="py-3.5 px-4 text-center w-1/5">باقة الوحدة / المسار (75 - 120 ج.م)</th>
                  <th className="py-3.5 px-4 text-center w-1/5 bg-[#EEF4FF]/50 dark:bg-blue-950/20 text-[#2563EB] dark:text-sky-400">
                    باقة الترم كامل (290 ج.م)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6FC]/60 dark:divide-slate-800/60 text-[#475569] dark:text-slate-300">
                <tr>
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[#1C276A] dark:text-white">
                    المحاضرة الأولى من كل دورة
                  </td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">متاح مجاناً</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">متاح</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-[#EEF4FF]/30 dark:bg-blue-950/10">متاح</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[#1C276A] dark:text-white">
                    فيديوهات الشرح النظري
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-400">الدرس الأول فقط</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">الوحدة المختارة كاملة</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-[#EEF4FF]/30 dark:bg-blue-950/10">
                    جميع وحدات المنهج (4 وحدات)
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[#1C276A] dark:text-white">
                    مذكرات PDF وملخصات المفاهيم
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-400">ملخص تعريفي</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">مذكرة الوحدة كاملة</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-[#EEF4FF]/30 dark:bg-blue-950/10">
                    جميع مذكرات المنهج + كبسولة الامتحان
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[#1C276A] dark:text-white">
                    المسار العملي ومحرر الأكواد (Python & JS)
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-400">تمارين أولية فقط</td>
                  <td className="py-3.5 px-4 text-center">اختياري كمسار مستقل</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-[#EEF4FF]/30 dark:bg-blue-950/10">
                    شامل كل اللغات والتمارين العملية
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[#1C276A] dark:text-white">
                    امتحانات التابلت والأسئلة التراكمية
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-400">غير متاح</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold">اختبار نهاية الوحدة</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-[#EEF4FF]/30 dark:bg-blue-950/10">
                    امتحانات تراكمية ونماذج شاملة
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[#1C276A] dark:text-white">
                    مراجعات ليلة الامتحان التراكمية
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-400">غير متاح</td>
                  <td className="py-3.5 px-4 text-center text-slate-400">غير متاح</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-[#EEF4FF]/30 dark:bg-blue-950/10">
                    متاح حصرياً
                  </td>
                </tr>
                <tr>
                  <td className="py-3.5 px-4 sm:px-6 font-bold text-[#1C276A] dark:text-white">
                    الدعم الأكاديمي المباشر عبر واتساب
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-400">دعم فني فقط</td>
                  <td className="py-3.5 px-4 text-center">دعم فني للوحدة</td>
                  <td className="py-3.5 px-4 text-center text-emerald-600 font-bold bg-[#EEF4FF]/30 dark:bg-blue-950/10">
                    أولوية دعم أكاديمي وفني
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] dark:text-sky-400">
            <HelpCircle className="w-4 h-4" />
            <span>الأسئلة الشائعة</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#1C276A] dark:text-white">
            كل ما يدور في ذهنك حول الاشتراكات
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            إجابات واضحة لأكثر الاستفسارات شيوعاً بين طلابنا وأولياء الأمور
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-xl border border-[#DCE6FC] dark:border-slate-800 overflow-hidden shadow-2xs transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full p-4 sm:p-5 text-right flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#1C276A] dark:text-white hover:text-[#2563EB] dark:hover:text-sky-400 cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#2563EB] dark:text-sky-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 text-xs text-[#475569] dark:text-slate-300 leading-relaxed border-t border-[#DCE6FC]/50 dark:border-slate-800/80 pt-3 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. WHATSAPP ADVISOR BANNER */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="rounded-xl bg-gradient-to-r from-[#1C276A] to-[#2563EB] text-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-right shadow-lg">
          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-black text-white">
              هل ما زلت متردداً أو تحتاج لمساعدة في اختيار الخطة؟
            </h3>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              تحدث مباشرة مع المشرف التعليمي على واتساب لمساعدتك في تحديد ما يناسب دراستك.
            </p>
          </div>

          <a
            href="https://wa.me/201023456789?text=مرحباً، لدي استفسار بخصوص خطط اشتراك منصة CodeWay التعليمية."
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-lg bg-[#12B76A] hover:bg-[#0E9355] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shrink-0 shadow-md transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>محادثة واتساب مباشرة</span>
          </a>
        </div>
      </section>

      {/* CHECKOUT MODAL */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        initialPlan={selectedPlanForCheckout}
        initialUnitId={selectedUnitId}
        onNavigate={onNavigate}
        onSuccess={() => {
          // Success callback
        }}
      />
    </div>
  );
};

