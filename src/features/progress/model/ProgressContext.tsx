'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { StudentProgress, ExamResult } from '@/shared/types';
import { useCurriculum } from '@/features/curriculum';
import { useAuth } from '@/features/auth';
import { usePricing } from '@/features/billing/model/PricingContext';
import { logger } from '@/shared/lib/logger';
import { type AcademicSemesterId } from '@/lib/academicTerm';
import {
  type AccessControlEntry,
  type AccessControlPolicy,
  getExamAccessOverride,
  getTrackAccessOverride,
  getUnitAccessOverride,
  isEntryAdminLocked,
  isEntryFreePreview,
  isExamEffectiveTermLocked,
  isTrackEffectiveTermLocked,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControl';
import {
  emptyProgress,
  migrateProgress,
  isUnitTermLocked as checkUnitTermLocked,
  isPracticalTrackTermLocked as checkTrackTermLocked,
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
} from '../lib/progressRules';

interface ProgressContextType {
  progress: StudentProgress;
  activeSemester: AcademicSemesterId;
  isTerm2Locked: boolean;
  accessPolicy: AccessControlPolicy;
  getUnitOverride: (unitId: string) => AccessControlEntry;
  getTrackOverride: (languageId: string) => AccessControlEntry;
  getExamOverride: (examId: string) => AccessControlEntry;
  isUnitAdminLocked: (unitId: string) => boolean;
  isUnitFreePreview: (unitId: string) => boolean;
  isTrackAdminLocked: (languageId: string) => boolean;
  isTrackFreePreview: (languageId: string) => boolean;
  isExamAdminLocked: (examId: string) => boolean;
  isExamFreePreview: (examId: string) => boolean;
  setSelectedGradeId: (gradeId: string) => void;
  isUnitTermLocked: (unitId: string) => boolean;
  isExamTermLocked: (examId: string) => boolean;
  isTrackTermLocked: (languageId: string) => boolean;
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
  setSubscription: (type: 'term' | 'unit', unitIds?: string[]) => void;
  isUnitPurchased: (unitId: string) => boolean;
}

const isDevEnv =
  process.env.NODE_ENV === 'development' ||
  (typeof import.meta !== 'undefined' && Boolean(import.meta.env?.DEV));

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { units, cumulativeExams, programmingLanguages } = useCurriculum();
  const { user } = useAuth();
  const { activeSemester, isTerm2Locked, accessPolicy } = usePricing();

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
        const loaded = migrateProgress(JSON.parse(saved));
        if (user?.gradeId) {
          loaded.selectedGradeId = user.gradeId;
        }
        setProgress(loaded);
      } else {
        const init = { ...emptyProgress };
        if (user?.gradeId) {
          init.selectedGradeId = user.gradeId;
        }
        setProgress(init);
      }
    } catch (e) {
      logger.error('Failed to load progress from storage', e);
      setProgress(emptyProgress);
    }
    loadedKeyRef.current = storageKey;
  }, [storageKey, user?.gradeId]);

  // Sync subscription state from authenticated server session
  useEffect(() => {
    if (user) {
      setProgress(prev => ({
        ...prev,
        subscriptionType: user.subscriptionType || prev.subscriptionType || 'none',
        subscribedUnitIds: user.subscribedUnitIds || prev.subscribedUnitIds || [],
      }));
    }
  }, [user?.subscriptionType, user?.subscribedUnitIds]);

  // Sync selectedGradeId whenever user.gradeId updates
  useEffect(() => {
    if (user?.gradeId && user.gradeId !== progress.selectedGradeId) {
      setProgress(prev => ({
        ...prev,
        selectedGradeId: user.gradeId!
      }));
    }
  }, [user?.gradeId]);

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

  const getUnitOverride = (unitId: string): AccessControlEntry =>
    getUnitAccessOverride(accessPolicy, unitId);

  const getTrackOverride = (languageId: string): AccessControlEntry =>
    getTrackAccessOverride(accessPolicy, languageId);

  const getExamOverride = (examId: string): AccessControlEntry =>
    getExamAccessOverride(accessPolicy, examId);

  const isUnitAdminLocked = (unitId: string): boolean =>
    isEntryAdminLocked(getUnitOverride(unitId));

  const isUnitFreePreview = (unitId: string): boolean =>
    isEntryFreePreview(getUnitOverride(unitId));

  const isTrackAdminLocked = (languageId: string): boolean =>
    isEntryAdminLocked(getTrackOverride(languageId));

  const isTrackFreePreview = (languageId: string): boolean =>
    isEntryFreePreview(getTrackOverride(languageId));

  const isExamAdminLocked = (examId: string): boolean =>
    isEntryAdminLocked(getExamOverride(examId));

  const isExamFreePreview = (examId: string): boolean =>
    isEntryFreePreview(getExamOverride(examId));

  const isUnitTermLocked = (unitId: string): boolean => {
    const unit = units.find(u => u.id === unitId);
    return checkUnitTermLocked(unit, activeSemester, accessPolicy);
  };

  const isExamTermLocked = (examId: string): boolean => {
    const exam = cumulativeExams.find(e => e.id === examId);
    return isExamEffectiveTermLocked(exam, activeSemester, accessPolicy);
  };

  const isTrackTermLocked = (languageId: string): boolean => {
    const lang = programmingLanguages.find(l => l.id === languageId);
    return checkTrackTermLocked(lang, activeSemester, accessPolicy);
  };

  const isLessonLocked = (lessonId: string, unitId: string): boolean => {
    return checkLessonLocked(progress, lessonId, unitId, units, demoUnlockAll, activeSemester, accessPolicy);
  };

  const isLessonCompleted = (lessonId: string): boolean => {
    return checkLessonCompleted(progress, lessonId);
  };

  const isUnitExamLocked = (unitId: string): boolean => {
    return checkUnitExamLocked(progress, unitId, units, demoUnlockAll, activeSemester, accessPolicy);
  };

  const isUnitExamCompleted = (unitId: string): boolean => {
    return checkUnitExamCompleted(progress, unitId);
  };

  const isCumulativeExamLocked = (examId: string): boolean => {
    return checkCumulativeExamLocked(progress, examId, cumulativeExams, demoUnlockAll, activeSemester, accessPolicy);
  };

  const isCumulativeExamCompleted = (examId: string): boolean => {
    return checkCumulativeExamCompleted(progress, examId);
  };

  const isTopicLocked = (topicId: string, languageId: string): boolean => {
    return checkTopicLocked(progress, topicId, languageId, programmingLanguages, demoUnlockAll, activeSemester, accessPolicy);
  };

  const isTopicCompleted = (topicId: string): boolean => {
    return checkTopicCompleted(progress, topicId);
  };

  const isTopicCumulativeLocked = (topicId: string, languageId: string): boolean => {
    return checkTopicCumulativeLocked(progress, topicId, languageId, programmingLanguages, demoUnlockAll, activeSemester, accessPolicy);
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
    const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
    const gradeUnits = units.filter(
      u =>
        u.gradeId === activeGradeId &&
        !isUnitEffectiveTermLocked(u, activeSemester, accessPolicy) &&
        !isUnitAdminLocked(u.id)
    );
    const gradeExams = cumulativeExams.filter(
      e =>
        e.gradeId === activeGradeId &&
        !isExamEffectiveTermLocked(e, activeSemester, accessPolicy) &&
        !isExamAdminLocked(e.id)
    );
    return calcTheoreticalProgress(progress, gradeUnits.length > 0 ? gradeUnits : units, gradeExams);
  };

  const getPracticalProgress = (): number => {
    const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
    const gradeLanguages = programmingLanguages.filter(
      l =>
        l.gradeId === activeGradeId &&
        !isTrackEffectiveTermLocked(l, activeSemester, accessPolicy) &&
        !isTrackAdminLocked(l.id)
    );
    return calcPracticalProgress(progress, gradeLanguages.length > 0 ? gradeLanguages : programmingLanguages);
  };

  const getOverallProgress = (): number => {
    const theo = getTheoreticalProgress();
    const prac = getPracticalProgress();
    return Math.round((theo + prac) / 2);
  };

  const recentResults = Object.values(progress.examResults || {}).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const setSubscription = (type: 'term' | 'unit', unitIds?: string[]) => {
    // Only permitted in dev/test environment without server session
    if (isDevEnv) {
      setProgress(prev => {
        const activeGradeId = user?.gradeId || prev.selectedGradeId || 'grade-2';
        const gradeUnits = units.filter(u => u.gradeId === activeGradeId);
        const allUnitIds = gradeUnits.map(u => u.id);

        const nextSubscribedUnits = type === 'term'
          ? Array.from(new Set([...(prev.subscribedUnitIds || []), ...allUnitIds]))
          : Array.from(new Set([...(prev.subscribedUnitIds || []), ...(unitIds || [])]));

        const next = {
          ...prev,
          subscriptionType: type === 'term' ? ('term' as const) : (prev.subscriptionType === 'term' ? ('term' as const) : ('unit' as const)),
          subscribedUnitIds: nextSubscribedUnits
        };

        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem(storageKey, JSON.stringify(next));
          } catch (e) {
            logger.error('Failed to save subscription progress', e);
          }
        }

        return next;
      });
    }
  };

  const isUnitPurchased = (unitId: string): boolean => {
    if (demoUnlockAll) return true;
    if (progress.subscriptionType === 'term') return true;
    return (progress.subscribedUnitIds || []).includes(unitId);
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        activeSemester,
        isTerm2Locked,
        accessPolicy,
        getUnitOverride,
        getTrackOverride,
        getExamOverride,
        isUnitAdminLocked,
        isUnitFreePreview,
        isTrackAdminLocked,
        isTrackFreePreview,
        isExamAdminLocked,
        isExamFreePreview,
        setSelectedGradeId,
        isUnitTermLocked,
        isExamTermLocked,
        isTrackTermLocked,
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
        recentResults,
        setSubscription,
        isUnitPurchased
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export const useOptionalProgress = () => {
  return useContext(ProgressContext);
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};

export default ProgressProvider;
