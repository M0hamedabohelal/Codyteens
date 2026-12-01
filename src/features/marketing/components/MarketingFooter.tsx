import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export function MarketingFooter() {
  return (
    <footer className="border-t border-line bg-surface/60 py-12 sm:py-16 text-xs text-ink-muted font-title">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-line/60 text-right">
          {/* Brand */}
          <div className="space-y-3 md:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-9 h-9 rounded-full border-2 border-amber-400/80 shadow-xs flex items-center justify-center overflow-hidden shrink-0 bg-white/10 dark:bg-[var(--bg-alt)]">
                <Image
                  src="/logo-mascot-characters-v2.webp"
                  alt="CodyTeens Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain p-0.5 select-none"
                />
              </div>
              <span className="text-lg font-bold text-ink font-heading group-hover:text-primary transition-colors">CodyTeens</span>
            </Link>
            <p className="text-xs text-ink-muted leading-relaxed font-body">
              المنصة الأكاديمية المتخصصة لطلاب الصفين الأول والثاني الثانوي لتدريس الحاسب والبرمجة والتفكير الحوسبي.
            </p>
          </div>

          {/* Links 1: Curriculum */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-ink text-sm">المنهج الدراسي</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/curriculum" prefetch={false} className="hover:text-primary transition-colors">
                  المنهج النظري
                </Link>
              </li>
              <li>
                <Link href="/programming" prefetch={false} className="hover:text-primary transition-colors">
                  مسار Python العملي
                </Link>
              </li>
              <li>
                <Link href="/playground" prefetch={false} className="hover:text-primary transition-colors">
                  محرر الأكواد التفاعلي
                </Link>
              </li>
            </ul>
          </div>

          {/* Links 2: Platform */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-ink text-sm">المنصة والاشتراك</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/pricing" prefetch={false} className="hover:text-primary transition-colors">
                  باقات الاشتراك
                </Link>
              </li>
              <li>
                <Link href="/#faq" prefetch={false} className="hover:text-primary transition-colors">
                  الأسئلة الشائعة
                </Link>
              </li>
              <li>
                <Link href="/login" prefetch={false} className="hover:text-primary transition-colors">
                  تسجيل الدخول
                </Link>
              </li>
            </ul>
          </div>

          {/* Links 3: Contact */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-ink text-sm">الدعم الأكاديمي</h3>
            <p className="text-xs leading-relaxed font-body">
              فريق الإشراف الأكاديمي متواجد للإجابة على استفسارات الطلاب وأولياء الأمور طوال العام الدراسي.
            </p>
            <span className="inline-block px-2.5 py-1 rounded-field bg-bg-alt text-ink font-mono text-[11px]">
              support@codyteens.com
            </span>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-ink-muted">
          <p>© {new Date().getFullYear()} منصة CodyTeens التعليمية. جميع الحقوق محفوظة.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" prefetch={false} className="hover:text-primary transition-colors underline-offset-4 hover:underline">
              سياسة الخصوصية
            </Link>
            <span>•</span>
            <Link href="/terms" prefetch={false} className="hover:text-primary transition-colors underline-offset-4 hover:underline">
              الشروط والأحكام
            </Link>
          </div>
          <p className="font-body">صُممت بعناية وفق معايير وزارة التربية والتعليم المصرية</p>
        </div>
      </div>
    </footer>
  );
}

export default MarketingFooter;
