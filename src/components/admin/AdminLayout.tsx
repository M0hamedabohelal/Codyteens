import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { ThemeToggle } from '../common/ThemeToggle';
import {
  LayoutDashboard,
  BookOpen,
  Code2,
  FileCheck2,
  Users,
  GraduationCap,
  ArrowRight,
  LogOut,
  Menu,
  X,
  Sparkles,
  ChevronLeft
} from 'lucide-react';

export interface AdminLayoutProps {
  currentTab: 'overview' | 'theoretical' | 'practical' | 'exams' | 'students';
  onTabChange: (tab: 'overview' | 'theoretical' | 'practical' | 'exams' | 'students') => void;
  onExitToStudent: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  onTabChange,
  onExitToStudent,
  children
}) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleAdminLogout = () => {
    logout();
    window.location.hash = '/login';
  };

  const navItems = [
    { id: 'overview', label: 'لوحة المؤشرات العامة', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'theoretical', label: 'المنهج النظري (الوحدات والدروس)', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'practical', label: 'المسار العملي (اللغات والموضوعات)', icon: <Code2 className="w-5 h-5" /> },
    { id: 'exams', label: 'بنك الأسئلة والامتحانات التراكمية', icon: <FileCheck2 className="w-5 h-5" /> },
    { id: 'students', label: 'شؤون الطلاب وسجلات التقدم', icon: <Users className="w-5 h-5" /> },
  ] as const;

  return (
    <div className="min-h-screen bg-brand-mainBg dark:bg-slate-950 text-brand-navy dark:text-slate-100 flex flex-col md:flex-row transition-colors duration-200">
      {/* Sidebar for Desktop */}
      <aside className="w-full md:w-72 bg-brand-navy text-white shrink-0 flex flex-col justify-between hidden md:flex border-l border-slate-800 min-h-screen">
        <div>
          {/* Logo & Portal Badge */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-primary text-white flex items-center justify-center shadow-lg">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black text-white leading-tight">بوابة إدارة المناهج</h2>
                <span className="text-[11px] text-brand-cyan font-semibold">نظام التحكم الأكاديمي</span>
              </div>
            </div>
            <ThemeToggle className="scale-90 shrink-0" />
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5">
            {navItems.map(item => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all text-right ${
                    isActive
                      ? 'bg-brand-primary text-white shadow-md shadow-brand-primary/20'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Exit to Student view */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            icon={<ArrowRight className="w-4 h-4 rtl:rotate-0" />}
            onClick={onExitToStudent}
            className="border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white"
          >
            العودة لواجهة الطالب
          </Button>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs">
            <div className="truncate">
              <p className="font-bold text-white truncate">{user?.name || 'المشرف العام'}</p>
              <p className="text-[10px] text-slate-400">صلاحيات إدارة كاملة</p>
            </div>
            <button
              onClick={handleAdminLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="md:hidden bg-brand-navy text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-primary text-white flex items-center justify-center">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-bold text-sm">لوحة الإدارة والمناهج</span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle className="scale-90" />
          <Button
            variant="outline"
            size="sm"
            onClick={onExitToStudent}
            className="text-xs py-1 px-2.5 border-slate-700 text-slate-200"
          >
            واجهة الطالب
          </Button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {sidebarOpen && (
        <div className="md:hidden bg-brand-navy p-4 space-y-1.5 border-b border-slate-800 animate-fade-in text-white">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                onTabChange(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-right ${
                currentTab === item.id ? 'bg-brand-primary text-white' : 'text-slate-300'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {/* Sandbox Warning Banner (T0-02) */}
        <div className="mb-6 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>لوحة التحكم الإدارية (وضع المعاينة التجريبي — Sandbox Mode)</span>
          </div>
          <span className="text-[11px] text-textMuted dark:text-slate-400 font-normal hidden sm:inline">
            التعديلات تُحفظ محلياً في المتصفح لحين ربط الخادم السحابي
          </span>
        </div>

        <div className="max-w-6xl mx-auto space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
};

