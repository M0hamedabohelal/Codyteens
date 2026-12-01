'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth';
import { ThemeToggle } from './ThemeToggle';
import { NotificationPopover } from './NotificationPopover';
import { NavMobileDrawer } from './NavMobileDrawer';
import {
  AUTH_NAV_ITEMS,
  MARKETING_NAV_LINKS,
  PUBLIC_NAV_ITEMS,
  isMarketingRouteActive,
  isNavbarItemActive,
} from './navConfig';
import {
  ArrowLeft,
  Code2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';

export interface NavbarProps {
  variant?: 'app' | 'marketing';
  currentPath?: string;
  onNavigate?: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  variant = 'app',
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
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState('');

  useEffect(() => {
    if (variant !== 'marketing') return;
    const syncHash = () => setActiveHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname, variant]);

  useEffect(() => {
    if (variant !== 'marketing') return;
    const handleScroll = () => setScrolled(window.scrollY > 15);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [variant]);

  useEffect(() => {
    if (!mobileMenuOpen && !userDropdownOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, userDropdownOpen]);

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

  const isMarketing = variant === 'marketing';
  const isLandingPage = currentPath === '/' || currentPath === '' || currentPath === '/landing';
  const showPublicNav = !isAuthenticated || isLandingPage;
  const desktopNavItems = showPublicNav ? PUBLIC_NAV_ITEMS : AUTH_NAV_ITEMS;
  const isAdminActive = currentPath === '/admin' || currentPath.startsWith('/admin/');

  const headerClass = isMarketing
    ? `sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--surface)]/95 dark:bg-[#0E1713]/95 backdrop-blur-md border-b border-[var(--line)] shadow-xs'
          : 'bg-[var(--surface)]/85 dark:bg-[#0E1713]/85 backdrop-blur-sm border-b border-[var(--line)]/60'
      }`
    : 'sticky top-0 z-40 bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--line)] shadow-xs transition-colors duration-200';

  const brandBadge = (
    <>
      <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 border-amber-400/80 shadow-sm group-hover:scale-105 transition-all duration-300 flex items-center justify-center overflow-hidden shrink-0 bg-amber-50/80 dark:bg-[var(--surface)]">
        <Image
          src="/logo-mascot-characters-v2.webp"
          alt="شعار CodyTeens"
          width={44}
          height={44}
          className="w-full h-full object-contain p-0.5"
        />
      </div>
      <div className="text-start">
        <span className="text-base sm:text-xl lg:text-2xl font-bold text-[var(--ink)] tracking-tight font-heading group-hover:text-[var(--primary)] transition-colors leading-none block">
          CodyTeens
        </span>
      </div>
    </>
  );

  return (
    <header className={headerClass}>
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-16 sm:h-[72px]">
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 me-1 sm:me-4 lg:me-8">
            {isMarketing ? (
              <Link
                href="/"
                className="flex items-center gap-2 sm:gap-2.5 group select-none shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded-xl p-0.5"
                title="CodyTeens - منصة المتفوق"
              >
                {brandBadge}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('/')}
                className="flex items-center gap-2 sm:gap-3 text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 rounded-xl p-0.5 group cursor-pointer select-none"
                title="CodyTeens - منصة المتفوق"
              >
                {brandBadge}
              </button>
            )}
          </div>

          {isMarketing ? (
            <nav
              aria-label="التنقل الرئيسي"
              className="hidden lg:flex items-center gap-1 p-1 rounded-2xl bg-[var(--bg-alt)]/75 dark:bg-white/[0.04] border border-[var(--line)]/80 text-xs xl:text-[13px] font-heading font-semibold text-[var(--ink-muted)] whitespace-nowrap"
            >
              {MARKETING_NAV_LINKS.map((item) => {
                const active = isMarketingRouteActive(pathname, item.href, activeHash);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    onClick={() => setActiveHash(item.href === '/#faq' ? '#faq' : '')}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3 xl:px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 border focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                      active
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)] shadow-2xs border-[var(--primary)]/25 font-bold'
                        : 'border-transparent hover:bg-[var(--surface)]/80 hover:text-[var(--primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={`text-xs px-1.5 py-0.5 rounded-md font-mono font-bold ${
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
          ) : (
            <nav
              aria-label="التنقل الرئيسي"
              className="hidden lg:flex items-center gap-1 text-sm font-semibold text-[var(--ink-muted)] whitespace-nowrap"
            >
              {desktopNavItems.map((item) => {
                const active = isNavbarItemActive(currentPath, item);
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleLinkClick(item.href)}
                    aria-current={active ? 'page' : undefined}
                    className={`px-3.5 py-1.5 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                      active
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)] font-bold'
                        : 'hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                    }`}
                  >
                    {item.isPlayground && <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </button>
                );
              })}

              {!showPublicNav && isAdmin && (
                <button
                  type="button"
                  onClick={() => handleLinkClick('/admin')}
                  aria-current={isAdminActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors border cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                    isAdminActive
                      ? 'bg-[var(--primary)] text-white dark:text-slate-950 border-[var(--primary)]'
                      : 'text-[var(--primary)] bg-[var(--primary-soft)] hover:bg-[var(--primary)] hover:text-white dark:hover:text-slate-950 border-[var(--primary)]/30'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>لوحة الإدارة</span>
                </button>
              )}
            </nav>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <ThemeToggle />
            {!isMarketing && <NotificationPopover onNavigate={handleLinkClick} />}

            {isMarketing ? (
              isAuthenticated ? (
                <Link
                  href="/dashboard"
                  prefetch={false}
                  aria-label="لوحة الطالب"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white dark:text-slate-950 font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-emerald-950/20 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                >
                  <LayoutDashboard className="w-4 h-4 sm:hidden" aria-hidden="true" />
                  <span className="hidden sm:inline">لوحة الطالب</span>
                  <ArrowLeft className="hidden sm:inline w-4 h-4 ltr:rotate-180" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    prefetch={false}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 rounded-xl text-xs xl:text-[13px] font-heading font-bold text-[var(--ink)] hover:text-[var(--primary)] hover:bg-[var(--bg-alt)]/80 border border-transparent hover:border-[var(--line)]/70 transition-all cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                  >
                    <User className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                    <span>تسجيل الدخول</span>
                  </Link>

                  <Link
                    href="/signup"
                    prefetch={false}
                    aria-label="إنشاء حساب"
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-hover)] active:scale-95 text-white dark:text-slate-950 font-heading font-bold text-xs sm:text-sm transition-all shadow-sm shadow-emerald-950/20 cursor-pointer select-none whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                  >
                    <User className="w-4 h-4 sm:hidden" aria-hidden="true" />
                    <span className="hidden sm:inline">إنشاء حساب</span>
                    <ArrowLeft className="hidden sm:inline w-4 h-4 ltr:rotate-180" aria-hidden="true" />
                  </Link>
                </>
              )
            ) : isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-expanded={userDropdownOpen}
                  aria-haspopup="menu"
                  aria-label="قائمة الحساب"
                  className="p-1 rounded-xl border border-[var(--line)] hover:border-[var(--primary)] bg-[var(--surface)] transition-colors cursor-pointer flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                  title={user?.name}
                >
                  <div className="w-8 h-8 rounded-lg bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center text-xs font-bold font-mono">
                    {user?.role === 'admin' ? 'أدمن' : (user?.name ? user.name.charAt(0) : 'ط')}
                  </div>
                </button>

                {userDropdownOpen && (
                  <div
                    role="menu"
                    className="absolute end-0 mt-2.5 w-64 bg-[var(--surface)] rounded-[20px] shadow-2xl border border-[var(--line)] p-2 z-50 text-start font-body animate-fade-in"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="p-3 border-b border-[var(--line)] mb-1">
                      <p className="text-xs font-bold text-[var(--ink)]">{user?.name}</p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">{user?.email}</p>
                    </div>

                    <div className="space-y-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick('/dashboard')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                        <span>لوحة التحكم</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick('/pricing')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4 text-[var(--primary)]" aria-hidden="true" />
                        <span>الاشتراكات والأسعار</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleLinkClick('/settings')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--ink)] hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                      >
                        <Settings className="w-4 h-4" aria-hidden="true" />
                        <span>الإعدادات</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        <span>تسجيل الخروج</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleLinkClick('/login')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-[14px] bg-[var(--bg-alt)] hover:bg-[var(--line)] text-[var(--ink)] font-semibold text-xs border border-[var(--line)] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                >
                  <User className="w-3.5 h-3.5 text-[var(--primary)]" aria-hidden="true" />
                  <span>تسجيل الدخول</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleNavigate(isAuthenticated ? '/dashboard' : '/login');
                  }}
                  aria-label="ابدأ التعلم الآن"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-5 py-2 rounded-[14px] bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 font-bold text-xs shadow-xs transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
                >
                  <span className="hidden sm:inline">ابدأ التعلم الآن</span>
                  <ArrowLeft className="w-3.5 h-3.5 ltr:rotate-180" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'القائمة'}
              className={`p-2 rounded-xl lg:hidden border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40 ${
                mobileMenuOpen
                  ? 'bg-[var(--primary)]/10 text-[var(--primary)] border-[var(--primary)]/30 shadow-2xs'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--bg-alt)] border-[var(--line)]'
              }`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && isMarketing && (
          <NavMobileDrawer
            variant="marketing"
            pathname={pathname}
            activeHash={activeHash}
            isAuthenticated={isAuthenticated}
            onSelectHash={setActiveHash}
            onClose={() => setMobileMenuOpen(false)}
          />
        )}
      </div>

      {mobileMenuOpen && !isMarketing && (
        <NavMobileDrawer
          variant="app"
          currentPath={currentPath}
          navItems={desktopNavItems}
          showPublicNav={showPublicNav}
          isAdmin={isAdmin}
          isAdminActive={isAdminActive}
          onNavigate={handleLinkClick}
          onLogout={handleLogout}
        />
      )}
    </header>
  );
};

export default Navbar;
