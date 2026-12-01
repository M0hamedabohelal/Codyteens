'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ExamResult, Question, StudentProgress } from '@/shared/types';
import { readQuizDraft } from '@/features/quiz/model/quizDraft';
import { useQuizKeyboardNavigation } from '@/features/quiz/model/useQuizKeyboardNavigation';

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
  const [displayQuestions, setDisplayQuestions] = useState<Question[]>(questions);
  const [optionOrderToken, setOptionOrderToken] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(true);
  const [preparationError, setPreparationError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<ExamResult | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const draftHydratedRef = useRef(false);
  const submittedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    const savedDraft = readQuizDraft(draftKey);
    const reusableOrderToken = savedDraft.optionOrderToken;
    submittedRef.current = false;
    setSubmitResult(null);
    setAnswers({});
    setFlaggedIds({});
    setCurrentIndex(0);
    setIsSubmitting(false);
    setShowConfirmSubmit(false);
    setSubmitError(null);
    draftHydratedRef.current = false;
    setIsPreparing(true);
    setPreparationError(null);
    setOptionOrderToken(null);
    setDisplayQuestions(questions);

    fetch('/api/curriculum/quiz/prepare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store',
      body: JSON.stringify({ quizId, orderToken: reusableOrderToken }),
    })
      .then(async (response) => {
        const data = (await response.json()) as {
          questions?: Question[];
          optionOrderToken?: string;
          message?: string;
        };
        if (
          !response.ok ||
          !Array.isArray(data.questions) ||
          typeof data.optionOrderToken !== 'string'
        ) {
          throw new Error(
            data.message || 'تعذر تجهيز الاختبار. يرجى تحديث الصفحة أو تسجيل الدخول مجدداً.',
          );
        }
        if (cancelled) return;
        setDisplayQuestions(data.questions);
        setOptionOrderToken(data.optionOrderToken);
        if (reusableOrderToken && data.optionOrderToken === reusableOrderToken) {
          const questionIds = new Set(data.questions.map((question) => question.id));
          const questionById = new Map(data.questions.map((question) => [question.id, question]));
          const restoredAnswers = Object.fromEntries(
            Object.entries(savedDraft.answers).filter(
              ([questionId, answer]) =>
                questionIds.has(questionId) &&
                Number.isInteger(answer) &&
                answer >= 0 &&
                answer < (questionById.get(questionId)?.options.length || 0),
            ),
          );
          setAnswers(restoredAnswers);
          setFlaggedIds(
            Object.fromEntries(
              Object.entries(savedDraft.flaggedIds).filter(
                ([questionId, flagged]) => questionIds.has(questionId) && flagged === true,
              ),
            ),
          );
          setCurrentIndex(
            Math.min(Math.max(savedDraft.currentIndex, 0), Math.max(data.questions.length - 1, 0)),
          );
        } else {
          setAnswers({});
          setFlaggedIds({});
          setCurrentIndex(0);
        }
      })
      .catch((error) => {
        if (cancelled) return;
        setPreparationError(error instanceof Error ? error.message : 'تعذر تجهيز الاختبار.');
      })
      .finally(() => {
        if (cancelled) return;
        draftHydratedRef.current = true;
        setIsPreparing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [draftKey, quizId, questions]);

  useEffect(() => {
    if (
      !draftHydratedRef.current ||
      isPreparing ||
      !optionOrderToken ||
      typeof window === 'undefined'
    )
      return;
    try {
      sessionStorage.setItem(
        draftKey,
        JSON.stringify({ answers, flaggedIds, currentIndex, optionOrderToken }),
      );
    } catch {
      // ignore quota errors
    }
  }, [draftKey, answers, flaggedIds, currentIndex, optionOrderToken, isPreparing]);

  const initialSeconds = timeLimitMinutes && timeLimitMinutes > 0 ? timeLimitMinutes * 60 : null;
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(initialSeconds);

  const totalQuestions = displayQuestions.length;
  const currentQuestion =
    displayQuestions.length > 0 ? displayQuestions[currentIndex] || displayQuestions[0] : null;
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flaggedIds).filter(Boolean).length;
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const buildReviewQuestions = useCallback(
    (explanations: ExamResult['explanations']) =>
      displayQuestions.map((question) => ({
        ...question,
        correctOptionIndex: explanations?.[question.id]?.correctOptionIndex,
        explanation: explanations?.[question.id]?.explanation,
      })),
    [displayQuestions],
  );

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current || isPreparing || !optionOrderToken) return;
    submittedRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/curriculum/quiz/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ quizId, answers, optionOrderToken }),
      });

      if (res.ok) {
        const data: ExamResult & { progress?: StudentProgress } = await res.json();
        data.answers = answers;
        data.displayQuestions = buildReviewQuestions(data.explanations);
        setSubmitResult(data);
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
        'تعذر الاتصال بالخادم لتقييم الاختبار. يرجى التحقق من اتصالك بالإنترنت وإعادة المحاولة.',
      );
    }
  }, [answers, buildReviewQuestions, draftKey, isPreparing, optionOrderToken, quizId, title]);

  useEffect(() => {
    if (secondsRemaining === null || isPreparing || !optionOrderToken || submitResult) return;
    if (secondsRemaining <= 0) {
      handleSubmit();
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining, handleSubmit, isPreparing, optionOrderToken, submitResult]);

  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
    },
    [currentQuestion],
  );

  const handleToggleFlag = useCallback(() => {
    if (!currentQuestion) return;
    setFlaggedIds((prev) => ({ ...prev, [currentQuestion.id]: !prev[currentQuestion.id] }));
  }, [currentQuestion]);

  const handleNext = useCallback(() => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((current) => current + 1);
    } else {
      setShowConfirmSubmit(true);
    }
  }, [currentIndex, totalQuestions]);

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) setCurrentIndex((current) => current - 1);
  }, [currentIndex]);

  useQuizKeyboardNavigation({
    currentQuestion,
    currentIndex,
    totalQuestions,
    showConfirmSubmit,
    isSubmitted: Boolean(submitResult),
    setAnswers,
    setCurrentIndex,
  });

  return {
    displayQuestions,
    submitResult,
    setSubmitResult,
    optionOrderToken,
    isPreparing,
    preparationError,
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
