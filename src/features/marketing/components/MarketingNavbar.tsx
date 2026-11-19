'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/features/auth';
import { ArrowLeft, User, Menu, X, Sparkles } from 'lucide-react';

export function MarketingNavbar() {
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--surface)]/95 dark:bg-[#0E1713]/95 backdrop-blur-md border-b border-[var(--line)] shadow-xs py-2.5'
          : 'bg-[var(--surface)]/80 dark:bg-[#0E1713]/80 backdrop-blur-xs border-b border-[var(--line)]/50 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          
          {/* 1. Right Side: Brand Logo & Title with Guaranteed Buffer */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 group select-none shrink-0 me-3 lg:me-5 xl:me-8 focus:outline-none"
            title="CodyTeens - منصة المتفوق"
          >
            {/* Mascot Badge with Golden Ring */}
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400/80 shadow-md shadow-amber-500/10 group-hover:scale-105 group-hover:border-amber-400 group-hover:shadow-amber-400/25 transition-all duration-300 flex items-center justify-center overflow-hidden shrink-0 bg-amber-50/80 dark:bg-slate-900">
              <Image
                src="/logo-mascot-characters-v2.png"
                alt="CodyTeens Mascot Logo"
                width={48}
                height={48}
                className="w-full h-full object-contain p-0.5"
                priority
              />
            </div>

            {/* Brand Titles */}
            <div className="text-right">
              <span className="text-xl sm:text-2xl font-heading font-black text-[var(--ink)] tracking-tight group-hover:text-[var(--primary)] transition-colors leading-none block">
                CodyTeens
              </span>
              <span className="text-[11px] font-heading font-medium text-[var(--ink-muted)] block mt-0.5 tracking-wide">
                منصة المتفوق التعليمية
              </span>
            </div>
          </Link>

          {/* 2. Center: Compact Pill-Style Navigation Links (Single Line) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs xl:text-[13px] font-heading font-semibold text-[var(--ink-muted)] whitespace-nowrap">
            <Link
              href="/curriculum"
              className="px-3 py-1.5 rounded-xl hover:text-[var(--primary)] hover:bg-[var(--primary)]/8 transition-all whitespace-nowrap shrink-0"
            >
              المنهج
            </Link>
            <Link
              href="/programming"
              className="px-3 py-1.5 rounded-xl hover:text-[var(--primary)] hover:bg-[var(--primary)]/8 transition-all whitespace-nowrap shrink-0"
            >
              المسار العملي
            </Link>
            <Link
              href="/playground"
              className="px-3 py-1.5 rounded-xl text-[var(--primary)] bg-[var(--primary)]/8 hover:bg-[var(--primary)]/15 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>محرر الأكواد</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-[var(--primary)]/15 text-[var(--primary)] font-mono font-bold">
                IDE
              </span>
            </Link>
            <Link
              href="/pricing"
              className="px-3 py-1.5 rounded-xl hover:text-[var(--primary)] hover:bg-[var(--primary)]/8 transition-all whitespace-nowrap shrink-0"
            >
              الباقات
            </Link>
            <Link
              href="/#faq"
              className="px-3 py-1.5 rounded-xl hover:text-[var(--primary)] hover:bg-[var(--primary)]/8 transition-all whitespace-nowrap shrink-0"
            >
              الأسئلة الشائعة
            </Link>
          </nav>

          {/* 3. Left Side: Actions (Login / Signup / Dashboard) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-emerald-950/20 whitespace-nowrap shrink-0"
              >
                <span>لوحة الطالب</span>
                <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-heading font-bold text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <User className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>تسجيل الدخول</span>
                </Link>

                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-emerald-950/20 cursor-pointer select-none whitespace-nowrap shrink-0"
                >
                  <span>إنشاء حساب</span>
                  <ArrowLeft className="w-4 h-4 rtl:rotate-0" />
                </Link>
              </>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl lg:hidden text-[var(--ink)] hover:bg-[var(--bg-alt)] border border-[var(--line)] transition-colors cursor-pointer"
              aria-label="القائمة الرئيسية"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 p-4 bg-[var(--surface)] rounded-2xl border border-[var(--line)] shadow-xl space-y-2 font-heading text-xs sm:text-sm animate-in fade-in zoom-in-95">
            <Link
              href="/curriculum"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)] transition-colors"
            >
              المنهج الدراسي
            </Link>
            <Link
              href="/programming"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)] transition-colors"
            >
              المسار العملي
            </Link>
            <Link
              href="/playground"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-[var(--primary)] font-bold bg-[var(--primary)]/10"
            >
              محرر الأكواد أونلاين (IDE)
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)] transition-colors"
            >
              باقات الاشتراك
            </Link>
            <Link
              href="/#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)] transition-colors"
            >
              الأسئلة الشائعة
            </Link>
            <div className="pt-2 border-t border-[var(--line)] flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl border border-[var(--line)] text-[var(--ink)] font-bold"
              >
                تسجيل الدخول
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-[var(--primary)] text-white font-bold shadow-xs"
              >
                إنشاء حساب جديد
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default MarketingNavbar;
