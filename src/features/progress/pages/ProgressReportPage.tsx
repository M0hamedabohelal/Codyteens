import React, { useMemo, useState } from 'react';
import { useProgress } from '@/features/progress';
import { useCurriculum } from '@/features/curriculum';
import { useAuth } from '@/features/auth';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { ProgressBar } from '@/shared/ui/display/ProgressBar';
import { Breadcrumb } from '@/shared/ui/layout/Breadcrumb';
import { ConfirmationDialog } from '@/shared/ui/feedback/ConfirmationDialog';
import { ProgressResultsTable } from '@/features/progress/components/ProgressResultsTable';
import { BookOpen, Code2, RotateCcw } from 'lucide-react';

export interface ProgressReportPageProps {
  onNavigate: (path: string, param?: string) => void;
}

export const ProgressReportPage: React.FC<ProgressReportPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const {
    progress,
    getTheoreticalProgress,
    getPracticalProgress,
    getOverallProgress,
    recentResults,
    resetProgress,
  } = useProgress();
  const { units, programmingLanguages } = useCurriculum();

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const theoPercent = getTheoreticalProgress();
  const pracPercent = getPracticalProgress();
  const overallPercent = getOverallProgress();

  // (E9) Every count on this page is scoped to the student's own grade.
  // Units, exams, lessons and topics all carry gradeId (enforced by the
  // curriculum data schemas), so unfiltered totals used to mix the other
  // grade's items into this grade's counts.
  const activeGradeId = user?.gradeId || 'grade-2';
  const gradeUnits = useMemo(
    () => units.filter((u) => u.gradeId === activeGradeId),
    [units, activeGradeId],
  );
  const gradeLessonIds = useMemo(
    () => new Set(gradeUnits.flatMap((u) => u.lessons.map((l) => l.id))),
    [gradeUnits],
  );
  const gradeUnitIds = useMemo(() => new Set(gradeUnits.map((u) => u.id)), [gradeUnits]);
  const gradeLanguages = useMemo(
    () => programmingLanguages.filter((l) => l.gradeId === activeGradeId),
    [programmingLanguages, activeGradeId],
  );
  const gradeTopicIds = useMemo(
    () => new Set(gradeLanguages.flatMap((l) => l.topics.map((t) => t.id))),
    [gradeLanguages],
  );

  const totalLessons = useMemo(
    () => gradeUnits.reduce((acc, u) => acc + u.lessons.length, 0),
    [gradeUnits],
  );
  const completedLessonsCount = useMemo(
    () => progress.completedLessons.filter((id) => gradeLessonIds.has(id)).length,
    [progress.completedLessons, gradeLessonIds],
  );
  const completedUnitExamsCount = useMemo(
    () => progress.completedUnitExams.filter((id) => gradeUnitIds.has(id)).length,
    [progress.completedUnitExams, gradeUnitIds],
  );

  const totalTopics = useMemo(
    () => gradeLanguages.reduce((acc, l) => acc + l.topics.length, 0),
    [gradeLanguages],
  );
  const completedTopicsCount = useMemo(
    () => progress.completedTopics.filter((id) => gradeTopicIds.has(id)).length,
    [progress.completedTopics, gradeTopicIds],
  );
  const totalUnits = gradeUnits.length;

  // Calculate average scores from real student exam results (T0.8)
  const { theoAverage, pracAverage } = useMemo(() => {
    const allResults = Object.values(progress.examResults);
    const theoResults = allResults.filter(
      (r) => r.type === 'lesson' || r.type === 'unit_exam' || r.type === 'cumulative_exam',
    );
    const pracResults = allResults.filter(
      (r) => r.type === 'topic' || r.type === 'topic_cumulative',
    );
    return {
      theoAverage:
        theoResults.length > 0
          ? Math.round(
              theoResults.reduce((acc, r) => acc + r.percentage, 0) / theoResults.length,
            )
          : null,
      pracAverage:
        pracResults.length > 0
          ? Math.round(
              pracResults.reduce((acc, r) => acc + r.percentage, 0) / pracResults.length,
            )
          : null,
    };
  }, [progress.examResults]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Top Header & Breadcrumb */}
      <div className="space-y-4">
        <Breadcrumb
          items={[{ label: 'سجل التقدم والتقييمات', active: true }]}
          onHomeClick={() => onNavigate('/dashboard')}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-8 rounded-xl bg-[var(--surface)] border border-[var(--line)] shadow-soft">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="primary" size="sm">
                ملف الإنجاز الأكاديمي
              </Badge>
              <span className="text-xs text-textMuted">• الطالب: {user?.name || 'أحمد مصطفى'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-navy">
              تقرير التقدم ومؤشرات الأداء
            </h1>
          </div>

          <Button
            variant="outline"
            size="sm"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={() => setShowResetConfirm(true)}
            className="self-start sm:self-center shrink-0 text-textMuted hover:text-[var(--danger)]"
          >
            إعادة ضبط التقدم (للتجربة)
          </Button>
        </div>
      </div>

      {/* 1. Overall Big KPI Rings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Overall Card */}
        <Card
          padding="lg"
          className="border border-[var(--line)] bg-[var(--surface)] text-center space-y-3"
        >
          <div className="w-16 h-16 rounded-xl bg-brand-primary text-white mx-auto flex items-center justify-center font-bold text-2xl shadow-lg shadow-brand-primary/20">
            {overallPercent}%
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-navy">الإنجاز الإجمالي</h3>
            <p className="text-xs text-textMuted">المتوسط الموزون بين النظري والعملي</p>
          </div>
          <ProgressBar value={overallPercent} color="primary" size="sm" />
        </Card>

        {/* Theoretical Card */}
        <Card
          padding="lg"
          className="border border-[var(--line)] bg-[var(--surface)] text-center space-y-3"
        >
          <div className="w-16 h-16 rounded-xl bg-brand-primary/10 text-brand-primary mx-auto flex items-center justify-center font-bold text-2xl">
            {theoPercent}%
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-navy">المنهج النظري</h3>
            <p className="text-xs text-textMuted">
              {completedLessonsCount} من {totalLessons} دروس مكتملة
            </p>
          </div>
          <ProgressBar value={theoPercent} color="primary" size="sm" />
        </Card>

        {/* Practical Card */}
        <Card
          padding="lg"
          className="border border-[var(--line)] bg-[var(--surface)] text-center space-y-3"
        >
          <div className="w-16 h-16 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-brand-purple mx-auto flex items-center justify-center font-bold text-2xl">
            {pracPercent}%
          </div>
          <div>
            <h3 className="text-base font-bold text-brand-navy">المسار العملي</h3>
            <p className="text-xs text-textMuted">
              {completedTopicsCount} من {totalTopics} موضوعات منجزة
            </p>
          </div>
          <ProgressBar value={pracPercent} color="purple" size="sm" />
        </Card>
      </div>

      {/* 2. Detailed Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Theoretical Details */}
        <Card
          padding="lg"
          className="border border-[var(--line)] bg-[var(--surface)] space-y-4"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--line)]">
            <div className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-brand-navy">تفاصيل المنهج النظري</h3>
              <p className="text-xs text-textMuted">تكنولوجيا المعلومات والاتصالات</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-brand-border/60">
              <span className="text-textMuted block">الوحدات المكتملة</span>
              <span className="text-lg font-bold text-brand-navy">
                {completedUnitExamsCount}{' '}
                <span className="text-xs font-normal text-textMuted">/ {totalUnits}</span>
              </span>
            </div>

            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-brand-border/60">
              <span className="text-textMuted block">الدروس المنجزة</span>
              <span className="text-lg font-bold text-brand-navy">
                {completedLessonsCount}{' '}
                <span className="text-xs font-normal text-textMuted">/ {totalLessons}</span>
              </span>
            </div>

            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-brand-border/60">
              <span className="text-textMuted block">اختبارات الوحدات المجتازة</span>
              <span className="text-lg font-bold text-brand-green">{completedUnitExamsCount}</span>
            </div>

            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-[var(--line)]/60">
              <span className="text-textMuted block">متوسط درجات النظري</span>
              <span className="text-lg font-bold text-brand-primary">
                {theoAverage !== null ? `${theoAverage}%` : '—'}
              </span>
            </div>
          </div>
        </Card>

        {/* Practical Details */}
        <Card
          padding="lg"
          className="border border-[var(--line)] bg-[var(--surface)] space-y-4"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--line)]">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-brand-purple flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-brand-navy">تفاصيل المسار العملي</h3>
              <p className="text-xs text-textMuted">البرمجة التطبيقية والتفكير الحوسبي</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-[var(--line)]/60">
              <span className="text-textMuted block">لغات البرمجة النشطة</span>
              <span className="text-lg font-bold text-brand-navy">2 (Python & JS)</span>
            </div>

            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-[var(--line)]/60">
              <span className="text-textMuted block">الموضوعات المكتملة</span>
              <span className="text-lg font-bold text-brand-navy">
                {completedTopicsCount}{' '}
                <span className="text-xs font-normal text-textMuted">/ {totalTopics}</span>
              </span>
            </div>

            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-[var(--line)]/60">
              <span className="text-textMuted block">حزم الأسئلة التراكمية</span>
              <span className="text-lg font-bold text-brand-purple">
                {progress.completedTopicCumulative.length}
              </span>
            </div>

            <div className="p-3 bg-[var(--bg-alt)] rounded-xl border border-[var(--line)]/60">
              <span className="text-textMuted block">متوسط درجات البرمجة</span>
              <span className="text-lg font-bold text-brand-purple">
                {pracAverage !== null ? `${pracAverage}%` : '—'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* 4. Exam Results History Table */}
      <ProgressResultsTable recentResults={recentResults} />

      {/* Confirmation Dialog for Reset */}
      <ConfirmationDialog
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={resetProgress}
        title="إعادة ضبط تقدم الطالب"
        message="هل أنت متأكد من إعادة ضبط سجل تقدم الطالب؟ سيتم مسح الدروس المكتملة وإرجاع كافة الاختبارات للحالة الأولى لاختبار دورة التعلم من البداية."
        confirmLabel="نعم، إعادة الضبط"
        cancelLabel="إلغاء"
        isDestructive
      />
    </div>
  );
};
