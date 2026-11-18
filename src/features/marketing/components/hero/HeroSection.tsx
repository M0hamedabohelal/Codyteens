import React from 'react';
import Link from 'next/link';
import { HeroShowcase } from './HeroShowcase';
import { ArrowLeft, BookOpen, Code2, CheckCircle2 } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative pt-6 sm:pt-10 pb-16 sm:pb-24 overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Right Column: Hero Copy & Actions (5 columns) */}
          <div className="lg:col-span-5 space-y-6 text-right">
            {/* Eyebrow Label */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-heading text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[var(--primary)]" />
              <span>منصة الثانوية العامة — شرح، تدريب، متابعة</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-heading font-bold text-[var(--ink)] tracking-tight leading-[1.2]">
              من الفهم إلى التفوق…
              <span className="block mt-1.5 text-[var(--primary)]">
                خطوة واحدة كل يوم.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-[1.8] max-w-[68ch]">
              منهج منظّم لطلاب الصفين الأول والثاني الثانوي، شرح مبسّط، تدريب عملي بكتابة الكود، واختبارات تحاكي امتحان التابلت المدرسي — في مكان واحد هادئ ومنظّم.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/curriculum"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[14px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading font-semibold text-base transition-colors shadow-xs hover:shadow-md cursor-pointer select-none"
              >
                <span>ابدأ التعلم مجاناً</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </Link>

              <Link
                href="/programming"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[14px] bg-[var(--surface)] hover:bg-[var(--bg-alt)] text-[var(--ink)] font-heading font-semibold text-base border border-[var(--line)] transition-colors cursor-pointer select-none"
              >
                <span>المسار العملي</span>
              </Link>
            </div>

            {/* Quiet Trust Line */}
            <div className="pt-3 flex flex-wrap items-center gap-4 text-xs font-heading text-[var(--ink-muted)] border-t border-[var(--line)]/60">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[var(--primary)]" />
                <span>منهج معتمد</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[var(--accent)]" />
                <span>محرر كود بالمتصفح</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[var(--gold)]" />
                <span>متابعة تقدم حقيقية</span>
              </div>
            </div>
          </div>

          {/* Left Column: Interactive Platform Showcase (7 columns) */}
          <div className="lg:col-span-7 relative flex items-center justify-center">
            <HeroShowcase />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
