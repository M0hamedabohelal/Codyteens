'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/features/auth';
import { ArrowLeft, User, Menu, X } from 'lucide-react';

export function MarketingNavbar() {
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'bg-surface/95 backdrop-blur-md border-b border-line shadow-nile-1 py-3'
          : 'bg-transparent py-4 sm:py-5'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Right: CodeWay Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-8 h-8 rounded-field bg-primary text-surface flex items-center justify-center font-mono font-bold text-sm shadow-nile-1 group-hover:bg-primary-hover transition-colors">
              &lt;/&gt;
            </span>
            <div className="text-right">
              <span className="text-xl font-title font-bold text-ink tracking-tight block leading-none">
                CodeWay
              </span>
              <span className="text-[10px] font-title text-ink-muted">منصة المتفوق</span>
            </div>
          </Link>

          {/* Center: Clean Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-title font-medium text-ink-muted">
            <Link href="/curriculum" className="hover:text-primary transition-colors">
              المنهج الدراسي
            </Link>
            <Link href="/programming" className="hover:text-primary transition-colors">
              المسار العملي
            </Link>
            <Link href="/pricing" className="hover:text-primary transition-colors">
              باقات الاشتراك
            </Link>
            <Link href="/#faq" className="hover:text-primary transition-colors">
              الأسئلة الشائعة
            </Link>
          </nav>

          {/* Left: Actions */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-btn bg-primary hover:bg-primary-hover text-surface font-title font-semibold text-xs sm:text-sm transition-colors shadow-nile-1"
              >
                <span>لوحة الطالب</span>
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-surface hover:bg-bg-alt text-ink font-title font-semibold text-xs sm:text-sm border border-line transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-primary" />
                  <span>تسجيل الدخول</span>
                </Link>

                <Link
                  href="/curriculum"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-btn bg-primary hover:bg-primary-hover text-surface font-title font-semibold text-xs sm:text-sm transition-colors shadow-nile-1 cursor-pointer select-none"
                >
                  <span>ابدأ التعلم</span>
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                </Link>
              </>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-field md:hidden text-ink hover:bg-bg-alt border border-line"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 p-4 bg-surface rounded-card border border-line shadow-nile-2 space-y-3 font-title text-sm">
            <Link
              href="/curriculum"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-ink hover:text-primary border-b border-line/60"
            >
              المنهج الدراسي
            </Link>
            <Link
              href="/programming"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-ink hover:text-primary border-b border-line/60"
            >
              المسار العملي
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-ink hover:text-primary border-b border-line/60"
            >
              باقات الاشتراك
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-primary font-semibold"
            >
              تسجيل الدخول
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default MarketingNavbar;
