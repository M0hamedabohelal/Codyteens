import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ExamResult, Question } from '@/shared/types';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import { Badge } from '@/shared/ui/Badge';
import {
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  ArrowLeft,
  Calendar,
  Sparkles,
  HelpCircle,
  Check,
  X
} from 'lucide-react';

export interface ResultCardProps {
  result: ExamResult;
  questions?: Question[];
  onRetry?: () => void;
  onContinue: () => void;
  continueLabel?: string;
  onReviewLesson?: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  questions = [],
  onRetry,
  onContinue,
  continueLabel = 'متابعة التعلم',
  onReviewLesson
}) => {
  const isExcellent = result.percentage >= 80;
  const isPassed = result.passed;
  const passingScorePercentage = result.passingScorePercentage || 60;

  useEffect(() => {
    if (isExcellent) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [isExcellent]);

  const correctCount = result.score;
  const wrongCount = result.totalQuestions - result.score;

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Top Main Result Banner */}
      <Card
        padding="lg"
        className={`border-2 text-center relative overflow-hidden ${
          isPassed
            ? 'border-emerald-200 dark:border-emerald-800 bg-gradient-to-b from-emerald-50/50 dark:from-emerald-950/40 to-white dark:to-slate-900'
            : 'border-rose-200 dark:border-rose-800 bg-gradient-to-b from-rose-50/40 dark:from-rose-950/40 to-white dark:to-slate-900'
        }`}
      >
        {/* Badge Icon */}
        <div
          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg ${
            isPassed
              ? 'bg-brand-green text-white shadow-emerald-500/20'
              : 'bg-rose-500 text-white shadow-rose-500/20'
          }`}
        >
          {isPassed ? <Award className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
        </div>

        <div className="flex items-center justify-center gap-2 mb-2">
          {isPassed ? (
            <Badge variant="success" size="md" icon={<Sparkles className="w-3.5 h-3.5" />}>
              اجتياز ناجح ومتميز
            </Badge>
          ) : (
            <Badge variant="danger" size="md">
              يحتاج إلى مراجعة إضافية
            </Badge>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-brand-navy mb-1">{result.title}</h2>

        <p className="text-xs sm:text-sm text-textSecondary max-w-md mx-auto mb-6">
          {isPassed
            ? 'مبروك! لقد اجتزت التقييم بنجاح، وتم فتح المحتوى التالي تلقائياً في مسارك الدراسي.'
            : `لم تحقق النسبة المطلوبة للاجتياز (${passingScorePercentage}%). ننصحك بمراجعة شرح وملخص الدرس والمحاولة مرة أخرى.`}
        </p>

        {/* Score Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto mb-6">
          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-brand-border dark:border-slate-700 shadow-soft-sm">
            <span className="text-[11px] font-semibold text-textMuted dark:text-slate-400 block">النسبة المئوية</span>
            <span
              className={`text-2xl font-black ${
                isPassed ? 'text-brand-green' : 'text-rose-600'
              }`}
            >
              {result.percentage}%
            </span>
          </div>

          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-brand-border dark:border-slate-700 shadow-soft-sm">
            <span className="text-[11px] font-semibold text-textMuted dark:text-slate-400 block">الدرجة المحققة</span>
            <span className="text-2xl font-black text-brand-navy dark:text-white">
              {correctCount} <span className="text-xs text-textMuted dark:text-slate-400 font-normal">/ {result.totalQuestions}</span>
            </span>
          </div>

          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-brand-border dark:border-slate-700 shadow-soft-sm">
            <span className="text-[11px] font-semibold text-textMuted dark:text-slate-400 block">إجابات صحيحة</span>
            <span className="text-2xl font-black text-brand-green">{correctCount}</span>
          </div>

          <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-brand-border dark:border-slate-700 shadow-soft-sm">
            <span className="text-[11px] font-semibold text-textMuted dark:text-slate-400 block">إجابات خاطئة</span>
            <span className="text-2xl font-black text-rose-500">{wrongCount}</span>
          </div>
        </div>

        {/* Date and actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-brand-border">
          {isPassed ? (
            <>
              {onRetry && (
                <Button
                  variant="outline"
                  size="md"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={onRetry}
                  className="w-full sm:w-auto"
                >
                  إعادة الاختبار للتحسين
                </Button>
              )}

              <Button
                variant="primary"
                size="md"
                icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
                iconPosition="end"
                onClick={onContinue}
                className="w-full sm:w-auto"
              >
                {continueLabel}
              </Button>
            </>
          ) : (
            <>
              {onRetry && (
                <Button
                  variant="primary"
                  size="md"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={onRetry}
                  className="w-full sm:w-auto"
                >
                  إعادة المحاولة الآن
                </Button>
              )}

              {onReviewLesson && (
                <Button
                  variant="outline"
                  size="md"
                  onClick={onReviewLesson}
                  className="w-full sm:w-auto"
                >
                  العودة لمراجعة الدرس
                </Button>
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-textMuted mt-4">
          <Calendar className="w-3.5 h-3.5" />
          <span>تاريخ التقييم: {result.date}</span>
        </div>
      </Card>

      {/* Detailed Question Review Section */}
      {questions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-brand-navy flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-brand-primary" />
              مراجعة الأسئلة والإجابات النموذجية
            </h3>
            <span className="text-xs text-textMuted">
              {questions.length} أسئلة مع التفسير العلمي
            </span>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => {
              const studentAnswerIdx = result.answers[q.id];
              const correctIdx = result.explanations?.[q.id]?.correctOptionIndex ?? q.correctOptionIndex;
              const explanationText = result.explanations?.[q.id]?.explanation || q.explanation;
              const isCorrect = studentAnswerIdx !== undefined && studentAnswerIdx === correctIdx;

              return (
                <Card
                  key={q.id}
                  padding="md"
                  className={`border transition-all ${
                    isCorrect
                      ? 'border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900'
                      : 'border-rose-200 dark:border-rose-800 bg-rose-50/20 dark:bg-rose-950/20'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center ${
                          isCorrect
                            ? 'bg-emerald-100 text-brand-green'
                            : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-textMuted">
                        السؤال {idx + 1}
                      </span>
                    </div>

                    <Badge variant={isCorrect ? 'success' : 'danger'} size="sm">
                      {isCorrect ? 'إجابة صحيحة ✓' : 'إجابة غير صحيحة ✗'}
                    </Badge>
                  </div>

                  <h4 className="text-sm font-bold text-brand-navy mb-3 leading-relaxed">
                    {q.text}
                  </h4>

                  {/* Options List */}
                  <div className="space-y-1.5 mb-3 text-xs">
                    {q.options.map((opt, oIdx) => {
                      const isChosen = studentAnswerIdx === oIdx;
                      const isTheRightOne = correctIdx === oIdx;

                      let optClasses = 'border-slate-200 bg-slate-50/50 text-textSecondary';
                      if (isTheRightOne) {
                        optClasses = 'border-emerald-300 bg-emerald-50 text-emerald-900 font-bold';
                      } else if (isChosen && !isTheRightOne) {
                        optClasses = 'border-rose-300 bg-rose-50 text-rose-800 line-through';
                      }

                      return (
                        <div
                          key={oIdx}
                          className={`p-2.5 rounded-lg border flex items-center justify-between ${optClasses}`}
                        >
                          <span>{opt}</span>
                          <span className="shrink-0 flex items-center gap-1 font-semibold text-[11px]">
                            {isTheRightOne && (
                              <span className="text-emerald-700 flex items-center gap-0.5">
                                <Check className="w-3.5 h-3.5" /> الإجابة النموذجية
                              </span>
                            )}
                            {isChosen && !isTheRightOne && (
                              <span className="text-rose-600 flex items-center gap-0.5">
                                <X className="w-3.5 h-3.5" /> إجابتك
                              </span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Scientific Explanation */}
                  {explanationText && (
                    <div className="p-3 bg-brand-secondaryBg/70 rounded-xl text-xs text-textSecondary border border-brand-border flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-brand-navy">التفسير والشرح: </strong>
                        <span>{explanationText}</span>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

