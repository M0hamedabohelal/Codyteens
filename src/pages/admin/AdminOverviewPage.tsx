import React from 'react';
import { useCurriculum } from '../../context/CurriculumContext';
import { mockStudentsList } from '../../data/mockStudents';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import {
  BookOpen,
  Code2,
  FileCheck2,
  Users,
  TrendingUp,
  Sparkles,
  Plus,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Layers
} from 'lucide-react';

export interface AdminOverviewPageProps {
  onTabChange: (tab: 'overview' | 'theoretical' | 'practical' | 'exams' | 'students') => void;
}

export const AdminOverviewPage: React.FC<AdminOverviewPageProps> = ({ onTabChange }) => {
  const { units, programmingLanguages, cumulativeExams } = useCurriculum();

  const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
  const totalTopics = programmingLanguages.reduce((acc, l) => acc + l.topics.length, 0);
  const totalStudents = mockStudentsList.length;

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
      sub: `${programmingLanguages.length} لغات (Python & JS)`,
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
      label: 'الطلاب المسجلين بالمنصة',
      value: totalStudents.toLocaleString('ar-EG'),
      sub: `${totalStudents} حساب طالب مسجل`,
      icon: <Users className="w-6 h-6 text-brand-green" />,
      bg: 'bg-emerald-50',
      action: () => onTabChange('students')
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
          <p className="text-xs sm:text-sm text-textSecondary">
            متابعة حالة المناهج التعليمية، المقررات البرمجية، بنوك الأسئلة، وشؤون الطلاب.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => onTabChange('theoretical')}
          >
            إضافة وحدة دراسية
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => onTabChange('practical')}
          >
            إضافة موضوع برمجي
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Quick Curriculum Health & Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Theoretical Curriculum Overview */}
        <Card padding="lg" className="border border-brand-border bg-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-brand-border">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-5 h-5 text-brand-primary" />
              <h3 className="text-base font-bold text-brand-navy">حالة المنهج النظري</h3>
            </div>
            <button
              onClick={() => onTabChange('theoretical')}
              className="text-xs font-bold text-brand-primary hover:underline"
            >
              عرض الكل ({units.length} وحدات)
            </button>
          </div>

          <div className="space-y-2.5">
            {units.slice(0, 4).map(unit => (
              <div
                key={unit.id}
                className="p-3 rounded-xl bg-slate-50 border border-brand-border flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-brand-primary/10 text-brand-primary font-bold flex items-center justify-center">
                    {unit.unitNumber}
                  </span>
                  <span className="font-bold text-brand-navy truncate max-w-xs">{unit.title}</span>
                </div>
                <div className="flex items-center gap-3 text-textMuted">
                  <span>{unit.lessons.length} دروس</span>
                  <Badge variant="success" size="sm">نشط</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Practical Curriculum Overview */}
        <Card padding="lg" className="border border-brand-border bg-white space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-brand-border">
            <div className="flex items-center gap-2.5">
              <Code2 className="w-5 h-5 text-brand-purple" />
              <h3 className="text-base font-bold text-brand-navy">حالة المسار العملي</h3>
            </div>
            <button
              onClick={() => onTabChange('practical')}
              className="text-xs font-bold text-brand-purple hover:underline"
            >
              عرض الكل ({programmingLanguages.length} مسارات)
            </button>
          </div>

          <div className="space-y-2.5">
            {programmingLanguages.map(lang => (
              <div
                key={lang.id}
                className="p-3 rounded-xl bg-slate-50 border border-brand-border flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-purple-100 text-brand-purple font-mono font-bold flex items-center justify-center">
                    {lang.id === 'python' ? 'Py' : 'JS'}
                  </span>
                  <span className="font-bold text-brand-navy">{lang.nameAr} ({lang.name})</span>
                </div>
                <div className="flex items-center gap-3 text-textMuted">
                  <span>{lang.topics.length} موضوعات برمجية</span>
                  <Badge variant="purple" size="sm">مفعل</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

