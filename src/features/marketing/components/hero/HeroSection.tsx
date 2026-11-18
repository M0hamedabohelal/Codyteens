import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, BookOpen, Code2, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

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

          {/* Left Column: Hero Illustration (7 columns) */}
          <div className="lg:col-span-7 relative flex items-center justify-center">
            {/* Ambient Glows */}
            <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-[var(--primary)]/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-72 h-72 rounded-full bg-[var(--accent)]/15 blur-3xl pointer-events-none" />

            {/* Image Card Container */}
            <div className="relative w-full max-w-2xl rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-2 sm:p-2.5 shadow-2xl overflow-hidden transition-all duration-300 hover:shadow-3xl">
              <div className="relative w-full aspect-[16/10] sm:aspect-[16/10.5] rounded-[22px] overflow-hidden bg-[var(--bg-alt)]">
                <Image
                  src="/hero-illustration.webp"
                  alt="طالب يدرس منهج الحاسب الآلي والبرمجة التفاعلية عبر منصة CodeWay"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 58vw, 680px"
                  className="object-cover object-center select-none"
                />
              </div>

              {/* Floating Pill: Official Ministry Curriculum */}
              <div className="hidden sm:flex absolute top-5 right-5 z-10 items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)]/95 backdrop-blur-md border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--ink)]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
                  منهج معتمد ومطابق لوزارة التربية والتعليم
                </span>
              </div>

              {/* Floating Pill: Practice & Simulation */}
              <div className="hidden sm:flex absolute bottom-5 left-5 z-10 items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--surface)]/95 backdrop-blur-md border border-[var(--line)] shadow-lg text-xs font-semibold text-[var(--ink)]">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>تدريب عملي ومحاكاة امتحان التابلت</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
