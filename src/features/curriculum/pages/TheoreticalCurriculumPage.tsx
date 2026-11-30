import React, { useState } from 'react';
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
import { resolveAdminLockReason } from '@/lib/accessControl';
import {
  BookOpen,
  Award,
  Lock,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  Calendar,
  Layers,
  GraduationCap,
  Search,
  X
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
    isUnitTermLocked,
    isExamTermLocked,
    isTerm2Locked,
    getUnitOverride = () => ({ mode: 'default' as const }),
    isUnitAdminLocked = () => false,
    isUnitFreePreview = () => false,
    isExamAdminLocked = () => false,
    isExamFreePreview = () => false,
    isLessonLocked,
    isLessonCompleted,
    isUnitExamLocked,
    isUnitExamCompleted,
    isCumulativeExamLocked,
    isCumulativeExamCompleted,
    getTheoreticalProgress,
    progress,
    setSelectedGradeId,
  } = useProgress();
  const { isAuthenticated, user, setGrade } = useAuth();

  const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
  const isGrade1 = activeGradeId === 'grade-1';
  const [selectedSemester, setSelectedSemester] = useState<'sem-1' | 'sem-2' | 'all'>('sem-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const gradeUnits = units.filter(u => u.gradeId === activeGradeId);
  const gradeExams = cumulativeExams.filter(e => e.gradeId === activeGradeId);
  const currentGrade = mockGrades.find(g => g.id === activeGradeId) || mockGrades[0];

  const handleGradeChange = (newGradeId: string) => {
    setSelectedGradeId(newGradeId);
    setGrade(newGradeId);
    setSelectedSemester('sem-1');
  };

  const theoProgress = getTheoreticalProgress();

  // Filter units and exams by semester for Grade 1, or show all continuously for Grade 2
  const effectiveSemester = isGrade1 && isTerm2Locked && selectedSemester === 'all'
    ? 'sem-1'
    : selectedSemester;

  const semesterUnits = isGrade1 && effectiveSemester !== 'all'
    ? gradeUnits.filter(u => u.semesterId === effectiveSemester)
    : gradeUnits;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilter = normalizedQuery.length > 0 || statusFilter !== 'all';

  const displayedUnits = hasActiveFilter
    ? semesterUnits
        .map(unit => {
          const unitMatches = unit.title.toLowerCase().includes(normalizedQuery);
          const filteredLessons = unit.lessons.filter(lesson => {
            const done = isLessonCompleted(lesson.id);
            if (statusFilter === 'completed' && !done) return false;
            if (statusFilter === 'pending' && done) return false;
            if (!normalizedQuery) return true;
            return (
              unitMatches ||
              lesson.title.toLowerCase().includes(normalizedQuery) ||
              (lesson.description || '').toLowerCase().includes(normalizedQuery)
            );
          });
          return { ...unit, lessons: filteredLessons };
        })
        .filter(unit => unit.lessons.length > 0)
    : semesterUnits;

  const displayedExams = isGrade1 && effectiveSemester !== 'all'
    ? gradeExams.filter(e => e.semesterId === effectiveSemester)
    : gradeExams;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Top Breadcrumb & Status */}
      <div className="space-y-4">
        <Breadcrumb
          items={[{ label: 'المنهج النظري', active: true }]}
          onHomeClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/')}
        />

        {/* Grade Switcher Tabs (Grade 1 vs Grade 2) */}
        <div className="flex items-center gap-2 p-1.5 bg-[var(--bg-alt)] rounded-2xl w-fit overflow-x-auto border border-[var(--line)]">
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
                    ? 'bg-[var(--surface)] text-[var(--primary)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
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

        {/* Stage Overview Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] shadow-nile-1">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="primary" size="sm">{currentGrade.name}</Badge>
              <span className="text-xs text-[var(--ink-muted)] font-bold">
                {isGrade1
                  ? 'مقرر مقسم إلى ترمين (اختبار تراكمي بعد كل وحدة)'
                  : 'مقرر العام كاملاً على بعضه (4 وحدات متصلة)'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--ink)]">
              منهج تكنولوجيا المعلومات والاتصالات — {currentGrade.badge}
            </h1>
          </div>

          <div className="w-full md:w-56 shrink-0 bg-[var(--bg-alt)]/70 p-4 rounded-2xl border border-[var(--line)]">
            <ProgressBar
              value={theoProgress}
              size="md"
              showLabel
              label="مستوى التقدم"
              color="primary"
            />
          </div>
        </div>

        {/* Grade 1 Term Selector OR Grade 2 Continuous Curriculum Notice */}
        {isGrade1 ? (
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--bg-alt)]/75 border border-[var(--line)]">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--primary)]" />
                <span className="text-xs font-bold text-[var(--ink)]">اختر الفصل الدراسي (الترم):</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSelectedSemester('sem-1')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    effectiveSemester === 'sem-1'
                      ? 'bg-[var(--primary)] text-white dark:text-slate-950 shadow-xs'
                      : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)]'
                  }`}
                >
                  الترم الأول (الوحدتان 1 و 2)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSemester('sem-2')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    effectiveSemester === 'sem-2'
                      ? isTerm2Locked
                        ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                        : 'bg-[var(--primary)] text-white dark:text-slate-950 shadow-xs'
                      : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)]'
                  }`}
                >
                  {isTerm2Locked && <Lock className="w-3.5 h-3.5" />}
                  <span>الترم الثاني (الوحدتان 3 و 4)</span>
                  {isTerm2Locked && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-[var(--gold)] font-bold">
                      مغلق
                    </span>
                  )}
                </button>
                {!isTerm2Locked && (
                  <button
                    type="button"
                    onClick={() => setSelectedSemester('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      effectiveSemester === 'all'
                        ? 'bg-[var(--ink)] text-[var(--surface)] shadow-xs'
                        : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] border border-[var(--line)]'
                    }`}
                  >
                    الترمين معاً
                  </button>
                )}
              </div>
            </div>

            {isTerm2Locked && (
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-[var(--ink)] font-bold">
                <Lock className="w-4 h-4 text-[var(--gold)] shrink-0" />
                <span>
                  نحن الآن في الفصل الدراسي الأول — محتوى واختبارات الترم الثاني مقفولة بالكامل حتى بداية الترم الثاني.
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[var(--accent-soft)]/50 border border-[var(--accent)]/20 text-xs text-[var(--ink)] font-bold">
            <Layers className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <span>مقرر الصف الثاني الثانوي متكامل على بعضه بالوحدات فقط (4 وحدات دراسية متصلة على مدار العام مع امتحاناتها التراكمية).</span>
          </div>
        )}
        {/* Quick Search & Status Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ابحث عن درس، مفهوم، أو وحدة..."
              aria-label="البحث في المنهج النظري"
              className="w-full h-10 pr-10 pl-9 rounded-xl bg-[var(--bg-alt)]/70 border border-[var(--line)] text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="p-1 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] absolute left-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] shrink-0">
            {[
              { id: 'all' as const, label: 'الكل' },
              { id: 'pending' as const, label: 'غير مكتمل' },
              { id: 'completed' as const, label: 'مكتمل' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-[var(--surface)] text-[var(--primary)] shadow-2xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Accordion Units List with Interleaved Cumulative Exams */}
      <div className="space-y-6">
        {displayedUnits.length === 0 ? (
          <div className="p-8 text-center bg-[var(--surface)] rounded-[20px] border border-[var(--line)] text-sm text-[var(--ink-muted)] space-y-3">
            <p>
              {hasActiveFilter
                ? 'لا توجد دروس مطابقة لبحثك أو الفلتر المحدد.'
                : 'لا توجد وحدات مسجلة لهذا الفصل الدراسي حالياً.'}
            </p>
            {hasActiveFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
              >
                عرض جميع الدروس
              </Button>
            )}
          </div>
        ) : (
          displayedUnits.map((unit, index) => {
            const associatedCumulativeExam = !hasActiveFilter
              ? displayedExams.find(e =>
                  e.afterUnitId
                    ? e.afterUnitId === unit.id
                    : e.requiredUnitIds && e.requiredUnitIds[e.requiredUnitIds.length - 1] === unit.id
                )
              : undefined;

            const unitTermLocked = isUnitTermLocked(unit.id);
            const unitAdminLocked = isUnitAdminLocked(unit.id);
            const unitFreePreview = isUnitFreePreview(unit.id);
            const unitOverride = getUnitOverride(unit.id);
            const examTermLocked = associatedCumulativeExam ? isExamTermLocked(associatedCumulativeExam.id) : false;
            const examAdminLocked = associatedCumulativeExam ? isExamAdminLocked(associatedCumulativeExam.id) : false;
            const examFreePreview = associatedCumulativeExam ? isExamFreePreview(associatedCumulativeExam.id) : false;

            return (
              <React.Fragment key={unit.id}>
                {/* Unit Accordion */}
                <AccordionUnit
                  unit={unit}
                  termLocked={unitTermLocked}
                  adminLocked={unitAdminLocked}
                  adminLockReason={unitAdminLocked ? resolveAdminLockReason(unitOverride) : undefined}
                  freePreview={unitFreePreview}
                  defaultExpanded={index === 0 && !unitTermLocked && !unitAdminLocked}
                  forceExpanded={hasActiveFilter}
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

                {/* Cumulative Exam Banner */}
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
                                {isGrade1
                                  ? (associatedCumulativeExam.semesterId === 'sem-1'
                                      ? 'اختبار تراكمي • الترم الأول'
                                      : 'اختبار تراكمي • الترم الثاني')
                                  : 'اختبار تراكمي متعدد الوحدات'}
                              </Badge>
                              {!examAdminLocked && examFreePreview && (
                                <Badge variant="success" size="sm">
                                  متاح مجاناً للجميع
                                </Badge>
                              )}
                              {isCumulativeExamCompleted(associatedCumulativeExam.id) && (
                                <span className="text-xs text-brand-green font-bold">
                                  تم الاجتياز بنجاح ✓
                                </span>
                              )}
                            </div>

                            <h2 className="text-base sm:text-lg font-black text-[var(--ink)]">
                              {associatedCumulativeExam.title}
                            </h2>

                            {associatedCumulativeExam.description &&
                            associatedCumulativeExam.description.trim() !== '' && (
                              <p className="text-xs text-[var(--ink-muted)] max-w-xl leading-relaxed">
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
                              onClick={() => onSelectCumulativeExam(associatedCumulativeExam.id)}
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
                              className="sm:w-auto text-[var(--ink-muted)]"
                            >
                              {examAdminLocked
                                ? 'مغلق من الإدارة'
                                : examTermLocked
                                ? 'الترم الثاني مغلق حالياً'
                                : 'أكمل الوحدات السابقة أولاً'}
                            </Button>
                          ) : (
                            <Button
                              variant="accent"
                              size="md"
                              fullWidth
                              className="sm:w-auto shadow-md"
                              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
                              iconPosition="end"
                              onClick={() => onSelectCumulativeExam(associatedCumulativeExam.id)}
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
          })
        )}
      </div>
    </div>
  );
};
