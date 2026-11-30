'use client';

/**
 * Real student registry — served by /api/admin/data from the server-side
 * store (accounts captured at login/signup). No mock data, no local edits:
 * the admin sees exactly the accounts the platform has collected.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AdminTable, Column } from '@/features/admin/components/AdminTable';
import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import {
  Users,
  Eye,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  BadgeCheck,
  Loader2,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import {
  buildParentFollowUpMessage,
  buildWhatsAppParentUrl,
} from '@/features/admin/lib/parentReport';

interface StudentUser {
  email: string;
  name: string;
  role: 'student' | 'admin';
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
  createdAt: string | number;
  lastLoginAt?: string | number;
}

const GRADE_NAMES: Record<string, string> = {
  'grade-1': 'الصف الأول الثانوي',
  'grade-2': 'الصف الثاني الثانوي'
};

/** Item id → display name, across both grades (ids are grade-scoped). */
const ITEM_NAMES: Record<string, string> = Object.fromEntries(
  Object.values(GRADE_PRICING).flatMap(g => g.individualItems.map(i => [i.id, i.shortName]))
);

const itemLabel = (id: string) => ITEM_NAMES[id] || id;

const gradeName = (gradeId?: string) => GRADE_NAMES[gradeId || ''] || 'غير محدد';

const formatDateTime = (iso?: string | number) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('ar-EG', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return String(iso);
  }
};

const subscriptionBadge = (type?: StudentUser['subscriptionType'], gradeId?: string) => {
  if (type === 'term') {
    return (
      <Badge variant="success" size="sm">
        {gradeId === 'grade-2' ? 'المنهج كاملاً' : 'اشتراك كامل'}
      </Badge>
    );
  }
  if (type === 'unit') return <Badge variant="purple" size="sm">وحدات مختارة</Badge>;
  return <Badge variant="warning" size="sm">بدون اشتراك</Badge>;
};

export const AdminStudentsPage: React.FC = () => {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentUser | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopyParentReport = async (s: StudentUser) => {
    const msg = buildParentFollowUpMessage(s, ITEM_NAMES);
    await navigator.clipboard.writeText(msg);
    setCopiedEmail(s.email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/data', { credentials: 'same-origin', cache: 'no-store' });
      if (res.status === 403) {
        setLoadError('هذه البيانات متاحة للمشرفين فقط.');
        return;
      }
      if (!res.ok) throw new Error(`failed: ${res.status}`);
      const data = await res.json();
      const users: StudentUser[] = (data.users || []).filter((u: StudentUser) => u.role === 'student');
      setStudents(users);
    } catch {
      setLoadError('تعذر تحميل سجل الطلاب. تأكد من اتصال الخادم ثم أعد المحاولة.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const columns: Column<StudentUser>[] = [
    {
      header: 'اسم الطالب والبريد الإلكتروني',
      render: s => (
        <div>
          <span className="font-bold text-brand-navy dark:text-white block">{s.name}</span>
          <span className="text-[11px] text-textMuted font-mono block mt-0.5" dir="ltr">{s.email}</span>
        </div>
      )
    },
    {
      header: 'الصف الدراسي',
      render: s => (
        <div className="flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-brand-primary" />
          <span className="font-semibold text-brand-navy dark:text-white">{gradeName(s.gradeId)}</span>
        </div>
      )
    },
    {
      header: 'أرقام الهاتف',
      render: s => (
        <div className="space-y-0.5">
          <span className="text-[11px] text-textMuted font-mono block" dir="ltr">
            <Phone className="w-3 h-3 inline ml-1" />
            {s.studentPhone || '—'}
          </span>
          <span className="text-[11px] text-textMuted font-mono block" dir="ltr">
            ولي الأمر: {s.parentPhone || '—'}
          </span>
        </div>
      )
    },
    {
      header: 'حالة الاشتراك',
      render: s => subscriptionBadge(s.subscriptionType, s.gradeId)
    },
    {
      header: 'تاريخ التسجيل',
      render: s => (
        <span className="text-[11px] text-textMuted flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {formatDateTime(s.createdAt)}
        </span>
      )
    },
    {
      header: 'آخر دخول',
      render: s => (
        <span className="text-[11px] text-textMuted">{formatDateTime(s.lastLoginAt)}</span>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {loadError && (
        <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-between gap-2">
          <span>{loadError}</span>
          <Button variant="outline" size="sm" onClick={loadStudents}>إعادة المحاولة</Button>
        </div>
      )}

      <AdminTable<StudentUser>
        title="شؤون الطلاب — السجل الفعلي للمنصة"
        subtitle="الحسابات المسجلة على الخادم كما دخلتها الطلاب بأنفسهم (الاسم، الصف، الهواتف، الاشتراك)"
        data={students}
        columns={columns}
        keyExtractor={s => s.email}
        searchPlaceholder="بحث بالاسم أو البريد الإلكتروني..."
        searchFilter={(s, q) =>
          s.name.includes(q) || s.email.toLowerCase().includes(q.toLowerCase())
        }
        filterOptions={[
          { label: 'الكل', value: 'all' },
          { label: 'الصف الأول الثانوي', value: 'grade-1' },
          { label: 'الصف الثاني الثانوي', value: 'grade-2' }
        ]}
        activeFilter={gradeFilter}
        onFilterChange={setGradeFilter}
        actionsRender={s => {
          const waUrl = buildWhatsAppParentUrl(s, ITEM_NAMES);
          return (
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleCopyParentReport(s)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-brand-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="نسخ رسالة متابعة ولي الأمر"
              >
                {copiedEmail === s.email ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                  title="إرسال متابعة لولي الأمر عبر واتساب"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
              <button
                onClick={() => setSelectedStudent(s)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-brand-primary hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="عرض الملف الكامل"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          );
        }}
      />

      {/* Toolbar: count + manual refresh (data changes as students sign up / log in) */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-bold text-textSecondary flex items-center gap-1.5">
          <Users className="w-4 h-4 text-brand-primary" />
          {loading
            ? 'جاري تحميل السجل...'
            : `${students.length} حساب طالب مسجل فعلياً على الخادم`}
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-primary" />}
        </span>
        <Button
          variant="outline"
          size="sm"
          icon={loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          onClick={loadStudents}
          disabled={loading}
        >
          تحديث السجل
        </Button>
      </div>

      {/* Student Details Modal */}
      {selectedStudent && (
        <Modal
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          title={`ملف الطالب: ${selectedStudent.name}`}
          subtitle={selectedStudent.email}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-brand-border dark:border-slate-700">
              <div>
                <span className="text-textMuted block text-xs">الصف الدراسي</span>
                <span className="font-bold text-brand-navy dark:text-white">{gradeName(selectedStudent.gradeId)}</span>
              </div>
              <div>
                <span className="text-textMuted block text-xs">حالة الاشتراك</span>
                <span className="font-bold text-brand-navy dark:text-white block mt-1">
                  {subscriptionBadge(selectedStudent.subscriptionType, selectedStudent.gradeId)}
                </span>
              </div>
              <div>
                <span className="text-textMuted block text-xs flex items-center gap-1">
                  <Mail className="w-3 h-3" /> البريد الإلكتروني
                </span>
                <span className="font-bold text-brand-navy dark:text-white font-mono" dir="ltr">{selectedStudent.email}</span>
              </div>
              <div>
                <span className="text-textMuted block text-xs flex items-center gap-1">
                  <Phone className="w-3 h-3" /> هاتف الطالب
                </span>
                <span className="font-bold text-brand-navy dark:text-white font-mono" dir="ltr">
                  {selectedStudent.studentPhone || '—'}
                </span>
              </div>
              <div>
                <span className="text-textMuted block text-xs">هاتف ولي الأمر</span>
                <span className="font-bold text-brand-navy dark:text-white font-mono" dir="ltr">
                  {selectedStudent.parentPhone || '—'}
                </span>
              </div>
              <div>
                <span className="text-textMuted block text-xs">الوحدات المشترك بها</span>
                {selectedStudent.subscribedUnitIds?.length ? (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedStudent.subscribedUnitIds.map(id => (
                      <span
                        key={id}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-primary/10 text-brand-primary"
                      >
                        {itemLabel(id)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="font-bold text-brand-navy dark:text-white">لا شيء بعد</span>
                )}
              </div>
              <div>
                <span className="text-textMuted block text-xs flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> تاريخ التسجيل
                </span>
                <span className="font-bold text-brand-navy dark:text-white">{formatDateTime(selectedStudent.createdAt)}</span>
              </div>
              <div>
                <span className="text-textMuted block text-xs">آخر دخول</span>
                <span className="font-bold text-brand-navy dark:text-white">{formatDateTime(selectedStudent.lastLoginAt)}</span>
              </div>
            </div>

            {/* Parent Follow-up Summary Card */}
            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4" />
                  تقرير متابعة ولي الأمر
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyParentReport(selectedStudent)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold hover:bg-emerald-50 cursor-pointer"
                  >
                    {copiedEmail === selectedStudent.email ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> نسخ الرسالة
                      </>
                    )}
                  </button>
                  {(() => {
                    const waUrl = buildWhatsAppParentUrl(selectedStudent, ITEM_NAMES);
                    return waUrl ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> إرسال عبر واتساب
                      </a>
                    ) : (
                      <span className="text-[11px] text-textMuted font-semibold">
                        رقم ولي الأمر غير مسجل بعد
                      </span>
                    );
                  })()}
                </div>
              </div>
              <pre className="whitespace-pre-wrap font-body text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed bg-white/80 dark:bg-slate-900/60 p-2.5 rounded-lg border border-emerald-200/70 dark:border-emerald-800/60">
                {buildParentFollowUpMessage(selectedStudent, ITEM_NAMES)}
              </pre>
            </div>

            <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200 text-[11px] font-semibold flex items-start gap-2">
              <BadgeCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                هذه البيانات كما سجلها الطالب عند إنشاء الحساب أو تسجيل الدخول. تعديل الصف أو الهواتف يتم من الطالب
                نفسه عبر إعادة تسجيل الدخول.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-brand-border dark:border-slate-700">
              <Button variant="outline" size="sm" onClick={() => setSelectedStudent(null)}>
                إغلاق
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
