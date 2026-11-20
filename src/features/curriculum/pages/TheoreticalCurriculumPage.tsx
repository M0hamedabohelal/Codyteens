import React from 'react';
import { useCurriculum } from '@/features/curriculum';
import { useProgress } from '@/features/progress';
import { useAuth } from '@/features/auth';
import { AccordionUnit } from '@/features/curriculum/components/AccordionUnit';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { Lesson, Unit, CumulativeExam } from '@/shared/types';
import { mockGrades } from '@/features/curriculum/data/mockCurriculum';
import {
  BookOpen,
  Award,
  Lock,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  FileCheck2,
  GraduationCap
} from 'lucide-react';

export interface TheoreticalCurriculumPageProps {
  onNavigate: (path: string, param?: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onSelectLessonQuiz?: (lessonId: string) => void;
  onSelectLessonPdf?: (lessonId: string) => void;
  onSelectUnitExam: (unitId: string) => void;
  onSelectCumulativeExam: (examId: string) => void;
}

export const TheoreticalCurriculumPage: React.FC<TheoreticalCurriculumPageProps> = ({
  onNavigate,
  onSelectLesson,
  onSelectLessonQuiz,
  onSelectLessonPdf,
  onSelectUnitExam,
  onSelectCumulativeExam
}) => {
  const { units, cumulativeExams } = useCurriculum();
  const {
    isLessonLocked,
    isLessonCompleted,
    isUnitExamLocked,
    isUnitExamCompleted,
    isCumulativeExamLocked,
    isCumulativeExamCompleted,
    getTheoreticalProgress,
    progress,
    setSelectedGradeId,
    demoUnlockAll,
    toggleDemoUnlockAll
  } = useProgress();
  const { isAuthenticated, user, setGrade } = useAuth();

  const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
  const gradeUnits = units.filter(u => u.gradeId === activeGradeId);
  const gradeExams = cumulativeExams.filter(e => e.gradeId === activeGradeId);
  const currentGrade = mockGrades.find(g => g.id === activeGradeId) || mockGrades[0];

  const handleGradeChange = (newGradeId: string) => {
    setSelectedGradeId(newGradeId);
    setGrade(newGradeId);
  };

  const theoProgress = getTheoreticalProgress();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Top Breadcrumb & Status */}
      <div className="space-y-4">
        <Breadcrumb
          items={[{ label: 'المنهج النظري', active: true }]}
          onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
        />

        {/* Grade Switcher Tabs */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl w-fit overflow-x-auto border border-brand-border/60">
          {mockGrades.map((g) => {
            const isSelected = g.id === activeGradeId;
            const isEnrolled = user?.gradeId === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleGradeChange(g.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer select-none ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 text-brand-primary shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-brand-navy'
                }`}
              >
                <span>{g.name}</span>
                {isEnrolled && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                    صفك المسجل
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="primary" size="sm">{currentGrade.name}</Badge>
              <span className="text-xs text-textMuted font-bold">{gradeUnits.length} وحدات دراسية</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-brand-navy">
              منهج تكنولوجيا المعلومات والاتصالات — {currentGrade.badge}
            </h1>
          </div>

          <div className="w-full md:w-56 shrink-0 bg-brand-secondaryBg/70 dark:bg-slate-800/80 p-4 rounded-2xl border border-brand-border dark:border-slate-700">
            <ProgressBar
              value={theoProgress}
              size="md"
              showLabel
              label="مستوى التقدم"
              color="primary"
            />
          </div>
        </div>
      </div>

      {/* Accordion Units List with Interleaved Cumulative Exams */}
      <div className="space-y-6">
        {gradeUnits.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-brand-border text-sm text-textMuted">
            لا توجد وحدات مسجلة لهذه المرحلة حالياً.
          </div>
        ) : (
          gradeUnits.map((unit, index) => {
            const associatedCumulativeExam = gradeExams.find(e =>
              e.afterUnitId
                ? e.afterUnitId === unit.id
                : e.requiredUnitIds && e.requiredUnitIds[e.requiredUnitIds.length - 1] === unit.id
            );

          return (
            <React.Fragment key={unit.id}>
              {/* Unit Accordion */}
              <AccordionUnit
                unit={unit}
                defaultExpanded={index <= 1} // expand first two by default
                isLessonLocked={isLessonLocked}
                isLessonCompleted={isLessonCompleted}
                isUnitExamLocked={isUnitExamLocked}
                isUnitExamCompleted={isUnitExamCompleted}
                examResults={progress.examResults}
                onSelectLesson={lesson => onSelectLesson(lesson.id)}
                onSelectLessonQuiz={lesson => {
                  if (onSelectLessonQuiz) {
                    onSelectLessonQuiz(lesson.id);
                  } else {
                    onNavigate(`/curriculum/quiz/${lesson.id}`);
                  }
                }}
                onSelectLessonPdf={lesson => {
                  if (onSelectLessonPdf) {
                    onSelectLessonPdf(lesson.id);
                  } else {
                    onNavigate(`/curriculum/lesson/${lesson.id}?section=pdf`);
                  }
                }}
                onStartUnitExam={u => onSelectUnitExam(u.id)}
              />

              {/* Cumulative Exam Banner after Units 2, 3, and 4 */}
              {associatedCumulativeExam && (
                <div className="py-2">
                  <Card
                    padding="lg"
                    className={`border-2 transition-all duration-300 ${
                      isCumulativeExamCompleted(associatedCumulativeExam.id)
                        ? 'border-emerald-400/50 bg-emerald-50/50 dark:bg-emerald-950/20'
                        : !isCumulativeExamLocked(associatedCumulativeExam.id)
                        ? 'border-[var(--accent)]/50 bg-[var(--surface)] ring-2 ring-[var(--accent)]/15 shadow-soft'
                        : 'border-dashed border-[var(--line)] bg-[var(--bg-alt)]/60 opacity-75'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            isCumulativeExamCompleted(associatedCumulativeExam.id)
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : !isCumulativeExamLocked(associatedCumulativeExam.id)
                              ? 'bg-[var(--accent)] text-white dark:text-slate-950 shadow-md shadow-[var(--accent)]/20'
                              : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]'
                          }`}
                        >
                          {isCumulativeExamCompleted(associatedCumulativeExam.id) ? (
                            <CheckCircle2 className="w-6 h-6" />
                          ) : !isCumulativeExamLocked(associatedCumulativeExam.id) ? (
                            <Award className="w-6 h-6" />
                          ) : (
                            <Lock className="w-6 h-6" />
                          )}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge
                              variant={
                                isCumulativeExamCompleted(associatedCumulativeExam.id)
                                  ? 'success'
                                  : !isCumulativeExamLocked(associatedCumulativeExam.id)
                                  ? 'purple'
                                  : 'muted'
                              }
                              size="sm"
                              icon={<Sparkles className="w-3 h-3" />}
                            >
                              اختبار تراكمي متعدد الوحدات
                            </Badge>
                            {isCumulativeExamCompleted(associatedCumulativeExam.id) && (
                              <span className="text-xs text-brand-green font-bold">
                                تم الاجتياز بنجاح ✓
                              </span>
                            )}
                          </div>

                          <h2 className="text-base sm:text-lg font-black text-brand-navy">
                            {associatedCumulativeExam.title}
                          </h2>

                          {associatedCumulativeExam.description &&
                          associatedCumulativeExam.description.trim() !== '' && (
                            <p className="text-xs text-textSecondary max-w-xl leading-relaxed">
                              {associatedCumulativeExam.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
                        {isCumulativeExamCompleted(associatedCumulativeExam.id) ? (
                          <Button
                            variant="secondary"
                            size="md"
                            fullWidth
                            onClick={() => onSelectCumulativeExam(associatedCumulativeExam!.id)}
                            className="sm:w-auto"
                          >
                            مراجعة الاختبار
                          </Button>
                        ) : isCumulativeExamLocked(associatedCumulativeExam.id) ? (
                          <Button
                            variant="ghost"
                            size="md"
                            disabled
                            fullWidth
                            icon={<Lock className="w-4 h-4" />}
                            className="sm:w-auto text-slate-400"
                          >
                            أكمل الوحدات السابقة أولاً
                          </Button>
                        ) : (
                          <Button
                            variant="primary"
                            size="md"
                            fullWidth
                            className="bg-brand-purple hover:bg-brand-purple/90 sm:w-auto shadow-md"
                            icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
                            iconPosition="end"
                            onClick={() => onSelectCumulativeExam(associatedCumulativeExam!.id)}
                          >
                            بدء الاختبار التراكمي
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              )}
            </React.Fragment>
          );
        }))}
      </div>
    </div>
  );
};

