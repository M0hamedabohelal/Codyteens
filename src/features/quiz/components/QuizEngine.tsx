import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Question, ExamResult } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { Badge } from '@/shared/ui/Badge';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';

export interface QuizEngineProps {
  title: string;
  subtitle?: string;
  questions?: Question[];
  quizId: string;
  quizType: ExamResult['type'];
  passingScorePercentage?: number;
  timeLimitMinutes?: number;
  onComplete: (result: ExamResult) => void;
  onCancel?: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  title,
  subtitle,
  questions = [],
  quizId,
  quizType,
  passingScorePercentage = 60,
  timeLimitMinutes,
  onComplete,
  onCancel
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);

  // Timer state
  const initialSeconds = timeLimitMinutes && timeLimitMinutes > 0 ? timeLimitMinutes * 60 : null;
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(initialSeconds);
  const submittedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const totalQuestions = questions ? questions.length : 0;
  const currentQuestion = questions && questions.length > 0 ? questions[currentIndex] || questions[0] : null;
  const answeredCount = Object.keys(answers).length;
  const progressPercent = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    // Try server-side secure evaluation first (prevents client-side cheating)
    try {
      const res = await fetch('/api/curriculum/quiz/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          quizId,
          quizType,
          answers,
        }),
      });

      if (res.ok) {
        const data: ExamResult = await res.json();
        onCompleteRef.current({
          ...data,
          title: title || data.title,
        });
        return;
      }
    } catch {
      // Network failure / fallback
    }

    let score = 0;
    if (questions) {
      questions.forEach(q => {
        if (q.correctOptionIndex !== undefined && answers[q.id] === q.correctOptionIndex) {
          score += 1;
        }
      });
    }

    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = percentage >= passingScorePercentage;

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${(now.getMonth() + 1)
      .toString()
      .padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now
      .getHours()
      .toString()
      .padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const result: ExamResult = {
      quizId,
      title,
      type: quizType,
      score,
      totalQuestions,
      percentage,
      passed,
      passingScorePercentage,
      date: formattedDate,
      answers
    };

    onCompleteRef.current(result);
  }, [answers, passingScorePercentage, questions, quizId, quizType, title, totalQuestions]);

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

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(c => c + 1);
    } else {
      setShowConfirmSubmit(true);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
    }
  };

  // Safe empty state render (AFTER all hooks have been called!)
  if (!questions || questions.length === 0 || !currentQuestion) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 text-center space-y-4 bg-white dark:bg-slate-900 rounded-xl border border-brand-border dark:border-slate-800 shadow-soft">
        <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-brand-navy dark:text-white">لا توجد أسئلة متوفرة حالياً</h3>
        <p className="text-xs text-textSecondary dark:text-slate-400 max-w-md mx-auto">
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

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5 animate-fade-in">
      {/* Quiz Top Header */}
      <Card padding="md" className="border border-brand-border dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/60 dark:border-slate-800 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge variant="purple" size="sm">اختبار تفاعلي</Badge>
              {subtitle && <span className="text-xs text-textMuted">• {subtitle}</span>}
              <span className="text-[11px] text-textMuted bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                نسبة النجاح: {passingScorePercentage}%
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-brand-navy">{title}</h2>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            {secondsRemaining !== null && (
              <div
                aria-live="polite"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-colors ${
                  isLowTime
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-600 animate-pulse'
                    : 'bg-brand-secondaryBg dark:bg-slate-800 border-brand-border text-brand-navy dark:text-slate-200'
                }`}
                title="الوقت المتبقي لانتهاء الاختبار"
              >
                <Clock className="w-4 h-4 shrink-0" />
                <span dir="ltr">{formatTimer(secondsRemaining)}</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs font-semibold text-textSecondary">
              <span className="p-2 rounded-xl bg-brand-secondaryBg dark:bg-slate-800 text-brand-primary dark:text-sky-400">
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
        <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-brand-border/50 dark:border-slate-800 overflow-x-auto pb-1">
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = idx === currentIndex;

            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`الانتقال للسؤال ${idx + 1}`}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all shrink-0 ${
                  isCurrent
                    ? 'bg-brand-primary text-white shadow-sm ring-2 ring-brand-primary/30'
                    : isAnswered
                    ? 'bg-emerald-100 dark:bg-emerald-950/40 text-brand-green border border-emerald-300 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-textMuted dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Current Question Body Card */}
      <Card padding="lg" className="border border-brand-border dark:border-slate-800 relative">
        <div className="space-y-6">
          {/* Question Text */}
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center font-bold text-sm shrink-0">
              {currentIndex + 1}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-brand-navy leading-relaxed pt-0.5">
              {currentQuestion.text}
            </h3>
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
                      ? 'border-brand-primary bg-brand-primary/5 dark:bg-brand-primary/10 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-brand-primary/40 hover:bg-brand-secondaryBg/30 dark:hover:bg-slate-800/60 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'border-brand-primary bg-brand-primary' : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </div>

                  <span
                    className={`text-sm sm:text-base leading-relaxed ${
                      isSelected ? 'font-bold text-brand-navy dark:text-white' : 'text-textSecondary dark:text-slate-300'
                    }`}
                  >
                    {optionText}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Navigation CTAs */}
          <div className="flex items-center justify-between pt-6 border-t border-brand-border dark:border-slate-800">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-navy/40 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true">
          <Card padding="lg" className="w-full max-w-md shadow-2xl border border-brand-border text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-brand-navy mb-2">تأكيد تسليم الاختبار</h3>

            <p className="text-sm text-textSecondary mb-6 leading-relaxed">
              {answeredCount < totalQuestions ? (
                <span className="text-rose-600 font-semibold block">
                  تنبيه: أجبت على {answeredCount} فقط من أصل {totalQuestions} أسئلة!
                </span>
              ) : (
                'لقد أجبت على جميع الأسئلة. هل أنت متأكد من تسليم الإجابات وعرض النتيجة النهائية؟'
              )}
            </p>

            <div className="flex items-center gap-3">
              <Button variant="primary" fullWidth onClick={handleSubmit}>
                نعم، تسليم الاختبار
              </Button>
              <Button variant="outline" fullWidth onClick={() => setShowConfirmSubmit(false)}>
                مراجعة الأسئلة
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
