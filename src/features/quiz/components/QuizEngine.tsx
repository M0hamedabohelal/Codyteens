import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Question, ExamResult, StudentProgress } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { Badge } from '@/shared/ui/Badge';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  Flag
} from 'lucide-react';

export interface QuizEngineProps {
  title: string;
  subtitle?: string;
  questions?: Question[];
  quizId: string;
  quizType: ExamResult['type'];
  passingScorePercentage?: number;
  timeLimitMinutes?: number;
  onComplete: (result: ExamResult & { progress?: StudentProgress }) => void;
  onCancel?: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  title,
  subtitle,
  questions = [],
  quizId,
  quizType: _quizType,
  passingScorePercentage = 60,
  timeLimitMinutes,
  onComplete,
  onCancel
}) => {
  const draftKey = `codyteens_quiz_draft_${quizId}`;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const draftHydratedRef = useRef(false);

  // Restore in-progress answers on accidental page reload (sessionStorage)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const saved = sessionStorage.getItem(draftKey);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          answers?: Record<string, number>;
          flaggedIds?: Record<string, boolean>;
          currentIndex?: number;
        };
        if (parsed.answers && typeof parsed.answers === 'object') {
          setAnswers(parsed.answers);
        }
        if (parsed.flaggedIds && typeof parsed.flaggedIds === 'object') {
          setFlaggedIds(parsed.flaggedIds);
        }
        if (typeof parsed.currentIndex === 'number' && parsed.currentIndex >= 0 && parsed.currentIndex < questions.length) {
          setCurrentIndex(parsed.currentIndex);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      draftHydratedRef.current = true;
    }
  }, [draftKey, questions.length]);

  useEffect(() => {
    if (!draftHydratedRef.current || typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ answers, flaggedIds, currentIndex }));
    } catch {
      // ignore quota errors
    }
  }, [draftKey, answers, flaggedIds, currentIndex]);

  // Timer state
  const initialSeconds = timeLimitMinutes && timeLimitMinutes > 0 ? timeLimitMinutes * 60 : null;
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(initialSeconds);
  const submittedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const totalQuestions = questions ? questions.length : 0;
  const currentQuestion = questions && questions.length > 0 ? questions[currentIndex] || questions[0] : null;
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flaggedIds).filter(Boolean).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/curriculum/quiz/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          quizId,
          answers,
        }),
      });

      if (res.ok) {
        const data: ExamResult & { progress?: StudentProgress } = await res.json();
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          // ignore
        }
        onCompleteRef.current({
          ...data,
          title: title || data.title,
        });
        return;
      }

      const err = await res.json().catch(() => ({}));
      submittedRef.current = false;
      setIsSubmitting(false);
      setShowConfirmSubmit(false);
      setSubmitError(err.message || 'تعذر تقييم الاختبار عبر الخادم. يرجى إعادة المحاولة.');
    } catch {
      submittedRef.current = false;
      setIsSubmitting(false);
      setShowConfirmSubmit(false);
      setSubmitError('تعذر الاتصال بالخادم لتقييم الاختبار. يرجى التحقق من اتصالك بالإنترنت وإعادة المحاولة.');
    }
  }, [answers, quizId, title]);

  // Timer countdown hook (Rules of Hooks: runs consistently regardless of questions length)
  useEffect(() => {
    if (secondsRemaining === null) return;
    if (secondsRemaining <= 0) {
      handleSubmit();
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining, handleSubmit]);

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
  };

  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedIds(prev => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(c => c + 1);
    } else {
      setShowConfirmSubmit(true);
    }
  };

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
    }
  }, [currentIndex]);

  // Keyboard shortcuts: 1-4 to pick option, arrows to navigate questions
  useEffect(() => {
    if (showConfirmSubmit || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key >= '1' && e.key <= '9') {
        const optIndex = Number(e.key) - 1;
        if (optIndex < currentQuestion.options.length) {
          e.preventDefault();
          setAnswers(prev => ({ ...prev, [currentQuestion.id]: optIndex }));
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex < totalQuestions - 1) {
          e.preventDefault();
          setCurrentIndex(c => c + 1);
        }
      } else if (e.key === 'ArrowRight') {
        if (currentIndex > 0) {
          e.preventDefault();
          setCurrentIndex(c => c - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfirmSubmit, currentQuestion, currentIndex, totalQuestions]);

  // Safe empty state render (AFTER all hooks have been called!)
  if (!questions || questions.length === 0 || !currentQuestion) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 text-center space-y-4 bg-[var(--surface)] rounded-[24px] border border-[var(--line)] shadow-nile-1">
        <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-[var(--ink)]">لا توجد أسئلة متوفرة حالياً</h3>
        <p className="text-xs text-[var(--ink-muted)] max-w-md mx-auto">
          لم يتم رصد أي أسئلة لهذا الاختبار في قاعدة المنهج حتى الآن، أو أن بنك الأسئلة قيد التحديث الأكاديمي.
        </p>
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            الرجوع للصفحة السابقة
          </Button>
        )}
      </div>
    );
  }

  const isLowTime = secondsRemaining !== null && secondsRemaining <= 60;
  const isCurrentFlagged = Boolean(flaggedIds[currentQuestion.id]);

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5 animate-fade-in">
      {submitError && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSubmitError(null)}
            className="underline text-[11px] shrink-0 cursor-pointer"
          >
            إخفاء
          </button>
        </div>
      )}

      {/* Quiz Top Header */}
      <Card padding="md" className="border border-[var(--line)] bg-[var(--surface)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--line)]/60 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge variant="purple" size="sm">اختبار تفاعلي</Badge>
              {subtitle && <span className="text-xs text-[var(--ink-muted)]">• {subtitle}</span>}
              <span className="text-[11px] text-[var(--ink-muted)] bg-[var(--bg-alt)] px-2 py-0.5 rounded-md">
                نسبة النجاح: {passingScorePercentage}%
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--ink)]">{title}</h2>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            {secondsRemaining !== null && (
              <div
                aria-live="polite"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-colors ${
                  isLowTime
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-600 animate-pulse'
                    : 'bg-[var(--bg-alt)] border-[var(--line)] text-[var(--ink)]'
                }`}
                title="الوقت المتبقي لانتهاء الاختبار"
              >
                <Clock className="w-4 h-4 shrink-0" />
                <span dir="ltr">{formatTimer(secondsRemaining)}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-muted)]">
              <span className="p-2 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                السؤال {currentIndex + 1} من {totalQuestions}
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <ProgressBar
          value={progressPercent}
          size="sm"
          showLabel
          label={`تمت الإجابة على ${answeredCount} من ${totalQuestions} أسئلة`}
        />

        {/* Quick Question Jump Dots */}
        <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-[var(--line)]/50 overflow-x-auto pb-1">
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = idx === currentIndex;
            const isFlagged = Boolean(flaggedIds[q.id]);

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`الانتقال للسؤال ${idx + 1}${isFlagged ? ' (مُعلّم للمراجعة)' : ''}`}
                className={`relative w-7 h-7 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'bg-[var(--primary)] text-white shadow-sm ring-2 ring-[var(--primary)]/30'
                    : isFlagged
                    ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-400'
                    : isAnswered
                    ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                    : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:bg-[var(--line)]'
                }`}
              >
                {idx + 1}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500" />
                )}
              </button>
            );
          })}
          {flaggedCount > 0 && (
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mr-auto shrink-0 flex items-center gap-1">
              <Flag className="w-3 h-3 fill-current" />
              <span>{flaggedCount} للمراجعة</span>
            </span>
          )}
        </div>
      </Card>

      {/* Current Question Body Card */}
      <Card padding="lg" className="border border-[var(--line)] bg-[var(--surface)] relative">
        <div className="space-y-6">
          {/* Question Text & Flag Toggle */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center font-bold text-sm shrink-0">
                {currentIndex + 1}
              </div>
              <h3 className="text-base sm:text-lg font-bold text-[var(--ink)] leading-relaxed pt-0.5">
                {currentQuestion.text}
              </h3>
            </div>

            <button
              type="button"
              onClick={handleToggleFlag}
              aria-pressed={isCurrentFlagged}
              title={isCurrentFlagged ? 'إزالة علامة المراجعة' : 'تمييز السؤال للمراجعة لاحقاً'}
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                isCurrentFlagged
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-400/60'
                  : 'bg-[var(--bg-alt)]/70 text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              <Flag className={`w-3.5 h-3.5 ${isCurrentFlagged ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isCurrentFlagged ? 'مُعلّم للمراجعة' : 'مراجعة لاحقاً'}</span>
            </button>
          </div>

          {/* MCQ Options with Radio Accessibility */}
          <div className="space-y-3 pt-2" role="radiogroup" aria-label={`خيارات السؤال ${currentIndex + 1}`}>
            {currentQuestion.options.map((optionText, optIdx) => {
              const isSelected = answers[currentQuestion.id] === optIdx;

              return (
                <label
                  key={optIdx}
                  onClick={() => handleSelectOption(optIdx)}
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      handleSelectOption(optIdx);
                    }
                  }}
                  className={`flex items-center gap-3.5 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 select-none ${
                    isSelected
                      ? 'border-[var(--primary)] bg-[var(--primary-soft)]/40 shadow-sm'
                      : 'border-[var(--line)] hover:border-[var(--primary)]/40 hover:bg-[var(--bg-alt)]/50 bg-[var(--surface)]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'border-[var(--primary)] bg-[var(--primary)]' : 'border-[var(--line)]'
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </div>

                  <span
                    className={`text-sm sm:text-base leading-relaxed flex-1 ${
                      isSelected ? 'font-bold text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {optionText}
                  </span>
                  <span className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-md text-[11px] font-mono text-[var(--ink-muted)] bg-[var(--bg-alt)] border border-[var(--line)] shrink-0">
                    {optIdx + 1}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Navigation CTAs */}
          <div className="flex items-center justify-between pt-6 border-t border-[var(--line)]">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              icon={<ChevronRight className="w-4 h-4 rtl:rotate-0" />}
            >
              السؤال السابق
            </Button>

            {currentIndex < totalQuestions - 1 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={handleNext}
                icon={<ChevronLeft className="w-4 h-4 rtl:rotate-0" />}
                iconPosition="end"
              >
                السؤال التالي
              </Button>
            ) : (
              <Button
                variant="success"
                size="sm"
                onClick={() => setShowConfirmSubmit(true)}
                icon={<CheckCircle2 className="w-4 h-4" />}
                iconPosition="end"
              >
                تسليم الإجابات
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Confirmation Modal */}
      {showConfirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true">
          <Card padding="lg" className="w-full max-w-md shadow-2xl border border-[var(--line)] bg-[var(--surface)] text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-[var(--ink)] mb-2">تأكيد تسليم الاختبار</h3>

            <div className="text-sm text-[var(--ink-muted)] mb-6 leading-relaxed space-y-1.5">
              {answeredCount < totalQuestions ? (
                <span className="text-rose-600 dark:text-rose-400 font-semibold block">
                  تنبيه: أجبت على {answeredCount} فقط من أصل {totalQuestions} أسئلة!
                </span>
              ) : (
                <p>لقد أجبت على جميع الأسئلة. هل أنت متأكد من تسليم الإجابات وعرض النتيجة النهائية؟</p>
              )}
              {flaggedCount > 0 && (
                <span className="text-amber-600 dark:text-amber-400 font-semibold text-xs block">
                  ملاحظة: لديك {flaggedCount} أسئلة مُعلّمة للمراجعة.
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <Button variant="primary" fullWidth onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'جارٍ التقييم...' : 'نعم، تسليم الاختبار'}
              </Button>
              <Button variant="outline" fullWidth onClick={() => setShowConfirmSubmit(false)} disabled={isSubmitting}>
                مراجعة الأسئلة
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
