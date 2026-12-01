import React, { useState } from 'react';
import { Unit, Lesson, ExamResult } from '@/shared/types';
import { CheckCircle2, ChevronDown, FileText, Lock, Play } from 'lucide-react';
import { UnitIcon } from './UnitIcon';
import { LessonRow } from './LessonRow';
import { UnitExamCard } from './UnitExamCard';

export interface AccordionUnitProps {
  unit: Unit;
  defaultExpanded?: boolean;
  forceExpanded?: boolean;
  termLocked?: boolean;
  adminLocked?: boolean;
  adminLockReason?: string;
  freePreview?: boolean;
  isLessonLocked: (lessonId: string, unitId: string) => boolean;
  isLessonCompleted: (lessonId: string) => boolean;
  isUnitExamLocked: (unitId: string) => boolean;
  isUnitExamCompleted: (unitId: string) => boolean;
  examResults?: Record<string, ExamResult>;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectLessonQuiz?: (lesson: Lesson) => void;
  onSelectLessonPdf?: (lesson: Lesson) => void;
  onStartUnitExam: (unit: Unit) => void;
}

export const AccordionUnit: React.FC<AccordionUnitProps> = ({
  unit,
  defaultExpanded = true,
  forceExpanded = false,
  termLocked = false,
  adminLocked = false,
  adminLockReason,
  freePreview = false,
  isLessonLocked,
  isLessonCompleted,
  isUnitExamLocked,
  isUnitExamCompleted,
  onSelectLesson,
  onSelectLessonQuiz,
  onSelectLessonPdf,
  onStartUnitExam,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded && !adminLocked);
  const isExpanded = forceExpanded || expanded;

  const completedLessonsCount = unit.lessons.filter(l => isLessonCompleted(l.id)).length;
  const totalLessons = unit.lessons.length;
  const examDone = isUnitExamCompleted(unit.id);
  const examLocked = isUnitExamLocked(unit.id);
  const progressPercent = totalLessons > 0 ? Math.round((completedLessonsCount / totalLessons) * 100) : 0;

  return (
    <div
      className={`rounded-[20px] border border-[var(--line)] bg-[var(--surface)] shadow-nile-1 overflow-hidden transition-all duration-300 border-r-4 ${
        adminLocked
          ? 'border-r-amber-500/60 opacity-90'
          : examDone
          ? 'border-r-[var(--success)]'
          : !examLocked
          ? 'border-r-[var(--primary)]'
          : 'border-r-[var(--line)]'
      }`}
    >
      <div
        onClick={() => setExpanded(!expanded)}
        className="p-4 sm:p-5 cursor-pointer hover:bg-[var(--bg-alt)]/50 transition-colors flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <UnitIcon unitNumber={unit.unitNumber} />

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-block px-3 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-bold">
                الوحدة {unit.unitNumber}
              </span>
              {!adminLocked && freePreview && (
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-[var(--success)] border border-emerald-500/25 text-[11px] font-bold">
                  متاح مجاناً للجميع
                </span>
              )}
            </div>

            <h2 className="text-sm sm:text-base lg:text-lg font-black text-[var(--ink)] truncate sm:whitespace-normal">
              {unit.title}
            </h2>

            <div className="flex items-center gap-3 pt-0.5 text-xs font-bold text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 fill-[var(--primary)] text-[var(--primary)] rtl:rotate-180" />
                <span>{totalLessons} دروس</span>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
                <span>اختبار الوحدة</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {adminLocked ? (
            <div
              title={adminLockReason}
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-bold text-xs"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>مغلق من الإدارة</span>
            </div>
          ) : termLocked ? (
            <div className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] font-bold text-xs">
              <Lock className="w-3.5 h-3.5" />
              <span>مغلق — الترم الثاني</span>
            </div>
          ) : examDone ? (
            <div className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-[var(--success)]/12 text-[var(--success)] border border-[var(--success)]/25 font-bold text-xs shadow-2xs">
              <span>مكتملة</span>
              <CheckCircle2 className="w-4 h-4 fill-[var(--success)] text-[var(--surface)]" />
            </div>
          ) : (
            <div className="flex flex-col items-start gap-1">
              <span className="text-xs sm:text-sm font-black text-[var(--ink)]">
                {progressPercent}%
              </span>
              <div className="w-24 sm:w-32 md:w-36 h-2 bg-[var(--bg-alt)] rounded-full overflow-hidden border border-[var(--line)]">
                <div
                  className="h-full bg-[var(--success)] rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-bold text-[var(--ink-muted)]">
                {completedLessonsCount} من {totalLessons} دروس
              </span>
            </div>
          )}

          <div className="w-9 h-9 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center transition-all hover:opacity-90 shrink-0">
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="p-3.5 sm:p-5 bg-[var(--surface)] space-y-2.5 sm:space-y-3 border-t border-[var(--line)]/60 animate-fade-in">
          {unit.lessons.map(lesson => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              completed={isLessonCompleted(lesson.id)}
              locked={isLessonLocked(lesson.id, unit.id)}
              onSelectLesson={onSelectLesson}
              onSelectLessonQuiz={onSelectLessonQuiz}
              onSelectLessonPdf={onSelectLessonPdf}
            />
          ))}

          <UnitExamCard
            unit={unit}
            examDone={examDone}
            examLocked={examLocked}
            termLocked={termLocked}
            onStartUnitExam={onStartUnitExam}
          />
        </div>
      )}
    </div>
  );
};
