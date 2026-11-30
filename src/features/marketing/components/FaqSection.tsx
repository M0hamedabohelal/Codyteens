'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'هل المنهج مطابق لقرارات وزارة التربية والتعليم للعام الدراسي الحالي؟',
      a: 'نعم، تم تدقيق كافة الدروس والشروحات والاختبارات لتتطابق بنسبة 100% مع نواتج التعلم الوزارية المقررة للصفين الأول والثاني الثانوي وكتيب المفاهيم المعتمد.',
    },
    {
      q: 'هل يمكنني كتابة وتشغيل كود Python من التابلت أو الموبايل؟',
      a: 'نعم بكل تأكيد! محرر الكود يعمل بالكامل داخل المتصفح، ولا يتطلب تنزيل أي تطبيقات أو برامج إضافية على جهازك.',
    },
    {
      q: 'ما هي طرق الدفع المتاحة للاشتراك في المنصة؟',
      a: 'نوفر الدفع السهل عبر المحافظ الإلكترونية مثل فودافون كاش وأورنج كاش واتصالات كاش، بالإضافة إلى البطاقات البنكية وميزة.',
    },
    {
      q: 'ما الذي يحصل عليه الطالب داخل كل درس ووحدة؟',
      a: 'يحتوي كل درس على محاور نواتج التعلم المعتمدة وبنك أسئلة تقييمي بتصحيح فوري، كما تتوفر أمثلة برمجية تفاعلية ومحرر كود متكامل في المسار العملي.',
    },
    {
      q: 'كيف تساعدني المنصة على الاستعداد لامتحان التابلت؟',
      a: 'تحتوي المنصة على بنك أسئلة إلكتروني يحاكي بيئة امتحان التابلت مع مؤقت زمني دقيق وتدريب عملي على اختيار الإجابات الصحيحة وحل المشكلات.',
    },
    {
      q: 'هل يستمر اشتراكي فعالاً حتى نهاية العام الدراسي؟',
      a: 'نعم، باقة الترم أو الوحدة المشتراة تظل متاحة لك ولحسابك طوال فترة العام الدراسي دون أي انقطاع.',
    },
  ];

  return (
    <section id="faq" className="py-16 sm:py-20 border-t border-line/60 bg-bg-alt/30">
      <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-title font-semibold text-primary px-3.5 py-1 rounded-field bg-primary-soft">
            الأسئلة الشائعة
          </span>
          <h2 className="text-2xl sm:text-3xl font-title font-bold text-ink">
            إجابات واضحة على كل ما قد يشغلك
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.q}
                className="bg-surface rounded-card border border-line overflow-hidden transition-all text-right"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-5 text-right font-title font-bold text-ink text-sm sm:text-base cursor-pointer hover:bg-bg-alt/50 transition-colors"
                >
                  <span className="flex-1 pr-1">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-ink-muted transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-ink-muted leading-[1.8] border-t border-line/40">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
