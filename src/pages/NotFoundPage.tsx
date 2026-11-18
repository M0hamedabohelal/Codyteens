import React from 'react';
import { Home, ArrowLeft, Search, GraduationCap } from 'lucide-react';
import { Button } from '../components/common/Button';

export interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center p-6 text-center animate-fade-in font-cairo">
      <div className="max-w-md w-full space-y-6">
        <div className="relative mx-auto w-24 h-24">
          <div className="w-24 h-24 rounded-3xl bg-brand-primary/10 dark:bg-brand-primary/20 text-brand-primary flex items-center justify-center mx-auto">
            <span className="text-4xl font-black font-mono">404</span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-brand-navy dark:text-white">
            الصفحة المطلوبة غير موجودة
          </h1>
          <p className="text-xs sm:text-sm text-textSecondary dark:text-slate-300 leading-relaxed">
            يبدو أن الرابط الذي حاولت الوصول إليه غير صحيح أو تم نقل المحتوى إلى مكان آخر ضمن المنهج الدراسي.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="primary"
            onClick={() => onNavigate('/')}
            icon={<Home className="w-4 h-4" />}
            className="w-full sm:w-auto"
          >
            العودة للصفحة الرئيسية
          </Button>

          <Button
            variant="outline"
            onClick={() => onNavigate('/dashboard')}
            icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
            iconPosition="end"
            className="w-full sm:w-auto"
          >
            لوحة متابعة الطالب
          </Button>
        </div>
      </div>
    </div>
  );
};
