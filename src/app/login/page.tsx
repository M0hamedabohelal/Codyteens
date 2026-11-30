'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  GraduationCap
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { getSafeRedirectPath } from '@/lib/session';

function LoginFormContent() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const safeNext = getSafeRedirectPath(nextParam, '/dashboard');

  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const errorParam = searchParams.get('error');
  const [error, setError] = useState<string | null>(
    errorParam === 'admin_required'
      ? 'هذه الصفحة مخصصة للمشرفين فقط. يرجى تسجيل الدخول بحساب المشرف للمتابعة.'
      : null
  );
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedEmail || !trimmedPass) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      setLoading(false);
      return;
    }

    const signedIn = await login(trimmedEmail, trimmedPass);
    if (!signedIn) {
      setError('بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور.');
      setLoading(false);
      return;
    }

    if (signedIn.role === 'admin') {
      window.location.assign(safeNext.startsWith('/admin') ? safeNext : '/admin');
    } else {
      window.location.assign(safeNext);
    }
  };

  return (
    <main className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col lg:flex-row">
      {/* Right Column: Login Form (5 cols on 12-col scale) */}
      <div className="w-full lg:w-5/12 flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] mb-8 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          <div className="max-w-md mx-auto lg:mx-0">
            <h1 className="text-3xl font-bold font-heading text-[var(--ink)] mb-2">
              تسجيل الدخول
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mb-8 leading-relaxed">
              أهلاً بك مجدداً في منصة المتفوق. أدخل بياناتك لمتابعة دروسك وتدريباتك.
            </p>



            {error && (
              <div className="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-[var(--accent)] text-xs font-medium mb-6">
                {error}
              </div>
            )}

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="p-3.5 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary)]/30 text-[var(--primary)] text-xs font-medium mb-6"
              >
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="student@motafawweq.edu.eg"
                    dir="ltr"
                    className="w-full h-12 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-4 pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--ink)]">
                    كلمة المرور
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        'لاستعادة كلمة المرور، تواصل مع الدعم الفني عبر واتساب المنصة وسنرسل لك رابط إعادة التعيين.'
                      )
                    }
                    className="text-xs text-[var(--primary)] hover:underline"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    dir="ltr"
                    className="w-full h-12 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-[var(--ink)] absolute left-1 top-1 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-2 rounded-[14px] font-semibold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
              </button>
            </form>

            {/* Link to Signup */}
            <div className="mt-6 pt-5 border-t border-[var(--line)] text-center text-xs text-[var(--ink-muted)]">
              <span>ليس لديك حساب على المنصة؟ </span>
              <Link
                href="/signup"
                className="text-[var(--primary)] hover:underline font-bold inline-flex items-center gap-1"
              >
                <span>إنشاء حساب جديد</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-[var(--ink-muted)]">
          CodyTeens &copy; 2026. جميع الحقوق محفوظة لطلاب جمهورية مصر العربية.
        </div>
      </div>

      {/* Left Column: Nile Green Branded Mascot Visual Panel (7 cols) */}
      <div className="hidden lg:flex w-7/12 bg-gradient-to-br from-[#07241B] via-[#0E3A2E] to-[#051A13] text-white p-10 lg:p-14 flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative geometric ambient circles */}
        <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute top-1/4 -left-10 w-60 h-60 rounded-full border border-amber-400/10 pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full border border-white/10 pointer-events-none" />

        {/* Top Header: Brand & Badge */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-full border-2 border-amber-400/80 shadow-md shadow-amber-500/20 overflow-hidden shrink-0 bg-white/10 flex items-center justify-center">
              <Image
                src="/logo-mascot-characters-v2.webp"
                alt="CodyTeens Mascot"
                width={44}
                height={44}
                className="w-full h-full object-contain p-0.5 select-none"
                priority
              />
            </div>
            <div>
              <span className="font-heading font-extrabold text-2xl tracking-tight text-white leading-none block">CodyTeens</span>
              <span className="text-xs text-white/70 font-medium block mt-1">منصة المتفوق لطلاب الثانوية</span>
            </div>
          </div>
        </div>

        {/* Center: Hero Cartoon Mascot Showcase */}
        <div className="relative z-10 my-auto py-6 flex flex-col items-center text-center">
          {/* Circular Glowing Pedestal for Mascot */}
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 mb-6 flex items-center justify-center">
            {/* Ambient Golden / Emerald Soft Glow */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-400/30 via-emerald-400/20 to-teal-400/20 blur-3xl pointer-events-none" />
            
            {/* Circular Showcase Container */}
            <div className="relative w-full h-full rounded-full border-4 border-amber-400/90 shadow-2xl shadow-black/60 overflow-hidden bg-gradient-to-b from-[#0F382C] to-[#07241B] flex items-center justify-center">
              <Image
                src="/logo-mascot-characters-v2.webp"
                alt="شخصيات منصة المتفوق CodyTeens"
                fill
                priority
                sizes="(max-width: 640px) 224px, 256px"
                className="object-contain select-none p-3 drop-shadow-xl"
              />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white leading-snug mb-3 max-w-md">
            من الفهم إلى التفوق…
            <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-emerald-200 to-white">
              خطوة واحدة كل يوم
            </span>
          </h2>
          <p className="text-white/80 text-sm leading-relaxed max-w-md font-body">
            منهج الحاسب الآلي والبرمجة للمرحلة الثانوية بأسلوب تفاعلي ممتع، تدريب عملي بكتابة الكود، وامتحانات تابلت بتصحيح فوري.
          </p>

          {/* 3 Quick Visual Summary Chips */}
          <div className="grid grid-cols-3 gap-2.5 w-full max-w-md mt-6 pt-5 border-t border-white/10 text-xs">
            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-xs transition-transform hover:scale-[1.02]">
                            <span className="font-bold text-white block font-heading">محرر كود فوري</span>
              <span className="text-[10px] text-white/60 block mt-0.5">تطبيق Python</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-xs transition-transform hover:scale-[1.02]">
                            <span className="font-bold text-white block font-heading">امتحان التابلت</span>
              <span className="text-[10px] text-white/60 block mt-0.5">محاكاة الوزارة</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-xs transition-transform hover:scale-[1.02]">
                            <span className="font-bold text-white block font-heading">توجيه ذكي</span>
              <span className="text-[10px] text-white/60 block mt-0.5">متابعة دقيقة</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/60 pt-4 border-t border-white/10">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>منظومة التعليم الثانوي التفاعلية</span>
          </span>
          <span>مطابق لكتيب مفاهيم وزارة التربية والتعليم 2026</span>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">جاري التحميل...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
