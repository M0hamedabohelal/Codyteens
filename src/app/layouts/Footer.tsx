import React from 'react';
import { GraduationCap, BookOpen, Code2, ShieldCheck, Heart } from 'lucide-react';

export interface FooterProps {
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-brand-navy dark:bg-slate-950 text-white mt-16 border-t border-brand-border/20 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand & Bio */}
          <div className="md:col-span-2 space-y-4">
            <div
              className="flex items-center gap-2.5 cursor-pointer group w-fit select-none"
              onClick={() => onNavigate('/')}
            >
              <div className="text-right">
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="text-xl font-black text-white tracking-tight font-mono">
                    CodeWay
                  </span>
                  <span className="text-lg font-black text-[#38BDF8] font-mono">
                    &lt;/&gt;
                  </span>
                </div>
                <span className="text-[10px] font-bold text-slate-400 block mt-1 tracking-wide">
                  تعلّم .. طبّق .. تنجح
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              منصة تعليمية متكاملة مخصصة لطلاب المرحلة الثانوية في جمهورية مصر العربية، تجمع بين الفهم الأكاديمي لمناهج تكنولوجيا المعلومات، التطبيق البرمجي العملي، واجتياز الامتحانات بثقة وتفوق.
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-400 pt-2">
              <span>مصممة طبقاً لكتيب المفاهيم ونواتج التعلم الوزارية</span>
            </div>
          </div>

          {/* Col 2: Learning Paths */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              مسارات التعلم
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button
                  onClick={() => onNavigate('/curriculum')}
                  className="hover:text-brand-cyan transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-brand-primary" />
                  <span>المنهج النظري (4 وحدات)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/programming')}
                  className="hover:text-brand-cyan transition-colors flex items-center gap-1.5"
                >
                  <Code2 className="w-3.5 h-3.5 text-brand-purple" />
                  <span>مسار بايثون العملي</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/programming')}
                  className="hover:text-brand-cyan transition-colors flex items-center gap-1.5"
                >
                  <Code2 className="w-3.5 h-3.5 text-brand-yellow" />
                  <span>مسار جافاسكريبت للويب</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/progress')}
                  className="hover:text-brand-cyan transition-colors"
                >
                  سجل الاختبارات والشهادات
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Secondary Stages & Admin */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              المراحل والخدمات
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button
                  onClick={() => onNavigate('/')}
                  className="hover:text-brand-cyan transition-colors"
                >
                  صفحة المنصة الرئيسية (Landing Page)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/pricing')}
                  className="hover:text-brand-cyan transition-colors text-sky-400 font-bold"
                >
                  الاشتراك
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/grades')}
                  className="hover:text-brand-cyan transition-colors"
                >
                  الصف الأول الثانوي
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/grades')}
                  className="hover:text-brand-cyan transition-colors"
                >
                  الصف الثاني الثانوي
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('/admin')}
                  className="hover:text-brand-cyan transition-colors flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-cyan" />
                  <span>بوابة المعلم والإدارة</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} منصة المتفوق التعليمية. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-1">
            <span>صُنع بشغف لطلاب مصر</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 mx-1" />
          </div>
        </div>
      </div>
    </footer>
  );
};

