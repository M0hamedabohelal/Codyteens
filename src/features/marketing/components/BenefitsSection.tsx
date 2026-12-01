import React from 'react';
import { Smartphone, ShieldCheck, Zap, Award } from 'lucide-react';

export function BenefitsSection() {
  const benefits = [
    {
      title: 'محاكاة كاملة للتابلت المدرسي',
      desc: 'واجهة امتحانات مطابقة 100% لنظام التابلت الوزاري لتعتاد على طريقة العرض وتوزيع الوقت قبل الامتحان الحقيقي.',
      icon: Smartphone,
    },
    {
      title: 'محتوى متوافق مع نواتج التعلم',
      desc: 'تم بناء وتدقيق كافة الأسئلة والشروحات وفق كتيب المفاهيم وأحدث مواصفات التقييم الرسمية لوزارة التربية والتعليم.',
      icon: ShieldCheck,
    },
    {
      title: 'محرر خفيف يعمل بدون إنترنت سريع',
      desc: 'تشغيل فوري للأكواد البرمجية وخوارزميات Python مباشرة في المتصفح دون استهلاك باقة الإنترنت.',
      icon: Zap,
    },
    {
      title: 'شهادة إتمام ومتابعة تقدم حقيقية',
      desc: 'تقارير أسبوعية تفصيلية توضح نقاط قوتك والمفاهيم التي تحتاج مراجعة إضافية مع مؤشر إنجاز دقيق.',
      icon: Award,
    },
  ];

  return (
    <section className="py-16 sm:py-20 border-t border-line/60 bg-bg-alt/30">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-[720px] mx-auto space-y-3">
          <span className="text-xs font-title font-semibold text-primary px-3.5 py-1 rounded-field bg-primary-soft">
            المزايا الأساسية
          </span>
          <h2 className="text-2xl sm:text-3xl font-title font-bold text-ink">
            مصممة خصيصاً لاحتياجات طالب الثانوي
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="bg-surface rounded-card p-6 border border-line shadow-nile-1 space-y-3.5 text-start"
              >
                <div className="w-10 h-10 rounded-field bg-bg-alt text-primary flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-title font-bold text-ink">
                  {b.title}
                </h3>
                <p className="text-xs text-ink-muted leading-[1.8]">
                  {b.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default BenefitsSection;
