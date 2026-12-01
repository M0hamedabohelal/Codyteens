import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export function FinalCtaSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-card bg-primary text-surface p-8 sm:p-14 text-center space-y-6 shadow-nile-2">
          <div className="max-w-[640px] mx-auto space-y-3">
            <h2 className="text-2xl sm:text-4xl font-title font-bold text-surface tracking-tight">
              ابدأ خطوتك الأولى نحو التفوّق الآن
            </h2>
            <p className="text-sm sm:text-base text-surface/85 leading-relaxed font-body">
              انضم لطلاب المرحلة الثانوية وابدأ دراسة أول درس تفاعلي ومحاكاة امتحان التابلت مجاناً وبكل ثقة.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/dashboard"
              prefetch={false}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-btn bg-surface hover:bg-bg text-primary font-title font-bold text-sm sm:text-base shadow-nile-1 hover:shadow-nile-2 transition-all cursor-pointer"
            >
              <span>ابدأ التعلم الآن مجاناً</span>
              <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCtaSection;
