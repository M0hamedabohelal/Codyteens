'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth';
import { ThemeToggle } from './ThemeToggle';
import { NotificationPopover } from './NotificationPopover';
import {
  Code2,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  User,
  ArrowLeft,
  Settings,
  CreditCard,
  BookOpen,
  LayoutDashboard,
  CheckCircle2,
} from 'lucide-react';

export interface NavbarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath: propCurrentPath,
  onNavigate: propOnNavigate,
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const currentPath = propCurrentPath ?? pathname ?? '/';
  const handleNavigate = propOnNavigate ?? ((path: string) => router.push(path));

  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isLandingPage = currentPath === '/' || currentPath === '' || currentPath === '/landing';
  const showPublicNav = !isAuthenticated || isLandingPage;

  const handleLinkClick = (path: string) => {
    handleNavigate(path);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    handleNavigate('/');
  };

  const handleStartLearning = () => {
    setMobileMenuOpen(false);
    if (isAuthenticated) {
      handleNavigate('/dashboard');
    } else {
      handleNavigate('/login');
    }
  };

  const isDashboardActive = currentPath === '/dashboard';
  const isCurriculumActive = currentPath.startsWith('/curriculum');
  const isProgrammingActive = currentPath.startsWith('/programming');
  const isPlaygroundActive = currentPath === '/playground';
  const isProgressActive = currentPath === '/progress';
  const isPricingActive = currentPath === '/pricing';

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--line)] shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Right: CodyTeens Logo & Slogan */}
          <div className="flex items-center gap-3 shrink-0 me-4 lg:me-8">
            <button
              onClick={() => handleLinkClick('/')}
              className="flex items-center gap-3 text-right focus:outline-none group cursor-pointer select-none"
              title="CodyTeens - منصة المتفوق"
            >
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400/80 shadow-md group-hover:scale-105 transition-all duration-300 flex items-center justify-center overflow-hidden shrink-0 bg-amber-50/80 dark:bg-slate-900">
                <Image
                  src="/logo-mascot-characters-v2.png"
                  alt="CodyTeens Logo"
                  width={48}
                  height={48}
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <div className="text-right">
                <span className="text-xl sm:text-2xl font-bold text-[var(--ink)] tracking-tight font-heading group-hover:text-[var(--primary)] transition-colors leading-none block">
                  CodyTeens
                </span>
                <span className="text-[10px] text-[var(--ink-muted)] font-medium block mt-0.5">منصة المتفوق التعليمية</span>
              </div>
            </button>
          </div>

          {/* Center Links */}
          {showPublicNav ? (
            <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold text-[var(--ink-muted)] whitespace-nowrap">
              <button
                type="button"
                onClick={() => handleLinkClick('/')}
                className={`px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isLandingPage
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>الرئيسية</span>
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('/curriculum')}
                className="px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer hover:text-[var(--ink)] hover:bg-[var(--bg-alt)] whitespace-nowrap shrink-0"
              >
                <span>المنهج</span>
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('/programming')}
                className="px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer hover:text-[var(--ink)] hover:bg-[var(--bg-alt)] whitespace-nowrap shrink-0"
              >
                <span>المسار العملي</span>
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('/playground')}
                className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isPlaygroundActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>محرر الأكواد</span>
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('/pricing')}
                className={`px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isPricingActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>الأسعار</span>
              </button>
            </nav>
          ) : (
            <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold text-[var(--ink-muted)] whitespace-nowrap">
              <button
                onClick={() => handleLinkClick('/dashboard')}
                className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isDashboardActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>نظرة عامة</span>
              </button>

              <button
                onClick={() => handleLinkClick('/curriculum')}
                className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isCurriculumActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>المنهج</span>
              </button>

              <button
                onClick={() => handleLinkClick('/programming')}
                className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isProgrammingActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>المسار العملي</span>
              </button>

              <button
                onClick={() => handleLinkClick('/playground')}
                className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isPlaygroundActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>محرر الأكواد</span>
              </button>

              <button
                onClick={() => handleLinkClick('/progress')}
                className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isProgressActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>الاختبارات</span>
              </button>

              <button
                onClick={() => handleLinkClick('/pricing')}
                className={`px-3 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isPricingActive
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                    : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <span>الاشتراك</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleLinkClick('/admin')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border ${
                    currentPath.startsWith('/admin')
                      ? 'bg-[var(--primary)] text-white dark:text-slate-950 border-[var(--primary)]'
                      : 'text-[var(--primary)] bg-[var(--primary-soft)] hover:bg-[var(--primary)] hover:text-white dark:hover:text-slate-950 border-[var(--primary)]/30'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>لوحة الإدارة</span>
                </button>
              )}
            </nav>
          )}

          {/* Left Action Items */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <NotificationPopover onNavigate={handleLinkClick} />

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="p-1 rounded-xl border border-[var(--line)] hover:border-[var(--primary)] bg-[var(--surface)] transition-colors cursor-pointer flex items-center gap-2"
                  title={user?.name}
                >
                  <div className="w-8 h-8 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center text-xs font-bold font-mono">
                    {user?.role === 'admin' ? 'أدمن' : (user?.name ? user.name.charAt(0) : 'ط')}
                  </div>
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute left-0 right-auto mt-2.5 w-64 bg-[var(--surface)] rounded-[20px] shadow-2xl border border-[var(--line)] p-2 z-50 text-right font-body animate-fade-in"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="p-3 border-b border-[var(--line)] mb-1">
                      <p className="text-xs font-bold text-[var(--ink)]">{user?.name}</p>
                      <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 truncate">{user?.email}</p>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => handleLinkClick('/dashboard')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[var(--primary)]" />
                        <span>لوحة التحكم</span>
                      </button>
                      <button
                        onClick={() => handleLinkClick('/pricing')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4 text-[var(--primary)]" />
                        <span>الاشتراكات والأسعار</span>
                      </button>
                      <button
                        onClick={() => handleLinkClick('/settings')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                      >
                        <Settings className="w-4 h-4" />
                        <span>الإعدادات</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>تسجيل الخروج</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleLinkClick('/login')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-[14px] bg-[var(--bg-alt)] hover:bg-[var(--line)] text-[var(--ink)] font-semibold text-xs border border-[var(--line)] transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>تسجيل الدخول</span>
                </button>

                <button
                  onClick={handleStartLearning}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-[14px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 font-bold text-xs shadow-xs transition-colors cursor-pointer"
                >
                  <span>ابدأ التعلم الآن</span>
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                </button>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[var(--ink-muted)] hover:bg-[var(--bg-alt)] lg:hidden border border-[var(--line)]"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[var(--line)] bg-[var(--surface)] px-4 pt-3 pb-6 space-y-2 shadow-lg">
          {showPublicNav ? (
            <div className="space-y-1">
              <button
                onClick={() => handleLinkClick('/')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                الرئيسية
              </button>
              <button
                onClick={() => handleLinkClick('/curriculum')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                المنهج النظري
              </button>
              <button
                onClick={() => handleLinkClick('/programming')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                المسار العملي
              </button>
              <button
                onClick={() => handleLinkClick('/playground')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)] flex items-center justify-between"
              >
                <span>محرر الأكواد أونلاين</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] font-mono">IDE</span>
              </button>
              <button
                onClick={() => handleLinkClick('/pricing')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                الأسعار
              </button>
              <button
                onClick={() => handleLinkClick('/login')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm text-[var(--primary)] hover:bg-[var(--primary-soft)]"
              >
                تسجيل الدخول
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              <button
                onClick={() => handleLinkClick('/dashboard')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                لوحة الطالب
              </button>
              <button
                onClick={() => handleLinkClick('/curriculum')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                المنهج النظري
              </button>
              <button
                onClick={() => handleLinkClick('/programming')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                المسار العملي
              </button>
              <button
                onClick={() => handleLinkClick('/playground')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)] flex items-center justify-between"
              >
                <span>محرر الأكواد أونلاين</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)] font-mono">IDE</span>
              </button>
              <button
                onClick={() => handleLinkClick('/progress')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                التقدم والاختبارات
              </button>
              <button
                onClick={() => handleLinkClick('/pricing')}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-[var(--bg-alt)] text-[var(--ink)]"
              >
                الاشتراك
              </button>
              {isAdmin && (
                <button
                  onClick={() => handleLinkClick('/admin')}
                  className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm text-[var(--primary)] hover:bg-[var(--primary-soft)]"
                >
                  لوحة الإدارة
                </button>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm text-[var(--danger)] hover:bg-[var(--danger)]/10"
              >
                تسجيل الخروج
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
