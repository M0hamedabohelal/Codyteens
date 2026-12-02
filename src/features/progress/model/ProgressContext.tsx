'use client';

import React, { createContext, useContext } from 'react';
import { StudentProgress, ExamResult } from '@/shared/types';
import { useCurriculum } from '@/features/curriculum';
import { useAuth } from '@/features/auth';
import { usePricing } from '@/features/billing/model/PricingContext';
import { type AcademicSemesterId } from '@/lib/academicTermPolicy';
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
} from '@/lib/accessControlPolicy';
import {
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
import { isDevEnv, useProgressSync } from './useProgressSync';

export { sanitizeCachedDisplayProgress } from './progressStorage';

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

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { units, cumulativeExams, programmingLanguages } = useCurriculum();
  const { user, isReady } = useAuth();
  const { activeSemester, isTerm2Locked, accessPolicy } = usePricing();
  const {
    progress,
    isHydrated,
    demoUnlockAll,
    refreshProgress,
    applyServerProgress,
    setSelectedGradeId,
    setLastActive,
    resetProgress,
    toggleDemoUnlockAll,
  } = useProgressSync(user, isReady);

  const getUnitOverride = (unitId: string) => getUnitAccessOverride(accessPolicy, unitId);
  const getTrackOverride = (languageId: string) => getTrackAccessOverride(accessPolicy, languageId);
  const getExamOverride = (examId: string) => getExamAccessOverride(accessPolicy, examId);

  const isUnitAdminLocked = (unitId: string) => isEntryAdminLocked(getUnitOverride(unitId));
  const isUnitFreePreview = (unitId: string) => isEntryFreePreview(getUnitOverride(unitId));
  const isTrackAdminLocked = (languageId: string) =>
    isEntryAdminLocked(getTrackOverride(languageId));
  const isTrackFreePreview = (languageId: string) =>
    isEntryFreePreview(getTrackOverride(languageId));
  const isExamAdminLocked = (examId: string) => isEntryAdminLocked(getExamOverride(examId));
  const isExamFreePreview = (examId: string) => isEntryFreePreview(getExamOverride(examId));

  const isUnitTermLocked = (unitId: string) =>
    checkUnitTermLocked(
      units.find((u) => u.id === unitId),
      activeSemester,
      accessPolicy,
    );
  const isExamTermLocked = (examId: string) =>
    isExamEffectiveTermLocked(
      cumulativeExams.find((e) => e.id === examId),
      activeSemester,
      accessPolicy,
    );
  const isTrackTermLocked = (languageId: string) =>
    checkTrackTermLocked(
      programmingLanguages.find((l) => l.id === languageId),
      activeSemester,
      accessPolicy,
    );

  const effectiveDemoUnlock = isDevEnv && demoUnlockAll;

  const isLessonLocked = (lessonId: string, unitId: string) =>
    checkLessonLocked(
      progress,
      lessonId,
      unitId,
      units,
      effectiveDemoUnlock,
      activeSemester,
      accessPolicy,
    );
  const isLessonCompleted = (lessonId: string) => checkLessonCompleted(progress, lessonId);
  const isUnitExamLocked = (unitId: string) =>
    checkUnitExamLocked(progress, unitId, units, effectiveDemoUnlock, activeSemester, accessPolicy);
  const isUnitExamCompleted = (unitId: string) => checkUnitExamCompleted(progress, unitId);
  const isCumulativeExamLocked = (examId: string) =>
    checkCumulativeExamLocked(
      progress,
      examId,
      cumulativeExams,
      effectiveDemoUnlock,
      activeSemester,
      accessPolicy,
    );
  const isCumulativeExamCompleted = (examId: string) =>
    checkCumulativeExamCompleted(progress, examId);
  const isTopicLocked = (topicId: string, languageId: string) =>
    checkTopicLocked(
      progress,
      topicId,
      languageId,
      programmingLanguages,
      effectiveDemoUnlock,
      activeSemester,
      accessPolicy,
    );
  const isTopicCompleted = (topicId: string) => checkTopicCompleted(progress, topicId);
  const isTopicCumulativeLocked = (topicId: string, languageId: string) =>
    checkTopicCumulativeLocked(
      progress,
      topicId,
      languageId,
      programmingLanguages,
      effectiveDemoUnlock,
      activeSemester,
      accessPolicy,
    );
  const isTopicCumulativeCompleted = (topicId: string) =>
    checkTopicCumulativeCompleted(progress, topicId);

  const getTheoreticalProgress = (): number => {
    const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
    const gradeUnits = units.filter(
      (u) =>
        u.gradeId === activeGradeId &&
        !isUnitEffectiveTermLocked(u, activeSemester, accessPolicy) &&
        !isUnitAdminLocked(u.id),
    );
    const gradeExams = cumulativeExams.filter(
      (e) =>
        e.gradeId === activeGradeId &&
        !isExamEffectiveTermLocked(e, activeSemester, accessPolicy) &&
        !isExamAdminLocked(e.id),
    );
    return calcTheoreticalProgress(
      progress,
      gradeUnits.length > 0 ? gradeUnits : units,
      gradeExams,
    );
  };

  const getPracticalProgress = (): number => {
    const activeGradeId = user?.gradeId || progress.selectedGradeId || 'grade-2';
    const gradeLanguages = programmingLanguages.filter(
      (l) =>
        l.gradeId === activeGradeId &&
        !isTrackEffectiveTermLocked(l, activeSemester, accessPolicy) &&
        !isTrackAdminLocked(l.id),
    );
    return calcPracticalProgress(
      progress,
      gradeLanguages.length > 0 ? gradeLanguages : programmingLanguages,
    );
  };

  const getOverallProgress = (): number =>
    Math.round((getTheoreticalProgress() + getPracticalProgress()) / 2);

  const recentResults = Object.values(progress.examResults || {}).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  const isUnitPurchased = (unitId: string): boolean =>
    effectiveDemoUnlock ||
    progress.subscriptionType === 'term' ||
    (progress.subscribedUnitIds || []).includes(unitId);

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

export const useOptionalProgress = () => useContext(ProgressContext);

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used within a ProgressProvider');
  return context;
};

export default ProgressProvider;
