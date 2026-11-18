'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { StudentProgress, ExamResult } from '@/shared/types';
import { useCurriculum } from '@/features/curriculum';
import { useAuth } from '@/features/auth';
import { logger } from '@/shared/lib/logger';

interface ProgressContextType {
  progress: StudentProgress;
  setSelectedGradeId: (gradeId: string) => void;
  isLessonLocked: (lessonId: string, unitId: string) => boolean;
  isLessonCompleted: (lessonId: string) => boolean;
  isUnitExamLocked: (unitId: string) => boolean;
  isUnitExamCompleted: (unitId: string) => boolean;
  isCumulativeExamLocked: (examId: string) => boolean;
  isCumulativeExamCompleted: (examId: string) => boolean;
  isTopicLocked: (topicId: string, languageId: string) => boolean;
  isTopicCompleted: (topicId: string) => boolean;
  isTopicCumulativeLocked: (topicId: string, languageId: string) => boolean;
  isTopicCumulativeCompleted: (topicId: string) => boolean;
  markLessonCompleted: (lessonId: string) => void;
  recordExamResult: (result: ExamResult) => void;
  markTopicCompleted: (topicId: string) => void;
  markTopicCumulativeCompleted: (topicId: string) => void;
  setLastActive: (item: StudentProgress['lastActiveItem']) => void;
  resetProgress: () => void;
  demoUnlockAll: boolean;
  toggleDemoUnlockAll: () => void;
  getTheoreticalProgress: () => number;
  getPracticalProgress: () => number;
  getOverallProgress: () => number;
  recentResults: ExamResult[];
}

const emptyProgress: StudentProgress = {
  selectedGradeId: 'grade-2',
  completedLessons: [],
  completedUnitExams: [],
  completedCumulativeExams: [],
  completedTopics: [],
  completedTopicCumulative: [],
  examResults: {},
  lastActiveItem: undefined
};

const migrateProgress = (data: StudentProgress): StudentProgress => {
  if (!data) return emptyProgress;
  const cleanedTopicCumulative = Array.from(
    new Set((data.completedTopicCumulative || []).map(id => id.replace(/^cum-/, '')))
  );
  return {
    ...emptyProgress,
    ...data,
    completedLessons: data.completedLessons || [],
    completedUnitExams: data.completedUnitExams || [],
    completedCumulativeExams: data.completedCumulativeExams || [],
    completedTopics: data.completedTopics || [],
    completedTopicCumulative: cleanedTopicCumulative,
    examResults: data.examResults || {}
  };
};

const isDevEnv =
  process.env.NODE_ENV === 'development' ||
  (typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV));

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { units, cumulativeExams, programmingLanguages } = useCurriculum();
  const { user } = useAuth();

  const userEmail = user?.email?.toLowerCase().trim();
  const storageKey = userEmail
    ? `egypt_edu_student_progress_${userEmail}`
    : 'egypt_edu_student_progress_guest';

  const loadedKeyRef = useRef<string>('');
  const [progress, setProgress] = useState<StudentProgress>(emptyProgress);
  const [demoUnlockAll, setDemoUnlockAll] = useState<boolean>(false);

  // Hydrate from localStorage on client
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (isDevEnv) {
        const unlock = localStorage.getItem('egypt_edu_demo_unlock') === 'true';
        setDemoUnlockAll(unlock);
      }
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setProgress(migrateProgress(JSON.parse(saved)));
      } else {
        setProgress(emptyProgress);
      }
    } catch (e) {
      logger.error('Failed to load progress from storage', e);
      setProgress(emptyProgress);
    }
    loadedKeyRef.current = storageKey;
  }, [storageKey]);

  // Sync state to storage ONLY when loadedKeyRef matches current storageKey
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (loadedKeyRef.current === storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(progress));
      } catch (e) {
        logger.error('Failed to save progress', e);
      }
    }
  }, [progress, storageKey]);

  const setSelectedGradeId = (gradeId: string) => {
    setProgress(prev => ({
      ...prev,
      selectedGradeId: gradeId
    }));
  };

  const isLessonLocked = (lessonId: string, unitId: string): boolean => {
    if (demoUnlockAll) return false;
    const unit = units.find(u => u.id === unitId);
    if (!unit) return false;

    // Check if prerequisite units are completed
    const currentUnitOrder = unit.order;
    for (const prevUnit of units) {
      if (prevUnit.order < currentUnitOrder) {
        if (!progress.completedUnitExams.includes(prevUnit.id)) {
          return true;
        }
      }
    }

    const lesson = unit.lessons.find(l => l.id === lessonId);
    if (!lesson) return false;

    // First lesson of unit is open once unit is unlocked
    if (lesson.order === 1) return false;

    // Otherwise, previous lesson must be completed
    const prevLesson = unit.lessons.find(l => l.order === lesson.order - 1);
    if (!prevLesson) return false;

    return !progress.completedLessons.includes(prevLesson.id);
  };

  const isLessonCompleted = (lessonId: string): boolean => {
    return progress.completedLessons.includes(lessonId);
  };

  const isUnitExamLocked = (unitId: string): boolean => {
    if (demoUnlockAll) return false;
    const unit = units.find(u => u.id === unitId);
    if (!unit) return false;

    // All lessons in this unit must be completed
    return !unit.lessons.every(l => progress.completedLessons.includes(l.id));
  };

  const isUnitExamCompleted = (unitId: string): boolean => {
    return progress.completedUnitExams.includes(unitId);
  };

  const isCumulativeExamLocked = (examId: string): boolean => {
    if (demoUnlockAll) return false;
    const exam = cumulativeExams.find(e => e.id === examId);
    if (!exam) return false;

    return !exam.requiredUnitIds.every(uId => progress.completedUnitExams.includes(uId));
  };

  const isCumulativeExamCompleted = (examId: string): boolean => {
    return progress.completedCumulativeExams.includes(examId);
  };

  const isTopicLocked = (topicId: string, languageId: string): boolean => {
    if (demoUnlockAll) return false;
    const language = programmingLanguages.find(l => l.id === languageId);
    if (!language) return false;

    const topic = language.topics.find(t => t.id === topicId);
    if (!topic) return false;

    if (topic.order === 1) return false;

    const prevTopic = language.topics.find(t => t.order === topic.order - 1);
    if (!prevTopic) return false;

    return !progress.completedTopics.includes(prevTopic.id);
  };

  const isTopicCompleted = (topicId: string): boolean => {
    return progress.completedTopics.includes(topicId);
  };

  const isTopicCumulativeLocked = (topicId: string, languageId: string): boolean => {
    if (demoUnlockAll) return false;
    const language = programmingLanguages.find(l => l.id === languageId);
    if (!language) return false;

    const topic = language.topics.find(t => t.id === topicId);
    if (!topic) return false;

    return !progress.completedTopics.includes(topic.id);
  };

  const isTopicCumulativeCompleted = (topicId: string): boolean => {
    const rawId = topicId.replace(/^cum-/, '');
    return progress.completedTopicCumulative.includes(rawId);
  };

  const markLessonCompleted = (lessonId: string) => {
    setProgress(prev => {
      if (prev.completedLessons.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: [...prev.completedLessons, lessonId]
      };
    });
  };

  const recordExamResult = (result: ExamResult) => {
    setProgress(prev => {
      const newResults = {
        ...prev.examResults,
        [result.quizId]: result
      };

      const newCompletedUnitExams = [...prev.completedUnitExams];
      const newCompletedCumulativeExams = [...prev.completedCumulativeExams];
      const newCompletedLessons = [...prev.completedLessons];
      const newCompletedTopics = [...prev.completedTopics];
      const newCompletedTopicCumulative = [...prev.completedTopicCumulative];

      if (result.passed) {
        if (result.type === 'unit_exam' && !newCompletedUnitExams.includes(result.quizId)) {
          newCompletedUnitExams.push(result.quizId);
        } else if (result.type === 'cumulative_exam' && !newCompletedCumulativeExams.includes(result.quizId)) {
          newCompletedCumulativeExams.push(result.quizId);
        } else if (result.type === 'lesson' && !newCompletedLessons.includes(result.quizId)) {
          newCompletedLessons.push(result.quizId);
        } else if (result.type === 'topic' && !newCompletedTopics.includes(result.quizId)) {
          newCompletedTopics.push(result.quizId);
        } else if (result.type === 'topic_cumulative') {
          const rawId = result.quizId.replace(/^cum-/, '');
          if (!newCompletedTopicCumulative.includes(rawId)) {
            newCompletedTopicCumulative.push(rawId);
          }
        }
      }

      return {
        ...prev,
        examResults: newResults,
        completedUnitExams: newCompletedUnitExams,
        completedCumulativeExams: newCompletedCumulativeExams,
        completedLessons: newCompletedLessons,
        completedTopics: newCompletedTopics,
        completedTopicCumulative: newCompletedTopicCumulative
      };
    });
  };

  const markTopicCompleted = (topicId: string) => {
    setProgress(prev => {
      if (prev.completedTopics.includes(topicId)) return prev;
      return {
        ...prev,
        completedTopics: [...prev.completedTopics, topicId]
      };
    });
  };

  const markTopicCumulativeCompleted = (topicId: string) => {
    const rawId = topicId.replace(/^cum-/, '');
    setProgress(prev => {
      if (prev.completedTopicCumulative.includes(rawId)) return prev;
      return {
        ...prev,
        completedTopicCumulative: [...prev.completedTopicCumulative, rawId]
      };
    });
  };

  const setLastActive = useCallback((item: StudentProgress['lastActiveItem']) => {
    setProgress(prev => {
      if (!item) {
        if (!prev.lastActiveItem) return prev;
        return { ...prev, lastActiveItem: undefined };
      }
      if (
        prev.lastActiveItem?.id === item.id &&
        prev.lastActiveItem?.type === item.type &&
        prev.lastActiveItem?.link === item.link
      ) {
        return prev;
      }
      return {
        ...prev,
        lastActiveItem: item
      };
    });
  }, []);

  const resetProgress = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(storageKey);
      } catch (e) {
        logger.error('Failed to remove progress', e);
      }
    }
    setProgress(emptyProgress);
  };

  const toggleDemoUnlockAll = () => {
    setDemoUnlockAll(prev => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('egypt_edu_demo_unlock', next ? 'true' : 'false');
        } catch (e) {
          logger.error('Failed to save demo unlock', e);
        }
      }
      return next;
    });
  };

  const getTheoreticalProgress = (): number => {
    const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
    if (totalLessons === 0) return 0;
    return Math.round((progress.completedLessons.length / totalLessons) * 100);
  };

  const getPracticalProgress = (): number => {
    const totalTopics = programmingLanguages.reduce((acc, l) => acc + l.topics.length, 0);
    if (totalTopics === 0) return 0;
    return Math.round((progress.completedTopics.length / totalTopics) * 100);
  };

  const getOverallProgress = (): number => {
    const totalLessons = units.reduce((acc, u) => acc + u.lessons.length, 0);
    const totalTopics = programmingLanguages.reduce((acc, l) => acc + l.topics.length, 0);
    const totalItems = totalLessons + totalTopics;
    if (totalItems === 0) return 0;
    const completedItems = progress.completedLessons.length + progress.completedTopics.length;
    return Math.round((completedItems / totalItems) * 100);
  };

  const recentResults = Object.values(progress.examResults || {}).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <ProgressContext.Provider
      value={{
        progress,
        setSelectedGradeId,
        isLessonLocked,
        isLessonCompleted,
        isUnitExamLocked,
        isUnitExamCompleted,
        isCumulativeExamLocked,
        isCumulativeExamCompleted,
        isTopicLocked,
        isTopicCompleted,
        isTopicCumulativeLocked,
        isTopicCumulativeCompleted,
        markLessonCompleted,
        recordExamResult,
        markTopicCompleted,
        markTopicCumulativeCompleted,
        setLastActive,
        resetProgress,
        demoUnlockAll,
        toggleDemoUnlockAll,
        getTheoreticalProgress,
        getPracticalProgress,
        getOverallProgress,
        recentResults
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};

export default ProgressProvider;
