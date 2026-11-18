'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import { MarketingNavbar } from '@/features/marketing/components/MarketingNavbar';
import { MarketingFooter } from '@/features/marketing/components/MarketingFooter';
import { CheckoutModal } from '@/features/billing/components/CheckoutModal';
import { useAuth } from '@/features/auth';

const COMPARISON_ROWS = [
  { feature: 'شروحات الفيديو بدقة عالية', unit: true, term: true },
  { feature: 'ملخصات وكتيب المفاهيم (PDF)', unit: true, term: true },
  { feature: 'بنك أسئلة الوزارة ونواتج التعلم', unit: true, term: true },
  { feature: 'امتحانات إلكترونية محاكية للتابلت', unit: true, term: true },
  { feature: 'محرر ومترجم لغة Python المدمج', unit: 'الوحدات العملية فقط', term: 'وصول شامل وغير محدود' },
  { feature: 'مراجعات ليلة الامتحان التراكمية', unit: false, term: true },
  { feature: 'نماذج امتحانات نصف العام الشاملة', unit: false, term: true },
  { feature: 'دعم أكاديمي مباشر مع المدرسين', unit: false, term: true },
];

const FAQS = [
  {
    q: 'كيف يتم تفعيل حسابي بعد الدفع عبر فودافون كاش أو إنستاباي؟',
    a: 'بمجرد تحويل المبلغ إلى رقم المحفظة أو معرف إنستاباي وإرسال الإيصال عبر واتساب، يتم التحقق وتفعيل الباقة على حسابك مباشرة.',
  },
  {
    q: 'ما هو نظام الدفع بالوحدة؟ وهل تظل الوحدة مفتوحة معي؟',
    a: 'نظام الدفع بالوحدة يتيح لك فتح وحدة دراسية واحدة مقابل 75 ج.م، وتظل مفتوحة بحسابك طوال الفصل الدراسي مع كامل ملخصاتها واختباراتها.',
  },
  {
    q: 'هل يمكنني الترقية من باقة الوحدة إلى باقة الترم لاحقاً؟',
    a: 'نعم، يمكنك في أي وقت دفع فارق الاشتراك والترقية لباقة الترم بالكامل والاستفادة من المراجعات ونماذج الامتحانات النهائية.',
  },
  {
    q: 'هل المحاضرة التجريبية الأولى مجانية حقاً؟',
    a: 'نعم، الدرس الأول في المنهج متاح مجاناً 100% لجميع الطلاب لمعاينة الشرح وطريقة التدريب العملي قبل الاشتراك.',
  },
];

export default function PricingPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'term' | 'unit'>('term');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubscribe = (plan: 'unit' | 'term') => {
    if (!isAuthenticated) {
      router.push('/login?next=/pricing');
      return;
    }
    setCheckoutOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body flex flex-col selection:bg-[var(--primary)] selection:text-white">
      <MarketingNavbar />

      <main className="flex-1 py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] mb-4">
              خطط دراسية واضحة
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading text-[var(--ink)] tracking-tight leading-tight mb-4">
              استثمر في تفوقك بثقة ووضوح
            </h1>
            <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
              اختر الخطة المناسبة لاحتياجاتك — ادفع بالوحدة الدراسية فقط أو اشترك في الترم كاملاً مع كامل المراجعات ونماذج الامتحانات.
            </p>

            {/* Toggle */}
            <div className="mt-8 inline-flex p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)]">
              <button
                type="button"
                onClick={() => setBillingCycle('term')}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  billingCycle === 'term'
                    ? 'bg-[var(--surface)] text-[var(--ink)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                الترم الكامل (أوفر)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('unit')}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors ${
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20">
            {/* Unit Plan */}
            <div
              className={`p-8 rounded-[24px] bg-[var(--surface)] border transition-all ${
                billingCycle === 'unit'
                  ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/10 shadow-md'
                  : 'border-[var(--line)] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-alt)] text-[var(--ink-muted)]">
                  مرونة تامة
                </span>
                <span className="text-xs text-[var(--ink-muted)]">تدفع لما تحتاجه فقط</span>
              </div>
              <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">الوحدة الدراسية</h2>
              <p className="text-sm text-[var(--ink-muted)] mb-6">
                مناسبة للتركيز على جزء محدد أو مذاكرة وحدة معينة قبل امتحانات الشهر.
              </p>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl font-bold font-heading text-[var(--ink)]">75</span>
                <span className="text-sm text-[var(--ink-muted)]">ج.م / للوحدة الواحدة</span>
              </div>
              <ul className="space-y-3 mb-8 text-sm">
                <li className="flex items-center gap-2.5 text-[var(--ink)]">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>جميع دروس الوحدة المحددة بالفيديو عالي الدقة</span>
                </li>
                <li className="flex items-center gap-2.5 text-[var(--ink)]">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>كتيب المفاهيم وملخصات PDF قابلة للطباعة</span>
                </li>
                <li className="flex items-center gap-2.5 text-[var(--ink)]">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>اختبار بعد كل درس + امتحان الوحدة الشامل</span>
                </li>
                <li className="flex items-center gap-2.5 text-[var(--ink-muted)]">
                  <X className="w-4 h-4 text-slate-300 shrink-0" />
                  <span className="line-through">مراجعات ليلة الامتحان ونماذج نصف العام</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => handleSubscribe('unit')}
                className="w-full py-3.5 px-6 rounded-[14px] font-semibold text-sm border border-[var(--line)] bg-[var(--bg-alt)] hover:bg-[var(--line)] text-[var(--ink)] transition-colors"
              >
                اختيار وحدة دراسية
              </button>
            </div>

            {/* Full Term Plan */}
            <div
              className={`p-8 rounded-[24px] bg-[var(--surface)] border transition-all relative ${
                billingCycle === 'term'
                  ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/20 shadow-lg'
                  : 'border-[var(--line)] shadow-xs'
              }`}
            >
              <div className="absolute -top-3.5 left-8 bg-[var(--primary)] text-white text-xs font-semibold px-3 py-1 rounded-full shadow-xs">
                الخيار الأكثر طلباً
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)]">
                  شامل كل شيء
                </span>
                <span className="text-xs text-[var(--gold)] font-medium">توفير أكثر من 30%</span>
              </div>
              <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">الترم الكامل VIP</h2>
              <p className="text-sm text-[var(--ink-muted)] mb-6">
                تجربة متكاملة تشمل المنهج النظري والعملي والمراجعات النهائية ونماذج الامتحانات.
              </p>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-4xl font-bold font-heading text-[var(--ink)]">220</span>
                <span className="text-sm text-[var(--ink-muted)]">ج.م / للفصل الدراسي كاملاً</span>
              </div>
              <ul className="space-y-3 mb-8 text-sm">
                <li className="flex items-center gap-2.5 text-[var(--ink)]">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>فتح كافة وحدات ودروس المنهج الدراسي</span>
                </li>
                <li className="flex items-center gap-2.5 text-[var(--ink)]">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>المسار العملي الكامل ومحرر Python داخل المتصفح</span>
                </li>
                <li className="flex items-center gap-2.5 text-[var(--ink)]">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>مراجعات ليلة الامتحان التراكمية ونماذج الوزارة</span>
                </li>
                <li className="flex items-center gap-2.5 text-[var(--ink)]">
                  <Check className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>تقارير تقدم دورية ودعم فني وأكاديمي متواصل</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => handleSubscribe('term')}
                className="w-full py-3.5 px-6 rounded-[14px] font-semibold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-xs transition-colors"
              >
                الاشتراك في الترم كاملاً
              </button>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="max-w-4xl mx-auto mb-20">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
                مقارنة المزايا بالتفصيل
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
                الأسئلة الشائعة حول الاشتراك والدفع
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
                      className="w-full py-4 px-6 text-right flex items-center justify-between gap-4 font-semibold text-[var(--ink)] text-sm focus:outline-none"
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
        onNavigate={path => router.push(path)}
      />
    </div>
  );
}
