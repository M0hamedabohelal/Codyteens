import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, BookOpen, Code2, CheckCircle2 } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative pt-6 sm:pt-12 pb-16 sm:pb-24 overflow-hidden">
      {/* Background Subtle Ambient Aura & Grid */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-1/4 right-5% w-[500px] h-[500px] rounded-full bg-[var(--primary)]/10 blur-[100px] animate-soft-pulse" />
        <div className="absolute top-1/3 left-5% w-[450px] h-[450px] rounded-full bg-[var(--gold)]/10 blur-[110px] animate-soft-pulse [animation-delay:2.5s]" />
        {/* Subtle grid texture for eye-pleasing depth */}
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
          style={{
            backgroundImage: `radial-gradient(var(--ink) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Right Column: Hero Copy & Actions (6 columns) */}
          <div className="lg:col-span-6 space-y-6 text-right order-2 lg:order-1">
            {/* Eyebrow Label */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-heading text-xs font-semibold border border-[var(--primary)]/15">
              <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
              <span>منصة الثانوية العامة — شرح · تطبيق · متابعة</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-heading font-bold text-[var(--ink)] leading-[1.3]">
              <span className="block">من الفهم إلى التفوق…</span>
              <span className="block mt-2 text-[var(--primary)] whitespace-nowrap">
                خطوة واحدة كل يوم.
              </span>
            </h1>

            {/* Subtitle - Simple & Punchy (No wordy clutter) */}
            <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-[1.7] max-w-[48ch] font-body">
              كل اللي محتاجه في مادة الحاسب الآلي: شرح مبسط لكل درس، كتابة كود عملي، وامتحانات تابلت بتصحيح فوري.
            </p>

            {/* 3 Quick Visual Summary Chips */}
            <div className="grid grid-cols-3 gap-2.5 pt-1 max-w-md">
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-right transition-transform hover:scale-[1.02]">
                <span className="text-lg block mb-0.5">🎬</span>
                <span className="text-xs font-bold text-[var(--ink)] block font-heading">شرح مبسط</span>
                <span className="text-[10px] text-[var(--ink-muted)]">فيديوهات قصيرة</span>
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-right transition-transform hover:scale-[1.02]">
                <span className="text-lg block mb-0.5">💻</span>
                <span className="text-xs font-bold text-[var(--ink)] block font-heading">محرر كود</span>
                <span className="text-[10px] text-[var(--ink-muted)]">تطبيق بايثون</span>
              </div>
              <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-400/25 text-right transition-transform hover:scale-[1.02]">
                <span className="text-lg block mb-0.5">📱</span>
                <span className="text-xs font-bold text-[var(--ink)] block font-heading">امتحان تابلت</span>
                <span className="text-[10px] text-[var(--ink-muted)]">محاكاة حقيقية</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/curriculum"
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[14px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-heading font-semibold text-base transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer select-none"
              >
                <span>ابدأ التعلم مجاناً</span>
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
              </Link>

              <Link
                href="/programming"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[14px] bg-[var(--surface)] hover:bg-[var(--bg-alt)] text-[var(--ink)] font-heading font-semibold text-base border border-[var(--line)] hover:border-[var(--line)]/80 transition-all duration-200 hover:-translate-y-0.5 shadow-xs cursor-pointer select-none"
              >
                <span>المسار العملي</span>
              </Link>
            </div>

            {/* Quiet Trust Line */}
            <div className="pt-4 flex flex-wrap items-center gap-4 text-xs font-heading text-[var(--ink-muted)] border-t border-[var(--line)]/60">
              <div className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-[var(--primary)]" />
                <span>منهج معتمد</span>
              </div>
              <span className="text-[var(--line)]">•</span>
              <div className="flex items-center gap-1.5 font-medium">
                <Code2 className="w-4 h-4 text-[var(--accent)]" />
                <span>محرر كود بالمتصفح</span>
              </div>
              <span className="text-[var(--line)]">•</span>
              <div className="flex items-center gap-1.5 font-medium">
                <BookOpen className="w-4 h-4 text-[var(--gold)]" />
                <span>متابعة تقدم حقيقية</span>
              </div>
            </div>
          </div>

          {/* Left Column: Visual Scene & Animated Badges (6 columns) */}
          <div className="lg:col-span-6 relative flex items-center justify-center order-1 lg:order-2">
            
            {/* Soft Ambient Radial Behind the Card */}
            <div className="absolute -inset-4 bg-gradient-to-tr from-[var(--primary)]/15 via-transparent to-[var(--gold)]/10 rounded-[36px] blur-2xl pointer-events-none -z-10" />

            {/* Main Image Frame */}
            <div className="relative w-full max-w-xl rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-2 sm:p-2.5 shadow-2xl shadow-emerald-950/10 transition-all duration-300 hover:shadow-3xl group">
              <div className="relative w-full aspect-[16/10.5] sm:aspect-[16/10] rounded-[22px] overflow-hidden bg-[var(--bg-alt)]">
                <Image
                  src="/hero-cartoon.jpg"
                  alt="طلاب الثانوية العامة يتعلمون البرمجة والمنهج الدراسي مع كودي على منصة CodyTeens"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
                  className="object-cover object-center select-none transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;
