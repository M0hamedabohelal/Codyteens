import React from 'react';
import { Lesson } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Video, FileText, Lock, ArrowLeft, Clock } from 'lucide-react';
import { LessonIcon } from '@/shared/icons/LessonIcon';

export interface LessonCardProps {
  lesson: Lesson;
  isCompleted: boolean;
  isLocked: boolean;
  isCurrent?: boolean;
  onSelect: (lesson: Lesson) => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({
  lesson,
  isCompleted,
  isLocked,
  isCurrent,
  onSelect
}) => {
  return (
    <Card
      padding="md"
      hoverable={!isLocked}
      className={`transition-all duration-200 border ${
        isCurrent
          ? 'border-brand-primary ring-2 ring-brand-primary/15 bg-white dark:bg-slate-900'
          : isLocked
          ? 'opacity-70 bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
          : 'bg-white dark:bg-slate-900 border-brand-border dark:border-slate-800 hover:border-brand-primary/40'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left/Content info */}
        <div className="flex items-start gap-3.5">
          {/* Status Indicator Icon */}
          <div className="shrink-0 mt-0.5">
            {isCompleted ? (
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            ) : isLocked ? (
              <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500 flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold text-textMuted">الدرس {lesson.lessonNumber}</span>
              {isCurrent && <Badge variant="primary" size="sm">متاح الآن</Badge>}
            </div>

            <h4
              className={`text-sm sm:text-base font-bold transition-colors ${
                isLocked ? 'text-textMuted' : 'text-brand-navy hover:text-brand-primary'
              }`}
            >
              {lesson.title}
            </h4>

            {/* Media Indicators */}
            <div className="flex items-center gap-3 mt-2.5 text-xs text-textMuted">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {lesson.durationMinutes} دقيقة
              </span>
              <span className="flex items-center gap-1">
                <Video className="w-3.5 h-3.5 text-brand-primary" />
                شرح بالفيديو
              </span>
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-brand-purple" />
                ملخص PDF
              </span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
          {isCompleted ? (
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => onSelect(lesson)}
              className="sm:w-auto"
            >
              مراجعة الدرس
            </Button>
          ) : isLocked ? (
            <Button
              variant="ghost"
              size="sm"
              disabled
              fullWidth
              icon={<Lock className="w-3.5 h-3.5" />}
              className="sm:w-auto text-slate-400"
            >
              أكمل السابق أولاً
            </Button>
          ) : (
            <Button
              variant="primary"
              size="sm"
              fullWidth
              icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
              iconPosition="end"
              onClick={() => onSelect(lesson)}
              className="sm:w-auto"
            >
              ابدأ الدرس
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

