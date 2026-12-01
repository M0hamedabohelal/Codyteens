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
  getTheoreticalProgress as calcTheoreticalProgress,
  getPracticalProgress as calcPracticalProgress,
} from '../lib/progressRules';

interface ProgressContextType {
  progress: StudentProgress;
  isHydrated: boolean;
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
  refreshProgress: () => Promise<StudentProgress | null>;
  applyServerProgress: (serverProgress?: StudentProgress | null) => void;
  setLastActive: (item: StudentProgress['lastActiveItem']) => void;
  resetProgress: () => void;
  demoUnlockAll: boolean;
  toggleDemoUnlockAll: () => void;
  getTheoreticalProgress: () => number;
  getPracticalProgress: () => number;
  getOverallProgress: () => number;
  recentResults: ExamResult[];
  isUnitPurchased: (unitId: string) => boolean;
}

const isDevEnv = process.env.NODE_ENV === 'development';

/**
 * Reads only non-privileged cosmetic preferences (`selectedGradeId`, `lastActiveItem`)
 * from a cached localStorage snapshot so tampering with `subscriptionType`,
 * `subscribedUnitIds`, completions, or `examResults` in DevTools can never unlock content.
 */
export function sanitizeCachedDisplayProgress(
  raw: unknown,
  serverUser?: {
    gradeId?: string;
    subscriptionType?: 'none' | 'unit' | 'term';
    subscribedUnitIds?: string[];
  } | null
): StudentProgress {
  const parsed = raw && typeof raw === 'object' && !Array.isArray(raw)
    ? (raw as Partial<StudentProgress>)
    : null;

  const preferredGrade =
    serverUser?.gradeId === 'grade-1' || serverUser?.gradeId === 'grade-2'
      ? serverUser.gradeId
      : parsed?.selectedGradeId === 'grade-1' || parsed?.selectedGradeId === 'grade-2'
        ? parsed.selectedGradeId
        : emptyProgress.selectedGradeId;

  const safeLastActive =
    parsed?.lastActiveItem &&
    typeof parsed.lastActiveItem === 'object' &&
    (parsed.lastActiveItem.type === 'lesson' || parsed.lastActiveItem.type === 'topic') &&
    typeof parsed.lastActiveItem.id === 'string' &&
    typeof parsed.lastActiveItem.link === 'string' &&
    (parsed.lastActiveItem.link.startsWith('/curriculum/') ||
      parsed.lastActiveItem.link.startsWith('/programming/'))
      ? parsed.lastActiveItem
      : undefined;

  return {
    ...emptyProgress,
    selectedGradeId: preferredGrade,
    lastActiveItem: safeLastActive,
    subscriptionType: serverUser?.subscriptionType || 'none',
    subscribedUnitIds: serverUser?.subscribedUnitIds || [],
  };
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { units, cumulativeExams, programmingLanguages } = useCurriculum();
  const { user, isReady } = useAuth();
  const { activeSemester, isTerm2Locked, accessPolicy } = usePricing();

  const userEmail = user?.email?.toLowerCase().trim();
  const storageKey = userEmail
    ? `egypt_edu_student_progress_${userEmail}`
    : 'egypt_edu_student_progress_guest';

  const loadedKeyRef = useRef<string>('');
  const [progress, setProgress] = useState<StudentProgress>(emptyProgress);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [demoUnlockAll, setDemoUnlockAll] = useState<boolean>(false);

  const writeCache = useCallback((key: string, next: StudentProgress) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch (e) {
      logger.error('Failed to save progress cache', e);
    }
  }, []);

  const refreshProgress = useCallback(async (): Promise<StudentProgress | null> => {
    if (!user) return null;
    try {
      const res = await fetch('/api/progress', {
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { progress?: StudentProgress };
      if (!data.progress) return null;

      const serverProgress = migrateProgress(data.progress);
      setProgress(serverProgress);
      writeCache(storageKey, serverProgress);
      return serverProgress;
    } catch (e) {
      logger.error('Failed to load progress from server', e);
      return null;
    }
  }, [user, storageKey, writeCache]);

  // Hydrate cosmetic display cache safely, then overwrite from server GET /api/progress.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    try {
      if (isDevEnv) {
        const unlock = localStorage.getItem('egypt_edu_demo_unlock') === 'true';
        setDemoUnlockAll(unlock);
      } else {
        setDemoUnlockAll(false);
      }

      const saved = localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : null;
      const safeInitial = sanitizeCachedDisplayProgress(parsed, user);
      setProgress(safeInitial);
      // Immediately overwrite any tampered localStorage privileged fields with safe initial state
      writeCache(storageKey, safeInitial);
    } catch (e) {
      logger.error('Failed to initialize progress cache', e);
      setProgress(sanitizeCachedDisplayProgress(null, user));
    }
    loadedKeyRef.current = storageKey;

    if (!isReady) return;

    if (!user) {
      setIsHydrated(true);
      return;
    }

    (async () => {
      try {
        const res = await fetch('/api/progress', {
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { progress?: StudentProgress };
        if (cancelled || !data.progress) return;
        const serverProgress = migrateProgress(data.progress);
        setProgress(serverProgress);
        writeCache(storageKey, serverProgress);
      } catch (e) {
        logger.error('Failed to hydrate server progress', e);
      } finally {
        if (!cancelled) setIsHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [storageKey, user?.id, user?.gradeId, isReady, writeCache]);

  // Keep subscription state synced with authenticated server user
  useEffect(() => {
    if (user) {
      setProgress(prev => {
        const next: StudentProgress = {
          ...prev,
          subscriptionType: user.subscriptionType || 'none',
          subscribedUnitIds: user.subscribedUnitIds || [],
        };
        return next;
      });
    }
  }, [user?.subscriptionType, user?.subscribedUnitIds]);

  // Sync display cache to localStorage ONLY when loadedKeyRef matches current storageKey
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (loadedKeyRef.current === storageKey) {
      writeCache(storageKey, progress);
    }
  }, [progress, storageKey, writeCache]);

  const syncPreferencesToServer = useCallback(
    async (updates: {
      selectedGradeId?: 'grade-1' | 'grade-2';
      lastActiveItem?: StudentProgress['lastActiveItem'] | null;
    }) => {
      if (!user) return;
      try {
        const res = await fetch('/api/progress/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(updates),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { progress?: StudentProgress };
        if (data.progress) {
          const serverProgress = migrateProgress(data.progress);
          setProgress(serverProgress);
          writeCache(storageKey, serverProgress);
        }
      } catch (e) {
        logger.error('Failed to sync progress preferences', e);
      }
    },
    [user, storageKey, writeCache]
  );

  const setSelectedGradeId = (gradeId: string) => {
    if (gradeId !== 'grade-1' && gradeId !== 'grade-2') return;
    setProgress(prev => ({
      ...prev,
      selectedGradeId: gradeId,
    }));
    void syncPreferencesToServer({ selectedGradeId: gradeId });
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

  const effectiveDemoUnlock = isDevEnv && demoUnlockAll;

  const isLessonLocked = (lessonId: string, unitId: string): boolean => {
    return checkLessonLocked(progress, lessonId, unitId, units, effectiveDemoUnlock, activeSemester, accessPolicy);
  };

  const isLessonCompleted = (lessonId: string): boolean => {
    return checkLessonCompleted(progress, lessonId);
  };

  const isUnitExamLocked = (unitId: string): boolean => {
    return checkUnitExamLocked(progress, unitId, units, effectiveDemoUnlock, activeSemester, accessPolicy);
  };

  const isUnitExamCompleted = (unitId: string): boolean => {
    return checkUnitExamCompleted(progress, unitId);
  };

  const isCumulativeExamLocked = (examId: string): boolean => {
    return checkCumulativeExamLocked(progress, examId, cumulativeExams, effectiveDemoUnlock, activeSemester, accessPolicy);
  };

  const isCumulativeExamCompleted = (examId: string): boolean => {
    return checkCumulativeExamCompleted(progress, examId);
  };

  const isTopicLocked = (topicId: string, languageId: string): boolean => {
    return checkTopicLocked(progress, topicId, languageId, programmingLanguages, effectiveDemoUnlock, activeSemester, accessPolicy);
  };

  const isTopicCompleted = (topicId: string): boolean => {
    return checkTopicCompleted(progress, topicId);
  };

  const isTopicCumulativeLocked = (topicId: string, languageId: string): boolean => {
    return checkTopicCumulativeLocked(progress, topicId, languageId, programmingLanguages, effectiveDemoUnlock, activeSemester, accessPolicy);
  };

  const isTopicCumulativeCompleted = (topicId: string): boolean => {
    return checkTopicCumulativeCompleted(progress, topicId);
  };

  const applyServerProgress = useCallback(
    (serverProgress?: StudentProgress | null) => {
      if (serverProgress) {
        const normalized = migrateProgress(serverProgress);
        setProgress(normalized);
        writeCache(storageKey, normalized);
        return;
      }
      if (user) {
        void refreshProgress();
      }
    },
    [user, storageKey, writeCache, refreshProgress]
  );

  const setLastActive = useCallback(
    (item: StudentProgress['lastActiveItem']) => {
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
          lastActiveItem: item,
        };
      });
      if (item && user) {
        void syncPreferencesToServer({ lastActiveItem: item });
      }
    },
    [user, syncPreferencesToServer]
  );

  const resetProgress = () => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(storageKey);
      } catch (e) {
        logger.error('Failed to remove progress', e);
      }
    }
    setProgress(sanitizeCachedDisplayProgress(null, user));
  };

  const toggleDemoUnlockAll = () => {
    if (!isDevEnv) return;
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

  const isUnitPurchased = (unitId: string): boolean => {
    if (effectiveDemoUnlock) return true;
    if (progress.subscriptionType === 'term') return true;
    return (progress.subscribedUnitIds || []).includes(unitId);
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        isHydrated,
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
        refreshProgress,
        applyServerProgress,
        setLastActive,
        resetProgress,
        demoUnlockAll: effectiveDemoUnlock,
        toggleDemoUnlockAll,
        getTheoreticalProgress,
        getPracticalProgress,
        getOverallProgress,
        recentResults,
        isUnitPurchased,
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
