import React from 'react';
import { ShieldCheck, LogIn } from 'lucide-react';
import { Button } from '@/shared/ui';
import { AppShell } from '@/shell/layouts';

export interface GuardNoticeProps {
  currentRoute: string;
  onNavigate: (path: string) => void;
}

export const AdminRestrictedNotice: React.FC<GuardNoticeProps> = ({ currentRoute, onNavigate }) => {
  return (
    <AppShell currentPath={currentRoute} onNavigate={onNavigate}>
      <div className="min-h-[75vh] flex items-center justify-center p-6 animate-fade-in">
        <div className="w-full max-w-md text-center p-8 bg-white dark:bg-slate-900 rounded-xl border border-brand-border dark:border-slate-800 shadow-soft space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-brand-navy dark:text-white">صلاحية الدخول مقيدة</h2>
          <p className="text-xs text-textSecondary dark:text-slate-300 leading-relaxed">
            هذه اللوحة مخصصة للمشرفين الأكاديميين فقط. يرجى تسجيل الدخول ببيانات المشرف الإداري للمتابعة.
          </p>
          <Button variant="primary" fullWidth onClick={() => onNavigate('/login')}>
            الانتقال لصفحة تسجيل الدخول
          </Button>
        </div>
      </div>
    </AppShell>
  );
};

export const AuthBarrierNotice: React.FC<GuardNoticeProps> = ({ currentRoute, onNavigate }) => {
  return (
    <AppShell currentPath={currentRoute} onNavigate={onNavigate}>
      <div className="min-h-[75vh] flex items-center justify-center p-6 animate-fade-in">
        <div className="w-full max-w-md text-center p-8 bg-white dark:bg-slate-900 rounded-xl border border-brand-border dark:border-slate-800 shadow-soft space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mx-auto">
            <LogIn className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-brand-navy dark:text-white">يرجى تسجيل الدخول أولاً</h2>
          <p className="text-xs text-textSecondary dark:text-slate-300 leading-relaxed">
            هذه الصفحة مخصصة للطلاب المسجلين بالمنصة. يرجى تسجيل الدخول بحساب الطالب أو المشرف للوصول إلى المنهج الدراسي ومتابعة التعلم.
          </p>
          <Button variant="primary" fullWidth onClick={() => onNavigate('/login')}>
            تسجيل الدخول / ابدأ التعلم
          </Button>
        </div>
      </div>
    </AppShell>
  );
};
