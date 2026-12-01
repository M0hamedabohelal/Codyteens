'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth';
import { ThemeToggle } from '@/shell/layouts/ThemeToggle';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  Code2,
  CreditCard,
  HelpCircle,
  Menu,
  Terminal,
  User,
  X,
  LayoutDashboard,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface NavLinkItem {
  href: string;
  label: string;
  mobileLabel: string;
  subtitle: string;
  badge?: string;
  icon: LucideIcon;
  iconTone: string;
}

const MARKETING_NAV_LINKS: readonly NavLinkItem[] = [
  {
    href: '/curriculum',
    label: 'المنهج',
    mobileLabel: 'المنهج الدراسي',
    subtitle: 'دروس ونواتج التعلم',
    icon: BookOpen,
    iconTone: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
  {
    href: '/programming',
    label: 'المسار العملي',
    mobileLabel: 'المسار العملي',
    subtitle: 'تطبيق Python و JS',
    icon: Code2,
    iconTone: 'bg-sky-500/12 text-sky-700 dark:text-sky-300',
  },
  {
    href: '/playground',
    label: 'محرر الأكواد',
    mobileLabel: 'محرر الأكواد أونلاين',
    subtitle: 'كتابة وتشغيل الكود بالمتصفح',
    badge: 'IDE',
    icon: Terminal,
    iconTone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  {
    href: '/pricing',
    label: 'الباقات',
    mobileLabel: 'باقات الاشتراك',
    subtitle: 'خطط الوحدات والمنهج',
    icon: CreditCard,
    iconTone: 'bg-teal-500/12 text-teal-700 dark:text-teal-300',
  },
  {
    href: '/#faq',
    label: 'الأسئلة الشائعة',
    mobileLabel: 'الأسئلة الشائعة',
    subtitle: 'أجوبة سريعة للطلاب',
    icon: HelpCircle,
    iconTone: 'bg-purple-500/12 text-purple-700 dark:text-purple-300',
  },
];

function isRouteActive(pathname: string | null, href: string, activeHash: string): boolean {
  if (!pathname) return false;
  if (href === '/#faq') {
    return pathname === '/' && activeHash === '#faq';
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MarketingNavbar() {
  const { isAuthenticated } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('');

  useEffect(() => {
    const syncHash = () => setActiveHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--surface)]/95 dark:bg-[#0E1713]/95 backdrop-blur-md border-b border-[var(--line)] shadow-xs py-2'
          : 'bg-[var(--surface)]/85 dark:bg-[#0E1713]/85 backdrop-blur-sm border-b border-[var(--line)]/60 py-2.5 sm:py-3'
      }`}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 md:gap-3 h-13 sm:h-14">
          {/* 1. Right Side: Brand Logo & Title */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 group select-none shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/35 rounded-xl p-0.5"
            title="CodyTeens - منصة المتفوق"
          >
            {/* Mascot Badge with Golden Ring */}
            <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 border-amber-400/80 shadow-sm shadow-amber-500/10 group-hover:scale-105 group-hover:border-amber-400 group-hover:shadow-amber-400/25 transition-all duration-300 flex items-center justify-center overflow-hidden shrink-0 bg-amber-50/80 dark:bg-[var(--surface)]">
              <Image
                src="/logo-mascot-characters-v2.webp"
                alt="CodyTeens Mascot Logo"
                width={44}
                height={44}
                className="w-full h-full object-contain p-0.5"
              />
            </div>

            {/* Brand Title */}
            <div className="text-right">
              <span className="text-base sm:text-xl lg:text-2xl font-heading font-black text-[var(--ink)] tracking-tight group-hover:text-[var(--primary)] transition-colors leading-none block">
                CodyTeens
              </span>
            </div>
          </Link>

          {/* 2. Center: Frosted Capsule Navigation Bar (lg+) */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[var(--bg-alt)]/75 dark:bg-white/[0.04] border border-[var(--line)]/80 text-xs xl:text-[13px] font-heading font-semibold text-[var(--ink-muted)] whitespace-nowrap"
          >
            {MARKETING_NAV_LINKS.map((item) => {
              const active = isRouteActive(pathname, item.href, activeHash);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={false}
                  onClick={() => setActiveHash(item.href === '/#faq' ? '#faq' : '')}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 xl:px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)] shadow-2xs border-[var(--primary)]/25 font-bold'
                      : 'border-transparent hover:bg-[var(--surface)]/80 hover:text-[var(--primary)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded-md font-mono font-bold ${
                        active
                          ? 'bg-[var(--primary)]/15 text-[var(--primary)]'
                          : 'bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--line)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 3. Left Side: Theme Toggle, Auth Actions & Menu Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                prefetch={false}
                aria-label="لوحة الطالب"
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white dark:text-slate-950 font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-emerald-950/20 whitespace-nowrap shrink-0"
              >
                <LayoutDashboard className="w-4 h-4 sm:hidden" aria-hidden="true" />
                <span className="hidden sm:inline">لوحة الطالب</span>
                <ArrowLeft className="hidden sm:inline w-4 h-4 rtl:rotate-0" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  prefetch={false}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 rounded-xl text-xs xl:text-[13px] font-heading font-bold text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)]/80 border border-transparent hover:border-[var(--line)]/70 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <User className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>تسجيل الدخول</span>
                </Link>

                <Link
                  href="/signup"
                  prefetch={false}
                  aria-label="إنشاء حساب"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white dark:text-slate-950 font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-emerald-950/20 cursor-pointer select-none whitespace-nowrap shrink-0"
                >
                  <User className="w-4 h-4 sm:hidden" aria-hidden="true" />
                  <span className="hidden sm:inline">إنشاء حساب</span>
                  <ArrowLeft className="hidden sm:inline w-4 h-4 rtl:rotate-0" aria-hidden="true" />
                </Link>
              </>
            )}

            {/* Mobile & Tablet Hamburger Toggle (< lg) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة الرئيسية' : 'فتح القائمة الرئيسية'}
              className={`p-2 rounded-xl lg:hidden border transition-all cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--primary)]/50 ${
                mobileMenuOpen
                  ? 'bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/30 shadow-2xs'
                  : 'text-[var(--ink)] bg-[var(--bg-alt)]/60 hover:bg-[var(--bg-alt)] border-[var(--line)]'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Dropdown Drawer (< lg) */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 p-3 sm:p-3.5 bg-[var(--surface)]/95 dark:bg-[#0F1B17]/95 backdrop-blur-xl rounded-2xl border border-[var(--line)] shadow-2xl shadow-emerald-950/10 space-y-2 font-heading animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MARKETING_NAV_LINKS.map((item, idx) => {
                const active = isRouteActive(pathname, item.href, activeHash);
                const Icon = item.icon;
                const isLastOdd = idx === MARKETING_NAV_LINKS.length - 1 && MARKETING_NAV_LINKS.length % 2 === 1;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    onClick={() => {
                      setActiveHash(item.href === '/#faq' ? '#faq' : '');
                      setMobileMenuOpen(false);
                    }}
                    aria-current={active ? 'page' : undefined}
                    className={`group flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                      isLastOdd ? 'sm:col-span-2' : ''
                    } ${
                      active
                        ? 'bg-[var(--primary)]/10 border-[var(--primary)]/30 text-[var(--primary)] shadow-2xs'
                        : 'bg-[var(--bg-alt)]/65 hover:bg-[var(--primary-soft)]/40 border-[var(--line)]/55 hover:border-[var(--primary)]/25 text-[var(--ink)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.iconTone}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 text-right">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-[13px] font-bold truncate">
                            {item.mobileLabel}
                          </span>
                          {item.badge && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded-md font-mono font-bold bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--line)]">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span className="text-[10.5px] text-[var(--ink-muted)] block truncate mt-0.5 font-body">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-[var(--ink-muted)] shrink-0 transition-transform group-hover:-translate-x-0.5 group-hover:text-[var(--primary)]" />
                  </Link>
                );
              })}
            </div>

            {!isAuthenticated && (
              <div className="sm:hidden pt-2 mt-1 border-t border-[var(--line)]/80 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  prefetch={false}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 px-3 rounded-xl border border-[var(--line)] bg-[var(--bg-alt)]/50 hover:bg-[var(--bg-alt)] text-[var(--ink)] text-xs font-bold transition-colors"
                >
                  تسجيل الدخول
                </Link>
                <Link
                  href="/signup"
                  prefetch={false}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 px-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 text-xs font-bold shadow-xs transition-colors"
                >
                  إنشاء حساب جديد
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default MarketingNavbar;
