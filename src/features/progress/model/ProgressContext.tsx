'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { StudentProgress, ExamResult } from '@/shared/types';
import { useCurriculum } from '@/features/curriculum';
import { useAuth } from '@/features/auth';
import { logger } from '@/shared/lib/logger';
import {
  emptyProgress,
  migrateProgress,
  isLessonLocked as checkLessonLocked,
  isLessonCompleted as checkLessonCompleted,
  isUnitExamLocked as checkUnitExamLocked,
  isUnitExamCompleted as checkUnitExamCompleted,
  isCumulativeExamLocked as checkCumulativeExamLocked,
  isCumulativeExamCompleted as checkCumulativeExamCompleted,
  isTopicLocked as checkTopicLocked,
  isTopicCompleted as checkTopicCompleted,
  isTopicCumulativeLocked as checkTopicCumulativeLocked,
  isTopicCumulativeCompleted as checkTopicCumulativeCompleted,
  recordExamResult as applyExamResult,
  getTheoreticalProgress as calcTheoreticalProgress,
  getPracticalProgress as calcPracticalProgress,
  getOverallProgress as calcOverallProgress,
} from '../lib/progressRules';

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
    return checkLessonLocked(progress, lessonId, unitId, units, demoUnlockAll);
  };

  const isLessonCompleted = (lessonId: string): boolean => {
    return checkLessonCompleted(progress, lessonId);
  };

  const isUnitExamLocked = (unitId: string): boolean => {
    return checkUnitExamLocked(progress, unitId, units, demoUnlockAll);
  };

  const isUnitExamCompleted = (unitId: string): boolean => {
    return checkUnitExamCompleted(progress, unitId);
  };

  const isCumulativeExamLocked = (examId: string): boolean => {
    return checkCumulativeExamLocked(progress, examId, cumulativeExams, demoUnlockAll);
  };

  const isCumulativeExamCompleted = (examId: string): boolean => {
    return checkCumulativeExamCompleted(progress, examId);
  };

  const isTopicLocked = (topicId: string, languageId: string): boolean => {
    return checkTopicLocked(progress, topicId, languageId, programmingLanguages, demoUnlockAll);
  };

  const isTopicCompleted = (topicId: string): boolean => {
    return checkTopicCompleted(progress, topicId);
  };

  const isTopicCumulativeLocked = (topicId: string, languageId: string): boolean => {
    return checkTopicCumulativeLocked(progress, topicId, languageId, programmingLanguages, demoUnlockAll);
  };

  const isTopicCumulativeCompleted = (topicId: string): boolean => {
    return checkTopicCumulativeCompleted(progress, topicId);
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
    setProgress(prev => applyExamResult(prev, result));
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
    return calcTheoreticalProgress(progress, units, cumulativeExams);
  };

  const getPracticalProgress = (): number => {
    return calcPracticalProgress(progress, programmingLanguages);
  };

  const getOverallProgress = (): number => {
    return calcOverallProgress(progress, units, programmingLanguages);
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
