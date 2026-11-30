'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { BookOpen, Code2, ShieldCheck, Heart } from 'lucide-react';

export interface FooterProps {
  onNavigate?: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const router = useRouter();
  const handleNav = onNavigate ?? ((path: string) => router.push(path));

  return (
    <footer className="bg-[var(--surface)] text-[var(--ink)] mt-16 border-t border-[var(--line)] transition-colors duration-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand & Bio */}
          <div className="md:col-span-2 space-y-4">
            <div
              className="flex items-center gap-2.5 cursor-pointer group w-fit select-none"
              onClick={() => handleNav('/')}
            >
              <div className="relative w-9 h-9 rounded-full border-2 border-amber-400/80 shadow-xs flex items-center justify-center overflow-hidden shrink-0 bg-white/10 dark:bg-[var(--bg-alt)]">
                <Image
                  src="/logo-mascot-characters-v2.webp"
                  alt="CodyTeens Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain p-0.5 select-none"
                />
              </div>
              <div className="text-right">
                <span className="text-xl font-bold text-[var(--ink)] tracking-tight font-heading group-hover:text-[var(--primary)] transition-colors leading-none block">
                  CodyTeens
                </span>
                <span className="text-[10px] font-medium text-[var(--ink-muted)] block mt-1 tracking-wide">
                  تعلّم .. طبّق .. تنجح
                </span>
              </div>
            </div>

            <p className="text-sm text-[var(--ink-muted)] max-w-md leading-relaxed">
              منصة تعليمية متكاملة لطلاب المرحلة الثانوية في جمهورية مصر العربية، تجمع بين الفهم الأكاديمي لمناهج تكنولوجيا المعلومات، التطبيق البرمجي العملي بالكود، واجتياز الامتحانات بتفوق.
            </p>

            <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)] pt-2">
              <ShieldCheck className="w-4 h-4 text-[var(--primary)]" />
              <span>مصممة طبقاً لكتيب المفاهيم ونواتج التعلم الوزارية</span>
            </div>
          </div>

          {/* Col 2: Learning Paths */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider font-heading">
              مسارات التعلم
            </h2>
            <ul className="space-y-2 text-xs text-[var(--ink-muted)]">
              <li>
                <button
                  onClick={() => handleNav('/curriculum')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>المنهج النظري (4 وحدات)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/programming')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>المسار البرمجي العملي</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/playground')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>محرر الأكواد أونلاين (IDE)</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/progress')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>سجل الإنجاز والدرجات</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/grades')}
                  className="hover:text-[var(--primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <span>تغيير الصف الدراسي</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Support & System */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider font-heading">
              الدعم والخدمات
            </h2>
            <ul className="space-y-2 text-xs text-[var(--ink-muted)]">
              <li>
                <button
                  onClick={() => handleNav('/pricing')}
                  className="hover:text-[var(--primary)] transition-colors cursor-pointer"
                >
                  خطط الاشتراك والدفع
                </button>
              </li>
              {process.env.NODE_ENV !== 'production' && (
                <li>
                  <button
                    onClick={() => handleNav('/design')}
                    className="hover:text-[var(--primary)] transition-colors cursor-pointer"
                  >
                    نظام التصميم (Design System)
                  </button>
                </li>
              )}
              <li>
                <button
                  onClick={() => handleNav('/settings')}
                  className="hover:text-[var(--primary)] transition-colors cursor-pointer"
                >
                  إعدادات الحساب
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/privacy')}
                  className="hover:text-[var(--primary)] transition-colors cursor-pointer"
                >
                  سياسة الخصوصية
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/terms')}
                  className="hover:text-[var(--primary)] transition-colors cursor-pointer"
                >
                  الشروط والأحكام
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-[var(--line)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <p>© 2026 CodyTeens. جميع الحقوق محفوظة لطلاب مصر.</p>
          <div className="flex items-center gap-1">
            <span>صُنع بإتقان وتفانٍ لتعليم أفضل في مصر</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
