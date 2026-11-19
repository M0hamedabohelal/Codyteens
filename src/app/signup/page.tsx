'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { getSafeRedirectPath } from '@/lib/session';

const GRADES_OPTIONS = [
  {
    id: 'grade-1',
    name: 'الصف الأول الثانوي',
    description: 'أساسيات تكنولوجيا المعلومات، التفكير الخوارزمي، وتصميم الويب HTML',
    badge: 'أولى ثانوي',
  },
  {
    id: 'grade-2',
    name: 'الصف الثاني الثانوي',
    description: 'نظم المعلومات، قواعد البيانات SQL، والبرمجة التفاعلية بلغة بايثون',
    badge: 'تانية ثانوي',
  },
  {
    id: 'grade-3',
    name: 'الصف الثالث الثانوي',
    description: 'تحليل وتصميم النظم، هياكل البيانات، وأمن المعلومات ونماذج امتحانات التابلت',
    badge: 'تالتة ثانوي',
  },
];

const EGYPT_PHONE_RE = /^01[0125][0-9]{8}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function SignUpFormContent() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get('next');
  const safeNext = getSafeRedirectPath(nextParam, '/dashboard');

  const { signup } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [gradeId, setGradeId] = useState('grade-1');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedStudentPhone = studentPhone.trim().replace(/\s+/g, '');
    const trimmedParentPhone = parentPhone.trim().replace(/\s+/g, '');
    const trimmedPass = password.trim();
    const trimmedConfirmPass = confirmPassword.trim();

    // 1. Basic empty check
    if (!trimmedName) {
      setError('يرجى إدخال اسم الطالب ثلاثي أو رباعي.');
      return;
    }

    if (trimmedName.split(/\s+/).length < 2) {
      setError('يرجى كتابة الاسم ثنائياً على الأقل (مثل: أحمد محمد).');
      return;
    }

    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail)) {
      setError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }

    // 2. Student Phone validation
    if (!trimmedStudentPhone) {
      setError('يرجى إدخال رقم هاتف الطالب.');
      return;
    }
    if (!EGYPT_PHONE_RE.test(trimmedStudentPhone)) {
      setError('رقم هاتف الطالب غير صحيح. يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.');
      return;
    }

    // 3. Parent Phone validation
    if (!trimmedParentPhone) {
      setError('يرجى إدخال رقم هاتف ولي الأمر لمتابعة تقارير التقدم.');
      return;
    }
    if (!EGYPT_PHONE_RE.test(trimmedParentPhone)) {
      setError('رقم هاتف ولي الأمر غير صحيح. يجب أن يتكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015.');
      return;
    }

    if (trimmedStudentPhone === trimmedParentPhone) {
      setError('يجب أن يكون رقم ولي الأمر مختلفاً عن رقم الطالب لضمان التواصل والمتابعة.');
      return;
    }

    // 4. Grade validation
    if (!gradeId) {
      setError('يرجى تحديد الصف الدراسي.');
      return;
    }

    // 5. Password validation
    if (!trimmedPass || trimmedPass.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل.');
      return;
    }

    if (trimmedPass !== trimmedConfirmPass) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }

    setLoading(true);

    try {
      const user = await signup({
        name: trimmedName,
        email: trimmedEmail,
        studentPhone: trimmedStudentPhone,
        parentPhone: trimmedParentPhone,
        gradeId,
        password: trimmedPass,
      });

      if (!user) {
        setError('تعذر إنشاء الحساب. يرجى المحاولة مرة أخرى أو التحقق من البيانات.');
        setLoading(false);
        return;
      }

      // Hard navigation so the fresh cookie is sent with the next request
      window.location.assign(safeNext || '/dashboard');
    } catch {
      setError('حدث خطأ غير متوقع أثناء إنشاء الحساب. يرجى إعادة المحاولة.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] font-body flex flex-col lg:flex-row">
      {/* Right Column: Sign Up Form */}
      <div className="w-full lg:w-6/12 xl:w-5/12 flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] mb-6 transition-colors"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          <div className="max-w-lg mx-auto lg:mx-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--primary-soft)] text-[var(--primary)] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>انضم لطلاب المتفوق</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--ink)] mb-2">
              إنشاء حساب طالب جديد
            </h1>
            <p className="text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
              سجل بياناتك وسيتم فتح وتخصيص المنهج الدراسي واختبارات التابلت المناسبة لصفك فورياً.
            </p>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium mb-6 flex items-start gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Student Name */}
              <div>
                <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  اسم الطالب بالكامل <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="مثال: يوسف أحمد محمود"
                    className="w-full h-11 px-4 pr-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors"
                    required
                  />
                  <UserIcon className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  البريد الإلكتروني <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    dir="ltr"
                    className="w-full h-11 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors text-left"
                    required
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                </div>
              </div>

              {/* Student Phone & Parent Phone Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                    رقم هاتف الطالب <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={studentPhone}
                      onChange={e => setStudentPhone(e.target.value)}
                      placeholder="01012345678"
                      dir="ltr"
                      maxLength={11}
                      className="w-full h-11 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors text-left"
                      required
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  </div>
                  <span className="text-[10px] text-[var(--ink-muted)] mt-1 block">رقم فودافون / أورانج / اتصالات / وي</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                    رقم هاتف ولي الأمر <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={parentPhone}
                      onChange={e => setParentPhone(e.target.value)}
                      placeholder="01187654321"
                      dir="ltr"
                      maxLength={11}
                      className="w-full h-11 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors text-left"
                      required
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  </div>
                  <span className="text-[10px] text-[var(--ink-muted)] mt-1 block">لمتابعة درجات التابلت ونسب الإنجاز</span>
                </div>
              </div>

              {/* Grade Selection */}
              <div>
                <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  الصف الدراسي <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {GRADES_OPTIONS.map(opt => {
                    const isSelected = gradeId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setGradeId(opt.id)}
                        className={`p-3 rounded-xl border-2 text-right transition-all flex flex-col justify-between cursor-pointer ${
                          isSelected
                            ? 'border-[var(--primary)] bg-[var(--primary-soft)]/60 shadow-xs ring-1 ring-[var(--primary)]/30'
                            : 'border-[var(--line)] bg-[var(--surface)] hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5 gap-1">
                          <span className={`text-xs font-bold flex items-center gap-1 ${isSelected ? 'text-[var(--primary)]' : 'text-[var(--ink)]'}`}>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />}
                            <span>{opt.name}</span>
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-md font-semibold shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-[var(--primary)] text-white'
                                : 'bg-[var(--surface)] text-[var(--ink-muted)] border border-[var(--line)]'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        </div>
                        <span className="text-[11px] text-[var(--ink-muted)] line-clamp-2 leading-tight">
                          {opt.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                    كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      dir="ltr"
                      className="w-full h-11 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors text-left"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-slate-400 hover:text-[var(--ink)] absolute left-3.5 top-3.5 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                    تأكيد كلمة المرور <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      dir="ltr"
                      className="w-full h-11 px-4 pl-10 rounded-[10px] bg-[var(--surface)] border border-[var(--line)] text-sm text-[var(--ink)] placeholder:text-slate-400 focus:outline-none focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] transition-colors text-left"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-2 rounded-[14px] font-semibold text-sm bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? 'جاري إنشاء الحساب وتخصيص المنهج...' : 'إنشاء الحساب وبدء التعلم'}
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-6 pt-5 border-t border-[var(--line)] text-center text-xs text-[var(--ink-muted)]">
              <span>لديك حساب بالفعل على المنصة؟ </span>
              <Link
                href="/login"
                className="text-[var(--primary)] hover:underline font-bold inline-flex items-center gap-1"
              >
                <span>تسجيل الدخول</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-[var(--ink-muted)]">
          CodyTeens &copy; 2026. جميع الحقوق محفوظة لطلاب جمهورية مصر العربية.
        </div>
      </div>

      {/* Left Column: Nile Branded Illustration / Features Panel */}
      <div className="hidden lg:flex w-6/12 xl:w-7/12 bg-gradient-to-br from-[#0B2E24] via-[#103D30] to-[#081F18] text-white p-10 lg:p-14 flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative geometric circles */}
        <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full border border-white/10 pointer-events-none" />
        <div className="absolute top-1/4 -left-10 w-60 h-60 rounded-full border border-amber-400/10 pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full border border-white/10 pointer-events-none" />

        {/* Top Header: Brand & Badge */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-full border-2 border-amber-400/80 shadow-md shadow-amber-500/20 overflow-hidden shrink-0 bg-white/10 flex items-center justify-center">
              <Image
                src="/logo-mascot-characters-v2.png"
                alt="CodyTeens Mascot"
                width={44}
                height={44}
                className="w-full h-full object-contain p-0.5 select-none"
                priority
              />
            </div>
            <div>
              <span className="font-heading font-extrabold text-2xl tracking-tight text-white leading-none block">CodyTeens</span>
              <span className="text-xs text-white/70 font-medium block mt-1">منصة المتفوق التعليمية</span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-amber-300 border border-amber-300/20 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>منصة الثانوية العامة المعتمدة</span>
          </span>
        </div>

        {/* Center: Hero Cartoon Mascot Showcase */}
        <div className="relative z-10 my-auto py-5 flex flex-col items-center text-center">
          {/* Circular Glowing Pedestal for Mascot */}
          <div className="relative w-56 h-56 sm:w-64 sm:h-64 mb-5 flex items-center justify-center">
            {/* Ambient Golden / Emerald Soft Glow */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-400/30 via-emerald-400/20 to-teal-400/20 blur-3xl pointer-events-none" />
            
            {/* Circular Showcase Container */}
            <div className="relative w-full h-full rounded-full border-4 border-amber-400/90 shadow-2xl shadow-black/60 overflow-hidden bg-gradient-to-b from-[#0F382C] to-[#07241B] flex items-center justify-center">
              <Image
                src="/logo-mascot-characters-v2.png"
                alt="شخصيات منصة المتفوق CodyTeens"
                fill
                priority
                sizes="(max-width: 640px) 224px, 256px"
                className="object-contain select-none p-3 drop-shadow-xl"
              />
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-white leading-snug mb-3 max-w-md">
            خطوتك الأولى نحو التفوق
            <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-emerald-200 to-white">
              في الحاسب والبرمجة
            </span>
          </h2>
          <p className="text-white/80 text-sm leading-relaxed mb-5 max-w-md font-body">
            بمجرد التسجيل، يفتح لك نظام التعلم الذكي المنهج المقرر لصفك الدراسي، مع شروحات نواتج التعلم وتدريب برمجي واقعي يحاكي امتحان التابلت.
          </p>

          <div className="grid grid-cols-3 gap-2.5 w-full max-w-md pt-4 border-t border-white/10 text-xs">
            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-xs transition-transform hover:scale-[1.02]">
              <span className="block text-lg mb-1">📚</span>
              <span className="font-bold text-white block font-heading">منهج معتمد</span>
              <span className="text-[10px] text-white/60 block mt-0.5">أولى وتانية ثانوي</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-xs transition-transform hover:scale-[1.02]">
              <span className="block text-lg mb-1">💻</span>
              <span className="font-bold text-white block font-heading">محرر كود</span>
              <span className="text-[10px] text-white/60 block mt-0.5">بايثون مباشر</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/[0.06] border border-white/10 text-center backdrop-blur-xs transition-transform hover:scale-[1.02]">
              <span className="block text-lg mb-1">🎯</span>
              <span className="font-bold text-white block font-heading">امتحان تابلت</span>
              <span className="text-[10px] text-white/60 block mt-0.5">تصحيح فوري</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/60 pt-4 border-t border-white/10">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>منظومة التعليم الثانوي التفاعلية</span>
          </span>
          <span>مطابق لوزارة التربية والتعليم 2026</span>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
          جاري التحميل...
        </div>
      }
    >
      <SignUpFormContent />
    </Suspense>
  );
}
