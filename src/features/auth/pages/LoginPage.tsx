'use client';

import React, { useState } from 'react';
import { useAuth } from '@/features/auth';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { Modal } from '@/shared/ui/Modal';
import { getItemById, FULL_TERM_PLAN } from '@/features/billing/data/pricingPlans';
import {
  GraduationCap,
  Mail,
  Lock,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  Sparkles
} from 'lucide-react';

export interface LoginPageProps {
  onNavigate: (path: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login } = useAuth();
  const pendingPlan = typeof window !== 'undefined' ? sessionStorage.getItem('pending_plan') : null;
  const pendingUnitId = typeof window !== 'undefined' ? sessionStorage.getItem('pending_unit_id') : null;
  const pendingUnitItem = pendingUnitId ? getItemById(pendingUnitId) : null;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  // Student sign-up form states
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupGrade, setSignupGrade] = useState('grade-2');

  const handleFillStudent = () => {
    setEmail('student@motafawweq.edu.eg');
    setPassword('student123');
    setError(null);
  };

  const handleFillAdmin = () => {
    setEmail('admin@motafawweq.edu.eg');
    setPassword('admin123');
    setError(null);
  };

  // Helper to determine whether a student has already chosen their academic grade
  const hasStudentChosenGrade = (userEmail: string): boolean => {
    const normalized = userEmail.trim().toLowerCase();
    // 1. Official demo student ("Ahmed") already has grade-2 configured
    if (
      normalized === 'student@motafawweq.edu.eg' ||
      normalized === 'ahmed.mostafa@student.edu.eg' ||
      normalized === 'student@edu.eg' ||
      normalized === 'student'
    ) {
      return true;
    }

    // 2. Check if this student email has selected a grade previously
    if (localStorage.getItem(`egypt_edu_grade_selected_${normalized}`) === 'true') {
      return true;
    }

    if (localStorage.getItem(`egypt_edu_grade_${normalized}`)) {
      return true;
    }

    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedEmail || !trimmedPass) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    // Special Admin Credentials Check
    const isAdminEmail =
      trimmedEmail === 'admin@motafawweq.edu.eg' ||
      trimmedEmail === 'admin@edu.eg' ||
      trimmedEmail === 'sameh.prof@edu.gov.eg' ||
      trimmedEmail === 'admin';

    const isAdminPassword =
      trimmedPass === 'admin123' ||
      trimmedPass === 'admin' ||
      trimmedPass === 'Admin@2026';

    const pendingPlan = sessionStorage.getItem('pending_plan');
    const redirectUrl = sessionStorage.getItem('redirect_after_login');

    if (isAdminEmail) {
      if (isAdminPassword) {
        sessionStorage.removeItem('redirect_after_login');
        setSubmitting(true);
        // A bare "admin" login maps to the demo admin account.
        const adminEmail = trimmedEmail.includes('@') ? trimmedEmail : 'admin@motafawweq.edu.eg';
        const signedIn = await login(adminEmail, 'admin');
        setSubmitting(false);
        if (!signedIn || signedIn.role !== 'admin') {
          setError('هذا الحساب غير مصرح له بالدخول إلى لوحة الإدارة.');
          return;
        }
        if (redirectUrl && redirectUrl.startsWith('/admin')) {
          onNavigate(redirectUrl);
        } else {
          onNavigate('/admin');
        }
        return;
      } else {
        setError('بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور.');
        return;
      }
    }

    // Special Student Credentials Check
    const isOfficialStudentEmail =
      trimmedEmail === 'student@motafawweq.edu.eg' ||
      trimmedEmail === 'student@edu.eg' ||
      trimmedEmail === 'ahmed.mostafa@student.edu.eg' ||
      trimmedEmail === 'student';

    const isStudentPassword =
      trimmedPass === 'student123' ||
      trimmedPass === 'student' ||
      trimmedPass === '123456';

    const navigateStudentDestination = (alreadySelectedGrade: boolean) => {
      sessionStorage.removeItem('redirect_after_login');
      if (pendingPlan) {
        onNavigate('/pricing');
      } else if (redirectUrl && redirectUrl !== '/login' && redirectUrl !== '/') {
        onNavigate(redirectUrl);
      } else if (alreadySelectedGrade) {
        onNavigate('/dashboard');
      } else {
        onNavigate('/grades');
      }
    };

    if (isOfficialStudentEmail) {
      if (isStudentPassword) {
        const savedGrade = localStorage.getItem('egypt_edu_grade_student@motafawweq.edu.eg') || 'grade-2';
        setSubmitting(true);
        await login('student@motafawweq.edu.eg', 'student', savedGrade);
        setSubmitting(false);
        navigateStudentDestination(true);
        return;
      } else {
        setError('بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور.');
        return;
      }
    }

    // Password length validation
    if (trimmedPass.length < 6) {
      setError('كلمة المرور يجب أن لا تقل عن 6 خانات.');
      return;
    }

    // Standard Student Login: Route to destination (preserved route -> dashboard -> grades)
    const alreadyChosen = hasStudentChosenGrade(trimmedEmail);
    const userGrade = localStorage.getItem(`egypt_edu_grade_${trimmedEmail}`) || 'grade-2';

    setSubmitting(true);
    await login(trimmedEmail, 'student', userGrade);
    setSubmitting(false);
    navigateStudentDestination(alreadyChosen);
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailNorm = signupEmail.trim().toLowerCase();
    if (!emailNorm) return;

    localStorage.setItem(`egypt_edu_grade_selected_${emailNorm}`, 'true');
    localStorage.setItem(`egypt_edu_grade_${emailNorm}`, signupGrade);
    localStorage.setItem('egypt_edu_grade_selected', 'true');

    setSubmitting(true);
    await login(emailNorm, 'student', signupGrade);
    setSubmitting(false);
    setShowSignupModal(false);

    const redirectUrl = sessionStorage.getItem('redirect_after_login');
    sessionStorage.removeItem('redirect_after_login');
    if (redirectUrl && redirectUrl !== '/login' && redirectUrl !== '/') {
      onNavigate(redirectUrl);
    } else {
      onNavigate('/dashboard');
    }
    onNavigate('/dashboard');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 sm:px-6 animate-fade-in">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-brand-primary text-white flex items-center justify-center mx-auto shadow-lg shadow-brand-primary/20">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-brand-navy">تسجيل الدخول للمنصة</h2>
          <p className="text-xs sm:text-sm text-textSecondary">
            أهلاً بك مجدداً في منصة المتفوق التعليمية
          </p>
        </div>

        {/* Main Login Card */}
        <Card padding="lg" className="border border-brand-border shadow-soft-lg space-y-5">
          {pendingPlan && (
            <div className="p-3.5 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/40 border border-[#DCE6FC] dark:border-blue-900 text-[#1C276A] dark:text-sky-300 text-xs flex items-center gap-2 animate-fade-in font-bold">
              <Sparkles className="w-4 h-4 shrink-0 text-[#2563EB] dark:text-sky-400" />
              <span>
                يرجى تسجيل الدخول أو إنشاء حساب لمتابعة اشتراكك في{' '}
                {pendingPlan === 'term'
                  ? `باقة الترم بالكامل (${FULL_TERM_PLAN.price} ج.م)`
                  : pendingUnitItem
                    ? `${pendingUnitItem.shortName} (${pendingUnitItem.price} ج.م)`
                    : 'باقة الوحدة / المسار'}.
              </span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-brand-navy mb-1.5">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="student@motafawweq.edu.eg أو admin@motafawweq.edu.eg"
                  className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-brand-border dark:border-slate-700 text-xs sm:text-sm text-brand-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/20 bg-slate-50 dark:bg-slate-800/90 focus:bg-white dark:focus:bg-slate-900 transition-all"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-brand-navy">
                  كلمة المرور
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-[11px] font-semibold text-brand-primary hover:underline"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-brand-border dark:border-slate-700 text-xs sm:text-sm text-brand-navy dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/20 bg-slate-50 dark:bg-slate-800/90 focus:bg-white dark:focus:bg-slate-900 transition-all"
                  dir="ltr"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              disabled={submitting}
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              className="mt-2"
            >
              {submitting ? 'جاري الدخول...' : 'تسجيل الدخول'}
            </Button>
          </form>

          {/* Credentials Helper Cards */}
          <div className="pt-4 border-t border-brand-border/70 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-brand-navy flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-brand-primary" />
                بيانات الدخول المعتمدة للتجربة:
              </span>
              <span className="text-[10px] text-textMuted font-medium">
                انقر لتعبئة الحساب تلقائياً
              </span>
            </div>

            {/* Student Account */}
            <button
              type="button"
              onClick={handleFillStudent}
              className="w-full text-right p-3 bg-blue-50/70 hover:bg-blue-100/70 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 border border-blue-200/80 dark:border-blue-800 rounded-xl transition-all group flex flex-col gap-1.5 cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-brand-primary text-white flex items-center justify-center text-xs shadow-sm">
                    <GraduationCap className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-bold text-brand-navy dark:text-slate-100 group-hover:text-brand-primary transition-colors">
                    تجربة حساب طالب تجريبي
                  </span>
                </div>
                <span className="text-[10px] bg-white dark:bg-slate-800 text-brand-primary dark:text-sky-400 font-bold px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800 shadow-2xs group-hover:border-brand-primary">
                  تعبئة تلقائية ↵
                </span>
              </div>
            </button>
          </div>

          {/* Signup Trigger */}
          <div className="text-center pt-1">
            <p className="text-xs text-textSecondary">
              ليس لديك حساب بعد؟{' '}
              <button
                type="button"
                onClick={() => setShowSignupModal(true)}
                className="font-bold text-brand-primary hover:underline"
              >
                إنشاء حساب طالب جديد
              </button>
            </p>
          </div>
        </Card>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={showForgotModal}
        onClose={() => {
          setShowForgotModal(false);
          setResetSuccess(false);
        }}
        title="استعادة كلمة المرور"
        subtitle="أدخل بريدك الإلكتروني لتلقي رابط إعادة التعيين التجريبي"
        maxWidth="sm"
      >
        <div className="space-y-4">
          {resetSuccess ? (
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 space-y-1">
              <p className="font-bold">تم إرسال رابط التعيين بنجاح!</p>
              <p>تفقّد صندوق الوارد في بريدك الإلكتروني.</p>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-brand-navy mb-1.5">
                  البريد الإلكتروني المسجل
                </label>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={e => setForgotEmail(e.target.value)}
                  placeholder="name@student.edu.eg"
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-border text-xs text-brand-navy"
                  dir="ltr"
                />
              </div>

              <Button
                variant="primary"
                fullWidth
                onClick={() => setResetSuccess(true)}
              >
                إرسال الرابط
              </Button>
            </>
          )}

          <Button
            variant="outline"
            fullWidth
            onClick={() => {
              setShowForgotModal(false);
              setResetSuccess(false);
            }}
          >
            إغلاق
          </Button>
        </div>
      </Modal>

      {/* Sign Up Modal */}
      <Modal
        isOpen={showSignupModal}
        onClose={() => setShowSignupModal(false)}
        title="إنشاء حساب طالب جديد"
        subtitle="انضم فورياً للبدء في دراسة المنهج"
        maxWidth="sm"
      >
        <form onSubmit={handleSignupSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">
              الاسم الكامل للطالب <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={signupName}
              onChange={e => setSignupName(e.target.value)}
              placeholder="مثال: يوسف أحمد عبد الله"
              className="w-full px-4 py-2.5 rounded-xl border border-brand-border text-xs text-brand-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">
              البريد الإلكتروني المدرسي أو الشخصي <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              value={signupEmail}
              onChange={e => setSignupEmail(e.target.value)}
              placeholder="student@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-brand-border text-xs text-brand-navy"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-brand-navy mb-1.5">
              الصف الدراسي
            </label>
            <select
              value={signupGrade}
              onChange={e => setSignupGrade(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-brand-border text-xs text-brand-navy bg-white"
            >
              <option value="grade-1">الصف الأول الثانوي</option>
              <option value="grade-2">الصف الثاني الثانوي</option>
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
          >
            تأكيد التسجيل وبدء التعلم
          </Button>
        </form>
      </Modal>
    </div>
  );
};
