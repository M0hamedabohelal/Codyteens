import React from 'react';
import { useCurriculum } from '../context/CurriculumContext';
import { useProgress } from '../context/ProgressContext';
import { AccordionUnit } from '../components/curriculum/AccordionUnit';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Breadcrumb } from '../components/common/Breadcrumb';
import { ProgressBar } from '../components/common/ProgressBar';
import { Lesson, Unit, CumulativeExam } from '../types';
import {
  BookOpen,
  Award,
  Lock,
  CheckCircle2,
  Sparkles,
  ArrowLeft,
  FileCheck2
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
    demoUnlockAll,
    toggleDemoUnlockAll
  } = useProgress();

  const theoProgress = getTheoreticalProgress();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-fade-in">
      {/* Top Breadcrumb & Status */}
      <div className="space-y-4">
        <Breadcrumb
          items={[{ label: 'المنهج النظري', active: true }]}
          onHomeClick={() => onNavigate('/dashboard')}
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-xl bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 shadow-soft">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs text-textMuted font-bold">4 وحدات دراسية</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-brand-navy">
              منهج تكنولوجيا المعلومات والاتصالات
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

      {/* 4 Accordion Units List with Interleaved Cumulative Exams */}
      <div className="space-y-6">
        {units.map((unit, index) => {
          // Check if there is a cumulative exam after this unit:
          // e.g., cum-exam-1-2 after Unit 2 (index 1), cum-exam-1-3 after Unit 3 (index 2), cum-exam-1-4 after Unit 4 (index 3)
          let associatedCumulativeExam: CumulativeExam | undefined = undefined;
          if (index === 1) {
            associatedCumulativeExam = cumulativeExams.find(e => e.id === 'cum-exam-1-2');
          } else if (index === 2) {
            associatedCumulativeExam = cumulativeExams.find(e => e.id === 'cum-exam-1-3');
          } else if (index === 3) {
            associatedCumulativeExam = cumulativeExams.find(e => e.id === 'cum-exam-1-4');
          }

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
                        ? 'border-emerald-300 bg-gradient-to-r from-emerald-50/70 to-white'
                        : !isCumulativeExamLocked(associatedCumulativeExam.id)
                        ? 'border-brand-purple/60 bg-gradient-to-r from-purple-50/70 via-white to-brand-secondaryBg ring-2 ring-brand-purple/20 shadow-soft'
                        : 'border-dashed border-slate-300 bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            isCumulativeExamCompleted(associatedCumulativeExam.id)
                              ? 'bg-emerald-100 text-brand-green'
                              : !isCumulativeExamLocked(associatedCumulativeExam.id)
                              ? 'bg-brand-purple text-white shadow-md shadow-brand-purple/20'
                              : 'bg-slate-200 text-slate-400'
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

                          <h3 className="text-base sm:text-lg font-black text-brand-navy">
                            {associatedCumulativeExam.title}
                          </h3>

                          {associatedCumulativeExam.description &&
                          associatedCumulativeExam.description.trim() !== '' &&
                          !associatedCumulativeExam.description.includes('تقييم شامل يقيس استيعاب المفاهيم الأساسية') && (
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
        })}
      </div>
    </div>
  );
};

