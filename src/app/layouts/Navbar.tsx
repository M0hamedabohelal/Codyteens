import React, { useState } from 'react';
import { useAuth } from '@/features/auth';
import { ThemeToggle } from './ThemeToggle';
import { NotificationPopover } from './NotificationPopover';
import {
  BookOpen,
  Code2,
  BarChart3,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  User,
  Home,
  ArrowLeft,
  School,
  Settings,
  CreditCard
} from 'lucide-react';

export interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const isLandingPage = currentPath === '/' || currentPath === '' || currentPath === '/landing';
  const showPublicNav = !isAuthenticated || isLandingPage;

  // Smooth scroll helper for landing page sections
  const scrollToLandingSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (!isLandingPage) {
      onNavigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 150);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleLinkClick = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    onNavigate('/');
  };

  const handleStartLearning = () => {
    setMobileMenuOpen(false);
    if (isAuthenticated) {
      onNavigate('/dashboard');
    } else {
      onNavigate('/login');
    }
  };

  const isDashboardActive = currentPath === '/dashboard';
  const isCurriculumActive = currentPath.startsWith('/curriculum');
  const isProgrammingActive = currentPath.startsWith('/programming');
  const isProgressActive = currentPath === '/progress';
  const isPricingActive = currentPath === '/pricing';

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          {/* Right: CodeWay Logo & Slogan */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (isLandingPage) {
                  scrollToLandingSection('hero');
                } else {
                  handleLinkClick('/');
                }
              }}
              className="flex items-center gap-2.5 text-right focus:outline-none group cursor-pointer select-none"
              title="CodeWay - منصة المتفوق"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-400 p-0.5 shadow-md shadow-indigo-500/20 group-hover:scale-105 group-hover:shadow-indigo-500/40 transition-all flex items-center justify-center text-white">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight font-mono transition-colors">
                    CodeWay
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-cyan-400 border border-indigo-200/60 dark:border-indigo-800/60">
                    PRO
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">منصة المتفوق التعليمية</span>
              </div>
            </button>
          </div>

          {/* ======================================================== */}
          {/* Center Links                                             */}
          {/* ======================================================== */}
          {showPublicNav ? (
            /* Mode 1: Public / Landing Page Navigation */
            <nav className="hidden lg:flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-300">
              <button
                type="button"
                onClick={() => scrollToLandingSection('hero')}
                className={`px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer ${
                  isLandingPage
                    ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-cyan-400 font-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>الرئيسية</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToLandingSection('about')}
                className="px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
              >
                <span>عن المنصة</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (isLandingPage) {
                    scrollToLandingSection('pricing');
                  } else {
                    handleLinkClick('/pricing');
                  }
                }}
                className={`px-4 py-2 rounded-xl transition-all duration-200 cursor-pointer ${
                  isPricingActive
                    ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-cyan-400 font-black shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>الاشتراك</span>
              </button>
            </nav>
          ) : (
            /* Mode 2: Authenticated Learning Platform Navigation */
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-sm font-bold text-slate-600 dark:text-slate-300">
              {/* لوحة الطالب */}
              <button
                onClick={() => handleLinkClick('/dashboard')}
                className={`px-3.5 py-1.5 rounded-xl transition-all duration-200 cursor-pointer ${
                  isDashboardActive
                    ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-cyan-400 font-black shadow-xs'
                    : 'hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>نظرة عامة</span>
              </button>

              {/* المنهج النظري */}
              <button
                onClick={() => handleLinkClick('/curriculum')}
                className={`px-3.5 py-1.5 rounded-xl transition-all duration-200 cursor-pointer ${
                  isCurriculumActive
                    ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-cyan-400 font-black shadow-xs'
                    : 'hover:text-indigo-600 dark:hover:text-cyan-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>المنهج النظري</span>
              </button>

              {/* المسار العملي */}
              <button
                onClick={() => handleLinkClick('/programming')}
                className={`px-3.5 py-1.5 rounded-xl transition-all duration-200 cursor-pointer ${
                  isProgrammingActive
                    ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 font-black shadow-xs'
                    : 'hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>المسار العملي</span>
              </button>

              {/* الاختبارات والإنجاز */}
              <button
                onClick={() => handleLinkClick('/progress')}
                className={`relative px-3.5 py-2 transition-colors hover:text-[#22A06B] dark:hover:text-emerald-400 cursor-pointer ${
                  isProgressActive ? 'text-[#22A06B] dark:text-emerald-400 font-black' : ''
                }`}
              >
                <span>الاختبارات والإنجاز</span>
                {isProgressActive && (
                  <span className="absolute bottom-0 inset-x-2 h-1 bg-[#22A06B] dark:bg-emerald-400 rounded-full" />
                )}
              </button>

              {/* باقات الاشتراك */}
              <button
                onClick={() => handleLinkClick('/pricing')}
                className={`relative px-3.5 py-2 transition-colors hover:text-[#315BEF] dark:hover:text-sky-400 cursor-pointer ${
                  isPricingActive ? 'text-[#315BEF] dark:text-sky-400 font-black' : ''
                }`}
              >
                <span>الاشتراك</span>
                {isPricingActive && (
                  <span className="absolute bottom-0 inset-x-2 h-1 bg-[#315BEF] dark:bg-sky-400 rounded-full" />
                )}
              </button>

              {/* لوحة الإدارة (إذا كان مشرفاً) */}
              {isAdmin && (
                <button
                  onClick={() => handleLinkClick('/admin')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    currentPath.startsWith('/admin')
                      ? 'bg-[#1C276A] dark:bg-slate-800 text-white border-[#1C276A] dark:border-slate-700'
                      : 'text-[#1C276A] dark:text-slate-200 bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8B5CF6]" />
                  <span>لوحة الإدارة</span>
                </button>
              )}
            </nav>
          )}

          {/* ======================================================== */}
          {/* Left Action Items (Theme Toggle, Notifications, Auth)    */}
          {/* ======================================================== */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Theme Toggle (Dark / Light Mode) */}
            <ThemeToggle />

            {/* Notification Popover */}
            <NotificationPopover onNavigate={handleLinkClick} />

            {/* When Authenticated: Profile Avatar & Dropdown */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="p-1 rounded-2xl border border-[#DCE6FC] dark:border-slate-700 hover:border-[#315BEF]/40 bg-white dark:bg-slate-800 hover:bg-[#EEF4FF]/50 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
                  title={user?.name}
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user?.name}
                      className="w-8 h-8 rounded-xl object-cover ring-2 ring-[#315BEF]/20 dark:ring-sky-400/20"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1C276A] to-[#2563EB] text-white flex items-center justify-center text-xs font-black ring-2 ring-[#315BEF]/20 dark:ring-sky-400/20 select-none">
                      {user?.role === 'admin' ? 'أ.د' : (user?.name ? user.name.charAt(0) : 'ط')}
                    </div>
                  )}
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div
                    className="absolute left-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-[#DCE6FC] dark:border-slate-800 p-2 z-50 animate-fade-in text-right"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="p-3 border-b border-[#DCE6FC]/60 dark:border-slate-800 mb-1">
                      <p className="text-xs font-bold text-[#1C276A] dark:text-white">{user?.name}</p>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-0.5">{user?.email}</p>
                    </div>

                    <div className="border-t border-[#DCE6FC]/60 dark:border-slate-800 my-1 pt-1">
                      <button
                        onClick={() => handleLinkClick('/pricing')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4 text-[#2563EB] dark:text-sky-400" />
                        <span>الاشتراك</span>
                      </button>
                      <button
                        onClick={() => handleLinkClick('/settings')}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Settings className="w-4 h-4" />
                        <span>الإعدادات</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>تسجيل الخروج</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* When Unauthenticated: Login & CTA Buttons */
              <div className="flex items-center gap-2 sm:gap-2.5">
                {/* Secondary Button: تسجيل الدخول */}
                <button
                  onClick={() => handleLinkClick('/login')}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-indigo-600 dark:text-cyan-400" />
                  <span>تسجيل الدخول</span>
                </button>

                {/* Primary Button: ابدأ التعلم */}
                <button
                  onClick={handleStartLearning}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/35 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  <span>ابدأ التعلم الآن</span>
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
                </button>
              </div>
            )}

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-2xl text-[#475569] dark:text-slate-300 hover:bg-[#EEF4FF] dark:hover:bg-slate-800 lg:hidden border border-[#DCE6FC] dark:border-slate-700"
              aria-label="القائمة"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#DCE6FC] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-3 animate-fade-in shadow-xl">
          {showPublicNav ? (
            /* Mobile Public / Landing Links */
            <div className="space-y-1">
              <button
                onClick={() => scrollToLandingSection('hero')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#315BEF] dark:text-sky-400 bg-[#EEF4FF] dark:bg-slate-800"
              >
                <Home className="w-4 h-4 text-[#315BEF] dark:text-sky-400" />
                <span>الرئيسية</span>
              </button>

              <button
                onClick={() => scrollToLandingSection('about')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800"
              >
                <School className="w-4 h-4 text-[#315BEF] dark:text-sky-400" />
                <span>عن المنصة</span>
              </button>

              <button
                onClick={() => scrollToLandingSection('pricing')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800"
              >
                <CreditCard className="w-4 h-4 text-[#315BEF] dark:text-sky-400" />
                <span>الاشتراك</span>
              </button>
            </div>
          ) : (
            /* Mobile Authenticated Platform Links */
            <div className="space-y-1">
              <button
                onClick={() => handleLinkClick('/dashboard')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800"
              >
                <School className="w-4 h-4 text-[#315BEF] dark:text-sky-400" />
                <span>نظرة عامة</span>
              </button>

              <button
                onClick={() => handleLinkClick('/curriculum')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800"
              >
                <BookOpen className="w-4 h-4 text-[#315BEF] dark:text-sky-400" />
                <span>المنهج النظري</span>
              </button>

              <button
                onClick={() => handleLinkClick('/programming')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800"
              >
                <Code2 className="w-4 h-4 text-[#8B5CF6] dark:text-purple-400" />
                <span>المسار العملي</span>
              </button>

              <button
                onClick={() => handleLinkClick('/progress')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800"
              >
                <BarChart3 className="w-4 h-4 text-[#22A06B]" />
                <span>الاختبارات والإنجاز</span>
              </button>

              <button
                onClick={() => handleLinkClick('/pricing')}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 hover:bg-[#EEF4FF] dark:hover:bg-slate-800"
              >
                <CreditCard className="w-4 h-4 text-[#315BEF] dark:text-sky-400" />
                <span>الاشتراك</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => handleLinkClick('/admin')}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-right text-[#1C276A] dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  <ShieldCheck className="w-4 h-4 text-[#8B5CF6]" />
                  <span>لوحة الإدارة</span>
                </button>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-[#DCE6FC] dark:border-slate-800 space-y-2">
            {!isAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleStartLearning}
                  className="w-1/2 flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-[#315BEF] text-white text-xs font-bold"
                >
                  <span>ابدأ التعلم</span>
                </button>
                <button
                  onClick={() => handleLinkClick('/login')}
                  className="w-1/2 flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#315BEF] dark:text-sky-400 text-xs font-bold"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>تسجيل الدخول</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold border border-rose-200 dark:border-rose-900 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <LogOut className="w-4 h-4" />
                  <span>تسجيل الخروج</span>
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
