'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ExamResult, Question, StudentProgress } from '@/shared/types';

interface UseQuizEngineArgs {
  title: string;
  questions: Question[];
  quizId: string;
  timeLimitMinutes?: number;
  onComplete: (result: ExamResult & { progress?: StudentProgress }) => void;
}

export function useQuizEngine({
  title,
  questions,
  quizId,
  timeLimitMinutes,
  onComplete,
}: UseQuizEngineArgs) {
  const draftKey = `codyteens_quiz_draft_${quizId}`;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const draftHydratedRef = useRef(false);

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
        if (
          typeof parsed.currentIndex === 'number' &&
          parsed.currentIndex >= 0 &&
          parsed.currentIndex < questions.length
        ) {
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

  const initialSeconds = timeLimitMinutes && timeLimitMinutes > 0 ? timeLimitMinutes * 60 : null;
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(initialSeconds);
  const submittedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const totalQuestions = questions ? questions.length : 0;
  const currentQuestion =
    questions && questions.length > 0 ? questions[currentIndex] || questions[0] : null;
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
        body: JSON.stringify({ quizId, answers }),
      });

      if (res.ok) {
        const data: ExamResult & { progress?: StudentProgress } = await res.json();
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          // ignore
        }
        onCompleteRef.current({ ...data, title: title || data.title });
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
      setSubmitError(
        'تعذر الاتصال بالخادم لتقييم الاختبار. يرجى التحقق من اتصالك بالإنترنت وإعادة المحاولة.'
      );
    }
  }, [answers, draftKey, quizId, title]);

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

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedIds(prev => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }));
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

  return {
    currentIndex,
    setCurrentIndex,
    answers,
    flaggedIds,
    showConfirmSubmit,
    setShowConfirmSubmit,
    submitError,
    setSubmitError,
    isSubmitting,
    secondsRemaining,
    totalQuestions,
    currentQuestion,
    answeredCount,
    flaggedCount,
    progressPercent,
    handleSubmit,
    handleSelectOption,
    handleToggleFlag,
    handleNext,
    handlePrevious,
  };
}
