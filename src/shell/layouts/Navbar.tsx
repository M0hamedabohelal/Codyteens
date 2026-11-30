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
  LayoutDashboard,
} from 'lucide-react';

export interface NavbarProps {
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

interface NavItemConfig {
  href: string;
  label: string;
  mobileLabel?: string;
  exact?: boolean;
  isPlayground?: boolean;
}

const PUBLIC_NAV_ITEMS: readonly NavItemConfig[] = [
  { href: '/', label: 'الرئيسية', exact: true },
  { href: '/curriculum', label: 'المنهج', mobileLabel: 'المنهج النظري' },
  { href: '/programming', label: 'المسار العملي' },
  { href: '/playground', label: 'محرر الأكواد', mobileLabel: 'محرر الأكواد أونلاين', isPlayground: true },
  { href: '/pricing', label: 'الأسعار' },
];

const AUTH_NAV_ITEMS: readonly NavItemConfig[] = [
  { href: '/dashboard', label: 'نظرة عامة', mobileLabel: 'لوحة الطالب', exact: true },
  { href: '/curriculum', label: 'المنهج', mobileLabel: 'المنهج النظري' },
  { href: '/programming', label: 'المسار العملي' },
  { href: '/playground', label: 'محرر الأكواد', mobileLabel: 'محرر الأكواد أونلاين', isPlayground: true },
  { href: '/progress', label: 'الاختبارات', mobileLabel: 'التقدم والاختبارات' },
  { href: '/pricing', label: 'الاشتراك' },
];

function isNavbarItemActive(currentPath: string, item: NavItemConfig): boolean {
  if (item.exact) {
    if (item.href === '/') {
      return currentPath === '/' || currentPath === '' || currentPath === '/landing';
    }
    return currentPath === item.href;
  }
  return currentPath === item.href || currentPath.startsWith(`${item.href}/`);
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

  const desktopNavItems = showPublicNav ? PUBLIC_NAV_ITEMS : AUTH_NAV_ITEMS;
  const isAdminActive = currentPath === '/admin' || currentPath.startsWith('/admin/');

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--line)] shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16 sm:h-18">
          {/* Right: CodyTeens Logo & Slogan */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 me-1 sm:me-4 lg:me-8">
            <button
              onClick={() => handleLinkClick('/')}
              className="flex items-center gap-2 sm:gap-3 text-right focus:outline-none group cursor-pointer select-none"
              title="CodyTeens - منصة المتفوق"
            >
              <div className="relative w-9 h-9 sm:w-12 sm:h-12 rounded-full border-2 border-amber-400/80 shadow-md group-hover:scale-105 transition-all duration-300 flex items-center justify-center overflow-hidden shrink-0 bg-amber-50/80 dark:bg-[var(--surface)]">
                <Image
                  src="/logo-mascot-characters-v2.webp"
                  alt="CodyTeens Logo"
                  width={48}
                  height={48}
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <div className="text-right">
                <span className="text-base sm:text-xl lg:text-2xl font-bold text-[var(--ink)] tracking-tight font-heading group-hover:text-[var(--primary)] transition-colors leading-none block">
                  CodyTeens
                </span>
              </div>
            </button>
          </div>

          {/* Center Links */}
          <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-1 text-sm font-semibold text-[var(--ink-muted)] whitespace-nowrap">
            {desktopNavItems.map((item) => {
              const active = isNavbarItemActive(currentPath, item);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleLinkClick(item.href)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                      : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                  }`}
                >
                  {item.isPlayground && <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" />}
                  <span>{item.label}</span>
                </button>
              );
            })}

            {!showPublicNav && isAdmin && (
              <button
                type="button"
                onClick={() => handleLinkClick('/admin')}
                aria-current={isAdminActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border cursor-pointer whitespace-nowrap shrink-0 ${
                  isAdminActive
                    ? 'bg-[var(--primary)] text-white dark:text-slate-950 border-[var(--primary)]'
                    : 'text-[var(--primary)] bg-[var(--primary-soft)] hover:bg-[var(--primary)] hover:text-white dark:hover:text-slate-950 border-[var(--primary)]/30'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>لوحة الإدارة</span>
              </button>
            )}
          </nav>

          {/* Left Action Items */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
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
                  aria-label="ابدأ التعلم الآن"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-5 py-2 rounded-[14px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 font-bold text-xs shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  <span className="hidden sm:inline">ابدأ التعلم الآن</span>
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" aria-hidden="true" />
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
          <div className="space-y-1">
            {desktopNavItems.map((item) => {
              const active = isNavbarItemActive(currentPath, item);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleLinkClick(item.href)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center justify-between transition-colors border ${
                    active
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold border-[var(--primary)]/25'
                      : 'border-transparent hover:bg-[var(--bg-alt)] text-[var(--ink)]'
                  }`}
                >
                  <span>{item.mobileLabel ?? item.label}</span>
                  {item.isPlayground && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                        active
                          ? 'bg-[var(--surface)] text-[var(--primary)] border border-[var(--primary)]/20'
                          : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]'
                      }`}
                    >
                      IDE
                    </span>
                  )}
                </button>
              );
            })}

            {showPublicNav ? (
              <button
                type="button"
                onClick={() => handleLinkClick('/login')}
                aria-current={currentPath === '/login' ? 'page' : undefined}
                className={`w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
                  currentPath === '/login'
                    ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                    : 'text-[var(--primary)] hover:bg-[var(--primary-soft)]'
                }`}
              >
                تسجيل الدخول
              </button>
            ) : (
              <>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleLinkClick('/admin')}
                    aria-current={isAdminActive ? 'page' : undefined}
                    className={`w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors ${
                      isAdminActive
                        ? 'bg-[var(--primary)] text-white dark:text-slate-950 font-bold'
                        : 'text-[var(--primary)] hover:bg-[var(--primary-soft)]'
                    }`}
                  >
                    لوحة الإدارة
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-right px-4 py-2.5 rounded-xl font-semibold text-sm text-[var(--danger)] hover:bg-[var(--danger)]/10"
                >
                  تسجيل الخروج
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
