import React from 'react';
import { Lesson, ExamResult } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Lock, ArrowLeft, RotateCcw, Award } from 'lucide-react';
import { QuizIcon } from '@/shared/icons/QuizIcon';

export interface LessonQuizCardProps {
  lesson: Lesson;
  unitNumber: number;
  isCompleted: boolean;
  isLocked: boolean;
  examResult?: ExamResult;
  onSelect: (lesson: Lesson) => void;
}

export const LessonQuizCard: React.FC<LessonQuizCardProps> = ({
  lesson,
  unitNumber,
  isCompleted,
  isLocked,
  examResult,
  onSelect
}) => {
  const isCurrent = !isCompleted && !isLocked;

  return (
    <div className="relative sm:mr-6 transition-all duration-200">
      {/* Decorative vertical branch line for visual hierarchy */}
      <div className="hidden sm:block absolute -top-3 right-6 w-0.5 h-3 bg-brand-border dark:bg-slate-800" />

      <Card
        padding="sm"
        hoverable={!isLocked}
        className={`transition-all duration-200 border ${
          isCompleted
            ? 'border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20'
            : isCurrent
            ? 'border-brand-purple/50 dark:border-purple-800/60 ring-2 ring-brand-purple/15 bg-white dark:bg-slate-900 shadow-soft-sm'
            : 'opacity-70 bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-1">
          {/* Content Info */}
          <div className="flex items-center gap-3">
            {/* Status Icon */}
            <div className="shrink-0">
              {isCompleted ? (
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center justify-center">
                  <QuizIcon className="w-6 h-6" />
                </div>
              ) : isLocked ? (
                <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold">
                  <QuizIcon className="w-6 h-6" />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <Badge variant={isCompleted ? 'success' : isCurrent ? 'purple' : 'muted'} size="sm">
                  اختبار درس {lesson.lessonNumber}
                </Badge>
                <span className="text-xs text-textMuted">
                  {lesson.questions.length} أسئلة
                </span>
                {isCompleted && examResult && (
                  <span className="text-xs font-bold text-brand-green">
                    النتيجة: {examResult.percentage}%
                  </span>
                )}
              </div>

              <h4
                className={`text-xs sm:text-sm font-bold transition-colors ${
                  isLocked
                    ? 'text-textMuted'
                    : isCompleted
                    ? 'text-brand-navy dark:text-slate-200'
                    : 'text-brand-navy dark:text-slate-100 hover:text-brand-purple'
                }`}
              >
                اختبار المفاهيم الأساسية: {lesson.title}
              </h4>
            </div>
          </div>

          {/* Action Button */}
          <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
            {isCompleted ? (
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={() => onSelect(lesson)}
                className="sm:w-auto text-xs py-1.5"
              >
                إعادة الاختبار
              </Button>
            ) : isLocked ? (
              <Button
                variant="ghost"
                size="sm"
                disabled
                fullWidth
                icon={<Lock className="w-3.5 h-3.5" />}
                className="sm:w-auto text-xs py-1.5 text-slate-400"
              >
                أكمل الدرس أولاً
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                fullWidth
                icon={<ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />}
                iconPosition="end"
                onClick={() => onSelect(lesson)}
                className="sm:w-auto text-xs py-1.5 bg-brand-purple hover:bg-brand-purple/90 border-transparent shadow-sm"
              >
                بدء اختبار الدرس
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

