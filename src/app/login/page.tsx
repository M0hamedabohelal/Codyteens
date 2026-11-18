'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/features/auth';

function LoginFormContent() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const safeNext = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : null;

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

  // Quick fill demo accounts
  const fillStudent = () => {
    setEmail('student@motafawweq.edu.eg');
    setPassword('student123');
    setError(null);
  };

  const fillAdmin = () => {
    setEmail('admin@motafawweq.edu.eg');
    setPassword('admin123');
    setError(null);
  };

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

    const isAdmin =
      trimmedEmail === 'admin@motafawweq.edu.eg' ||
      trimmedEmail === 'admin@edu.eg' ||
      trimmedEmail === 'sameh.prof@edu.gov.eg' ||
      trimmedEmail === 'admin';

    if (isAdmin) {
      if (trimmedPass === 'admin123' || trimmedPass === 'admin' || trimmedPass === 'Admin@2026') {
        // A bare "admin" maps to the demo admin account; the server decides the role.
        const adminEmail = trimmedEmail.includes('@') ? trimmedEmail : 'admin@motafawweq.edu.eg';
        const signedIn = await login(adminEmail, 'admin');
        if (!signedIn || signedIn.role !== 'admin') {
          setError('هذا الحساب غير مصرح له بالدخول إلى لوحة الإدارة.');
          setLoading(false);
          return;
        }
        // Hard navigation: guarantees the browser sends the new session cookie
        // with the very next request, so middleware sees it immediately.
        window.location.assign(safeNext && safeNext.startsWith('/admin') ? safeNext : '/admin');
        return;
      } else {
        setError('بيانات الدخول غير صحيحة. يرجى التأكد من كلمة المرور.');
        setLoading(false);
        return;
      }
    }

    // Student login
    const signedIn = await login(trimmedEmail, 'student');
    if (!signedIn) {
      setError('تعذر إنشاء الجلسة. يرجى المحاولة مرة أخرى.');
      setLoading(false);
      return;
    }
    // Hard navigation so the freshly set cookie is present for the next request.
    window.location.assign(safeNext || '/dashboard');
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body flex flex-col lg:flex-row">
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

            {/* Quick Demo Fill Buttons */}
            <div className="mb-6 p-3.5 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)]">
              <span className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                حسابات تجريبية سريعة:
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={fillStudent}
                  className="flex-1 py-1.5 px-3 rounded-lg text-xs font-medium bg-[var(--surface)] text-[var(--primary)] border border-[var(--line)] hover:border-[var(--primary)] transition-colors"
                >
                  حساب طالب (أحمد)
                </button>
                <button
                  type="button"
                  onClick={fillAdmin}
                  className="flex-1 py-1.5 px-3 rounded-lg text-xs font-medium bg-[var(--surface)] text-[var(--ink)] border border-[var(--line)] hover:border-[var(--ink)] transition-colors"
                >
                  حساب المشرف
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-[var(--accent)] text-xs font-medium mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <input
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
                  <label className="block text-xs font-semibold text-[var(--ink)]">
                    كلمة المرور
                  </label>
                  <button
                    type="button"
                    onClick={() => alert('يمكنك استخدام كلمة المرور الافتراضية student123 للحساب التجريبي.')}
                    className="text-xs text-[var(--primary)] hover:underline"
                  >
                    نسيت كلمة المرور؟
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    dir="ltr"
                    className="w-full h-12 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-[var(--ink)] absolute left-3.5 top-4 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-2 rounded-[14px] font-semibold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? 'جاري التحقق...' : 'تسجيل الدخول'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-[var(--ink-muted)]">
          CodeWay &copy; 2026. جميع الحقوق محفوظة لطلاب جمهورية مصر العربية.
        </div>
      </div>

      {/* Left Column: Nile Green Quiet Visual Panel (7 cols) */}
      <div className="hidden lg:flex w-7/12 bg-[var(--primary)] text-white p-12 lg:p-16 flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative geometric circles */}
        <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute top-1/4 -left-10 w-60 h-60 rounded-full border border-white/5 pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full border border-white/10 pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center font-mono font-bold text-base text-white">
            &lt;/&gt;
          </div>
          <span className="font-heading font-bold text-xl tracking-tight">CodeWay</span>
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-white/90 mb-4 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
            <span>نظام تعلّم مصري متطور</span>
          </span>
          <h2 className="text-3xl lg:text-4xl font-bold font-heading leading-tight mb-4 text-white">
            «من الفهم إلى التفوق… خطوة واحدة كل يوم.»
          </h2>
          <p className="text-white/80 text-base leading-relaxed mb-6">
            منهج الثانوية العامة التفاعلي في الحاسب الآلي وتكنولوجيا المعلومات، مشروح بأسلوب معتمد وتدريب عملي حقيقي داخل المتصفح.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/15 text-sm">
            <div>
              <span className="block font-bold text-lg font-heading text-white">100%</span>
              <span className="text-white/70 text-xs">مطابق لمواصفات الوزارة والتابلت</span>
            </div>
            <div>
              <span className="block font-bold text-lg font-heading text-white">فوري</span>
              <span className="text-white/70 text-xs">تصحيح تلقائي وتدريب بالكود</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-white/60">
          <span>منصة الثانوية العامة التفاعلية</span>
          <span>نسخة التطبيق 2.0</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">جاري التحميل...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
