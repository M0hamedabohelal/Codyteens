import React, { useEffect, useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { AdminTab } from '@/features/admin/components/AdminLayout';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import {
  BookOpen,
  Code2,
  FileCheck2,
  Users,
  Plus,
  ArrowLeft,
  Wallet,
  BadgeCheck,
  Banknote,
  ShieldCheck,
} from 'lucide-react';

interface AdminStats {
  students: number;
  admins: number;
  termSubs: number;
  unitSubs: number;
  free: number;
  revenue: number;
  paidStudents: number;
  gradeSubs?: Record<string, { students: number; term: number; unit: number; free: number; revenue: number }>;
  itemBreakdown?: Record<string, Record<string, number>>;
  byGrade: Record<string, number>;
  voucherRedemptions: number;
}

interface VoucherUsageEntry {
  usedCount: number;
  maxUses: number;
  plan: 'term' | 'unit';
}

export interface AdminOverviewPageProps {
  onTabChange: (tab: AdminTab) => void;
}

export const AdminOverviewPage: React.FC<AdminOverviewPageProps> = ({ onTabChange }) => {
  const { units, programmingLanguages, cumulativeExams } = useCurriculum();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [voucherUsage, setVoucherUsage] = useState<Record<string, VoucherUsageEntry>>({});
  const [selectedGrade, setSelectedGrade] = useState<'grade-1' | 'grade-2'>('grade-1');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/data', { credentials: 'same-origin', cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setStats(data.stats ?? null);
        setVoucherUsage(data.voucherUsage ?? {});
      } catch {
        // keep skeleton values — the dashboard still renders curriculum data
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
  const totalTopics = programmingLanguages.reduce((acc, l) => acc + l.topics.length, 0);
  const totalStudents = stats?.students ?? 0;
  const gradeStats = stats?.gradeSubs?.[selectedGrade];

  const kpis = [
    {
      label: 'إجمالي الوحدات النظرية',
      value: units.length,
      sub: `${totalLessons} درساً مسجلاً`,
      icon: <BookOpen className="w-6 h-6 text-brand-primary" />,
      bg: 'bg-brand-primary/10',
      action: () => onTabChange('theoretical')
    },
    {
      label: 'الموضوعات البرمجية',
      value: totalTopics,
      sub: `${programmingLanguages.length} مسارات عملية عبر الصفين`,
      icon: <Code2 className="w-6 h-6 text-brand-purple" />,
      bg: 'bg-purple-50',
      action: () => onTabChange('practical')
    },
    {
      label: 'الامتحانات التراكمية والشاملة',
      value: cumulativeExams.length + units.length,
      sub: 'امتحانات تراكمية ووحدات',
      icon: <FileCheck2 className="w-6 h-6 text-brand-cyan" />,
      bg: 'bg-sky-50',
      action: () => onTabChange('exams')
    },
    {
      label: 'الطلاب المسجلين فعلياً',
      value: totalStudents.toLocaleString('ar-EG'),
      sub: stats
        ? `${stats.paidStudents.toLocaleString('ar-EG')} طالب مدفوع من أصل ${totalStudents.toLocaleString('ar-EG')}`
        : 'جاري تحميل بيانات التسجيل...',
      icon: <Users className="w-6 h-6 text-brand-green" />,
      bg: 'bg-emerald-50',
      action: () => onTabChange('students')
    },
    {
      label: 'إجمالي الإيرادات',
      value: `${(stats?.revenue ?? 0).toLocaleString('ar-EG')} ج.م`,
      sub: stats
        ? `اشتراكات مفعلة: ${stats.termSubs.toLocaleString('ar-EG')} ترم كامل • ${stats.unitSubs.toLocaleString('ar-EG')} وحدات/لغات`
        : 'جاري حساب الإيرادات...',
      icon: <Banknote className="w-6 h-6 text-brand-yellow" />,
      bg: 'bg-amber-50',
      action: () => onTabChange('pricing')
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-xl bg-white border border-brand-border shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">لوحة التحكم الإدارية</Badge>
          <h1 className="text-2xl sm:text-3xl font-black text-brand-navy">
            نظرة عامة على النظام والمناهج
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="primary"
            size="sm"
            icon={<ShieldCheck className="w-4 h-4" />}
            onClick={() => onTabChange('access')}
          >
            التحكم في القفل والفتح
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Users className="w-4 h-4" />}
            onClick={() => onTabChange('students')}
          >
            تفعيل اشتراكات الطلاب
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid — لوحة المؤشرات العامة */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi, idx) => (
          <Card
            key={idx}
            padding="md"
            hoverable
            onClick={kpi.action}
            className="cursor-pointer border border-brand-border bg-white transition-all space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 rounded-2xl ${kpi.bg} flex items-center justify-center`}>
                {kpi.icon}
              </div>
              <span className="text-xs font-bold text-brand-primary flex items-center gap-0.5">
                <span>إدارة</span>
                <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />
              </span>
            </div>

            <div>
              <span className="text-2xl font-black text-brand-navy block">{kpi.value}</span>
              <h4 className="text-xs font-bold text-textSecondary mt-0.5">{kpi.label}</h4>
              <p className="text-[11px] text-textMuted mt-1">{kpi.sub}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Subscriptions & Vouchers — real collected data */}
      <Card padding="lg" className="border border-brand-border bg-white space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-brand-border">
          <div className="flex items-center gap-2.5">
            <BadgeCheck className="w-5 h-5 text-brand-green" />
            <h3 className="text-base font-bold text-brand-navy">الاشتراكات وأكواد الشحن</h3>
          </div>
          <button
            onClick={() => onTabChange('pricing')}
            className="text-xs font-bold text-brand-primary hover:underline"
          >
            تعديل أسعار الاشتراك
          </button>
        </div>

        {/* Grade switch — الصف الأول / الصف الثاني */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
            {Object.values(GRADE_PRICING).map(grade => (
              <button
                key={grade.gradeId}
                onClick={() => setSelectedGrade(grade.gradeId as 'grade-1' | 'grade-2')}
                className={`px-3.5 py-1.5 rounded-lg transition-all ${
                  selectedGrade === grade.gradeId
                    ? 'bg-white dark:bg-slate-900 text-brand-primary shadow-xs font-black'
                    : 'text-textSecondary hover:text-brand-navy dark:hover:text-white'
                }`}
              >
                {grade.gradeName}
              </button>
            ))}
          </div>

          {gradeStats && (
            <p className="text-[11px] font-bold text-textSecondary">
              إجمالي طلاب الصف: {gradeStats.students.toLocaleString('ar-EG')} — المدفوع:{' '}
              {(gradeStats.term + gradeStats.unit).toLocaleString('ar-EG')} (
              {gradeStats.students > 0
                ? Math.round(((gradeStats.term + gradeStats.unit) / gradeStats.students) * 100)
                : 0}
              %) — ترم كامل: {gradeStats.term.toLocaleString('ar-EG')} — وحدات/لغات:{' '}
              {gradeStats.unit.toLocaleString('ar-EG')} — إيرادات الصف:{' '}
              <span className="text-brand-green">{gradeStats.revenue.toLocaleString('ar-EG')} ج.م</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'طلاب الصف', value: gradeStats?.students ?? 0, tone: 'text-brand-navy' },
            { label: 'اشتراك ترم كامل', value: gradeStats?.term ?? 0, tone: 'text-brand-green' },
            { label: 'اشتراك وحدات/لغات محددة', value: gradeStats?.unit ?? 0, tone: 'text-brand-cyan' },
            { label: 'بدون اشتراك', value: gradeStats?.free ?? 0, tone: 'text-textMuted' }
          ].map(item => (
            <div key={item.label} className="p-3.5 rounded-xl bg-slate-50 border border-brand-border text-center">
              <span className={`text-2xl font-black block ${item.tone}`}>{item.value}</span>
              <span className="text-[11px] font-bold text-textSecondary mt-1 block">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Per-unit / per-language buyer counts — للصف المحدد */}
        {stats?.itemBreakdown && (
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-textSecondary">
              مشتريات محددة — عدد الطلاب الذين اشتروا كل وحدة أو لغة برمجة (مشتركي الباقات الجزئية)
            </h4>
            <div className="p-3.5 rounded-xl border border-brand-border dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-brand-navy dark:text-white">
                  {GRADE_PRICING[selectedGrade]?.gradeName}
                </span>
                <span className="text-[11px] text-textMuted">
                  {stats.byGrade[selectedGrade] || 0} طلاب مسجلين في هذا الصف
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {GRADE_PRICING[selectedGrade]?.individualItems.map(item => {
                  const count = stats.itemBreakdown?.[selectedGrade]?.[item.id] ?? 0;
                  const isTheoretical = item.category === 'theoretical';
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-brand-border dark:border-slate-700"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`text-[10px] font-black px-1.5 py-0.5 rounded shrink-0 ${
                            isTheoretical
                              ? 'bg-brand-primary/10 text-brand-primary'
                              : 'bg-purple-100 text-brand-purple'
                          }`}
                        >
                          {isTheoretical ? 'وحدة' : 'لغة'}
                        </span>
                        <span className="text-[11px] font-bold text-brand-navy dark:text-white truncate">
                          {item.shortName}
                        </span>
                      </span>
                      <span className={`text-sm font-black shrink-0 ${count > 0 ? 'text-brand-green' : 'text-textMuted'}`}>
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {Object.keys(voucherUsage).length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-textSecondary">
                استخدام أكواد الشحن (فعلي — محفوظ على الخادم — كل الصفوف: {stats?.voucherRedemptions ?? 0} عملية شحن)
              </h4>
              <Button variant="outline" size="sm" onClick={() => onTabChange('vouchers')}>
                إدارة وتوليد الأكواد
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Object.entries(voucherUsage).map(([code, usage]) => (
                <div
                  key={code}
                  className="p-3 rounded-xl bg-slate-50 border border-brand-border flex items-center justify-between text-xs"
                >
                  <span className="font-mono font-bold text-brand-navy" dir="ltr">{code}</span>
                  <div className="flex items-center gap-2.5 text-textMuted">
                    <span>
                      {usage.usedCount} / {usage.maxUses} استخدام
                    </span>
                    <Badge variant={usage.plan === 'term' ? 'success' : 'purple'} size="sm">
                      {usage.plan === 'term' ? 'ترم' : 'وحدات'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-brand-border text-xs">
            <span className="font-semibold text-textMuted">لم تُنشأ أكواد شحن بعد في قاعدة البيانات.</span>
            <Button variant="outline" size="sm" onClick={() => onTabChange('vouchers')}>
              إنشاء دفعة أكواد
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

