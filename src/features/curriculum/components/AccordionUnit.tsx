import React, { useState } from 'react';
import { Unit, Lesson, ExamResult } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import {
  ChevronDown,
  Award,
  Lock,
  CheckCircle2,
  Check,
  ArrowLeft,
  Play,
  FileText,
  HelpCircle,
  BookOpen
} from 'lucide-react';
import { isValidPdfUrl } from '@/shared/lib';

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

const renderUnitIcon = (unitNumber: number) => {
  if (unitNumber === 1) {
    return (
      <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs">
        <svg className="w-7 h-7 sm:w-8 sm:h-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Screen Outer */}
          <rect x="6" y="5" width="20" height="15" rx="2.5" className="fill-current/15 stroke-current" strokeWidth="1.8" />
          {/* Display Inner Screen */}
          <rect x="8.5" y="7.5" width="15" height="10" rx="1" className="fill-current/25 stroke-current/40" strokeWidth="0.8" />
          {/* Screen graphics / code */}
          <path d="M12 11.5L14.5 12.5L12 13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 13.5H20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          {/* Laptop Base */}
          <path d="M3 22C3 21.4477 3.44772 21 4 21H28C28.5523 21 29 21.4477 29 22V23C29 24.1046 28.1046 25 27 25H5C3.89543 25 3 24.1046 3 23V22Z" className="fill-current/20 stroke-current" strokeWidth="1.8" />
          <path d="M14 22H18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (unitNumber === 2) {
    return (
      <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs relative">
        <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Sparkles on top-right */}
          <path d="M30 6L32 4M33 9L35 9M29 3L29 1" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round" />
          
          {/* Chip Pins */}
          {/* Top pins */}
          <line x1="12" y1="5" x2="12" y2="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="16" y1="5" x2="16" y2="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="20" y1="5" x2="20" y2="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="24" y1="5" x2="24" y2="8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          {/* Bottom pins */}
          <line x1="12" y1="28" x2="12" y2="31" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="16" y1="28" x2="16" y2="31" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="20" y1="28" x2="20" y2="31" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="24" y1="28" x2="24" y2="31" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          {/* Left pins */}
          <line x1="5" y1="12" x2="8" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="5" y1="16" x2="8" y2="16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="5" y1="20" x2="8" y2="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="5" y1="24" x2="8" y2="24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          {/* Right pins */}
          <line x1="28" y1="12" x2="31" y2="12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="28" y1="16" x2="31" y2="16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="28" y1="20" x2="31" y2="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="28" y1="24" x2="31" y2="24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          
          {/* Chip Body */}
          <rect x="8" y="8" width="20" height="20" rx="4" className="fill-current/30 stroke-current" strokeWidth="1.5" />
          <rect x="10.5" y="10.5" width="15" height="15" rx="2.5" className="fill-current/40" />
          
          {/* CPU Text */}
          <text x="18" y="20.5" textAnchor="middle" fill="currentColor" fontSize="7.5" fontWeight="900" fontFamily="sans-serif" letterSpacing="0.5">CPU</text>
        </svg>
      </div>
    );
  }
  if (unitNumber === 3) {
    return (
      <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs">
        <svg className="w-7 h-7 sm:w-8 sm:h-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="5" y="5" width="22" height="22" rx="4" className="fill-current/15 stroke-current" strokeWidth="1.8" />
          <path d="M12 12L8.5 16L12 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 12L23.5 16L20 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17 11L15 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  return (
    <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs">
      <svg className="w-7 h-7 sm:w-8 sm:h-8" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4L18.5 11.5L26 14L18.5 16.5L16 24L13.5 16.5L6 14L13.5 11.5L16 4Z" className="fill-current/25 stroke-current" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="23" cy="23" r="3" className="fill-current/20 stroke-current" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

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
  onStartUnitExam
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
      {/* Accordion Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        className="p-4 sm:p-5 cursor-pointer hover:bg-[var(--bg-alt)]/50 transition-colors flex items-center justify-between gap-4"
      >
        {/* Right Section in RTL: Icon + Unit Info */}
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          {renderUnitIcon(unit.unitNumber)}

          <div className="space-y-1 min-w-0">
            {/* Pill Badge: الوحدة X */}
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

            {/* Title */}
            <h2 className="text-sm sm:text-base lg:text-lg font-black text-[var(--ink)] truncate sm:whitespace-normal">
              {unit.title}
            </h2>

            {/* Meta Row: X دروس • اختبار الوحدة */}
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

        {/* Left Section in RTL: Status Badge or Progress Bar + Expand Button */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* Status Badge (Admin Locked / Term Locked / Completed) or Progress Bar (In-progress) */}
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

          {/* Expand / Collapse Chevron Button */}
          <div
            className="w-9 h-9 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center transition-all hover:opacity-90 shrink-0"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </div>
        </div>
      </div>

      {/* Accordion Body */}
      {isExpanded && (
        <div className="p-3.5 sm:p-5 bg-[var(--surface)] space-y-2.5 sm:space-y-3 border-t border-[var(--line)]/60 animate-fade-in">
          {/* Lessons Horizontal Rows */}
          {unit.lessons.map(lesson => {
            const completed = isLessonCompleted(lesson.id);
            const locked = isLessonLocked(lesson.id, unit.id);
            const isCurrent = !completed && !locked;
            const hasRealPdf = isValidPdfUrl(lesson.pdfUrl);
            const hasRealVideo = Boolean(lesson.videoUrl);

            return (
              <div
                key={lesson.id}
                className={`p-3 sm:p-3.5 rounded-xl border transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 ${
                  isCurrent
                    ? 'bg-[var(--primary-soft)]/45 border-[var(--primary)]/35 shadow-2xs'
                    : completed
                    ? 'bg-[var(--surface)] border-[var(--line)] hover:border-[var(--primary)]/35 shadow-2xs'
                    : 'bg-[var(--bg-alt)]/75 border-[var(--line)]'
                }`}
              >
                {/* Right side in RTL: Lesson number + Status + Title */}
                <div className="flex items-center gap-3 min-w-0">
                  {/* Number or Active Circle */}
                  {isCurrent ? (
                    <div className="w-6 h-6 rounded-full bg-[var(--primary)] text-white dark:text-slate-950 flex items-center justify-center text-xs font-black shrink-0 shadow-xs">
                      {lesson.lessonNumber}
                    </div>
                  ) : (
                    <span className="text-xs sm:text-sm font-bold text-[var(--ink-muted)] w-5 text-center shrink-0">
                      {lesson.lessonNumber}
                    </span>
                  )}

                  {/* Status Indicator (Completed check / Locked lock) */}
                  {completed ? (
                    <div className="w-5 h-5 rounded-full bg-[var(--success)] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  ) : locked ? (
                    <Lock className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                  ) : null}

                  {/* Lesson Title */}
                  <h3
                    className={`text-xs sm:text-sm font-bold truncate sm:whitespace-normal ${
                      isCurrent
                        ? 'text-[var(--primary)] font-extrabold'
                        : completed
                        ? 'text-[var(--ink)]'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {lesson.title}
                  </h3>
                </div>

                {/* Left side in RTL: 3 Action Pill Buttons */}
                <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 self-end md:self-center flex-wrap sm:flex-nowrap">
                  {/* 1. حل الأسئلة */}
                  {locked ? (
                    <button
                      disabled
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-alt)] border border-[var(--line)]/70 text-[var(--ink-muted)] text-xs font-semibold cursor-not-allowed"
                    >
                      <span>حل الأسئلة</span>
                      <HelpCircle className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    </button>
                  ) : (
                    <button
                      onClick={() => (onSelectLessonQuiz ? onSelectLessonQuiz(lesson) : onSelectLesson(lesson))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/35 text-[var(--ink)] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                    >
                      <span>حل الأسئلة</span>
                      <HelpCircle className="w-3.5 h-3.5 text-[var(--primary)]" />
                    </button>
                  )}

                  {/* 2. ملف PDF (يُعرض فقط عند توفر ملف معتمد حقيقي) */}
                  {hasRealPdf && (
                    locked ? (
                      <button
                        disabled
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-alt)] border border-[var(--line)]/70 text-[var(--ink-muted)] text-xs font-semibold cursor-not-allowed"
                      >
                        <span>ملف PDF</span>
                        <Lock className="w-3 h-3 text-[var(--ink-muted)]" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          sessionStorage.setItem('scroll_to_section', 'summary-section');
                          if (onSelectLessonPdf) {
                            onSelectLessonPdf(lesson);
                          } else {
                            onSelectLesson(lesson);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/50 hover:bg-[var(--primary-soft)]/35 text-[var(--ink)] text-xs font-bold transition-all shadow-2xs cursor-pointer"
                      >
                        <span>ملف PDF</span>
                        <FileText className="w-3.5 h-3.5 text-[var(--primary)]" />
                      </button>
                    )
                  )}

                  {/* 3. فتح / متابعة الدرس */}
                  {locked ? (
                    <button
                      disabled
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-alt)] border border-[var(--line)]/70 text-[var(--ink-muted)] text-xs font-semibold cursor-not-allowed"
                    >
                      <span>{hasRealVideo ? 'مشاهدة الدرس' : 'فتح الدرس'}</span>
                      <Lock className="w-3 h-3 text-[var(--ink-muted)]" />
                    </button>
                  ) : isCurrent ? (
                    <button
                      onClick={() => onSelectLesson(lesson)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white dark:text-slate-950 text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      <span>متابعة الدرس</span>
                      {hasRealVideo ? (
                        <Play className="w-3.5 h-3.5 fill-current rtl:rotate-180" />
                      ) : (
                        <BookOpen className="w-3.5 h-3.5" />
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => onSelectLesson(lesson)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--line)] hover:border-[var(--primary)]/50 text-[var(--ink)] text-xs font-bold transition-all shadow-xs cursor-pointer"
                    >
                      <span>{hasRealVideo ? 'مشاهدة الدرس' : 'فتح الدرس'}</span>
                      {hasRealVideo ? (
                        <Play className="w-3.5 h-3.5 fill-[var(--primary)] text-[var(--primary)] rtl:rotate-180" />
                      ) : (
                        <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Unit Exam Sleek Card */}
          <div className="pt-2">
            <Card
              padding="sm"
              className={`border transition-all duration-300 rounded-xl ${
                examDone
                  ? 'border-[var(--success)]/35 bg-[var(--success)]/5'
                  : !examLocked
                  ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)]/35'
                  : 'border-[var(--line)] bg-[var(--bg-alt)]/75'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-1 sm:p-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      examDone
                        ? 'bg-[var(--success)]/15 text-[var(--success)]'
                        : !examLocked
                        ? 'bg-[var(--accent)] text-white dark:text-slate-950 shadow-sm'
                        : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]'
                    }`}
                  >
                    {examDone ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : !examLocked ? (
                      <Award className="w-4 h-4" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <Badge
                        variant={examDone ? 'success' : !examLocked ? 'accent' : 'muted'}
                        size="sm"
                      >
                        اختبار نهاية الوحدة {unit.unitNumber}
                      </Badge>
                      <span className="text-xs text-[var(--ink-muted)]">• {unit.examQuestions.length} أسئلة</span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-[var(--ink)]">
                      الاختبار التقييمي الشامل لجميع دروس الوحدة
                    </h3>
                  </div>
                </div>

                <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
                  {examDone ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => onStartUnitExam(unit)}
                      className="sm:w-auto text-xs"
                    >
                      إعادة اختبار الوحدة
                    </Button>
                  ) : examLocked ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled
                      fullWidth
                      icon={<Lock className="w-3 h-3" />}
                      className="sm:w-auto text-[var(--ink-muted)] text-xs"
                    >
                      {termLocked ? 'الترم الثاني مغلق حالياً' : 'أكمل جميع دروس الوحدة لفتح الاختبار'}
                    </Button>
                  ) : (
                    <Button
                      variant="accent"
                      size="sm"
                      fullWidth
                      icon={<ArrowLeft className="w-3.5 h-3.5 rtl:rotate-0" />}
                      iconPosition="end"
                      onClick={() => onStartUnitExam(unit)}
                      className="sm:w-auto shadow-sm text-xs"
                    >
                      بدء اختبار الوحدة
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
