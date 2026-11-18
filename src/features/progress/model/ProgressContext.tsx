import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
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

// Clean initial empty progress state (Truthful MVP: new students start with 0% progress)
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

// Helper to migrate legacy 'cum-*' IDs to raw topic IDs (T0.2)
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

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { units, cumulativeExams, programmingLanguages } = useCurriculum();
  const { user } = useAuth();

  // Storage key is scoped to the user email so accounts do not share progress on the same device (T0.5)
  const userEmail = user?.email?.toLowerCase().trim();
  const storageKey = userEmail
    ? `egypt_edu_student_progress_${userEmail}`
    : 'egypt_edu_student_progress_guest';

  // Track the key for which progress was loaded to prevent cross-account write race (T2-06 / D-19)
  const loadedKeyRef = useRef<string>(storageKey);

  const [progress, setProgress] = useState<StudentProgress>(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        return migrateProgress(JSON.parse(saved));
      } catch (e) {
        logger.error('Failed to parse progress', e);
      }
    }
    return emptyProgress;
  });

  const [demoUnlockAll, setDemoUnlockAll] = useState<boolean>(() => {
    if (!import.meta.env.DEV) return false;
    return localStorage.getItem('egypt_edu_demo_unlock') === 'true';
  });

  // Switch/reload progress when logged in user changes
  useEffect(() => {
    if (loadedKeyRef.current === storageKey) return;

    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setProgress(migrateProgress(JSON.parse(saved)));
      } catch (e) {
        logger.error('Failed to parse progress for user', e);
        setProgress(emptyProgress);
      }
    } else {
      setProgress(emptyProgress);
    }
    loadedKeyRef.current = storageKey;
  }, [storageKey]);

  // Sync state to storage ONLY when loadedKeyRef matches current storageKey
  useEffect(() => {
    if (loadedKeyRef.current === storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    }
  }, [progress, storageKey]);

  useEffect(() => {
    if (import.meta.env.DEV) {
      localStorage.setItem('egypt_edu_demo_unlock', demoUnlockAll ? 'true' : 'false');
    }
  }, [demoUnlockAll]);

  const toggleDemoUnlockAll = () => {
    if (!import.meta.env.DEV) return;
    setDemoUnlockAll(prev => !prev);
  };

  // Lesson locking logic
  const isLessonCompleted = (lessonId: string) => progress.completedLessons.includes(lessonId);

  const isLessonLocked = (lessonId: string, unitId: string): boolean => {
    if (import.meta.env.DEV && demoUnlockAll) return false;

    // Find the unit and lesson index
    const unitIndex = units.findIndex(u => u.id === unitId);
    if (unitIndex === -1) return false;

    const unit = units[unitIndex];
    const lessonIndex = unit.lessons.findIndex(l => l.id === lessonId);
    if (lessonIndex === -1) return false;

    // First lesson of first unit is always unlocked
    if (unitIndex === 0 && lessonIndex === 0) return false;

    // If it's not the first lesson in the unit, previous lesson in this unit must be completed
    if (lessonIndex > 0) {
      const prevLesson = unit.lessons[lessonIndex - 1];
      return !isLessonCompleted(prevLesson.id);
    }

    // If it's the first lesson of a subsequent unit, the previous unit exam must be completed
    if (lessonIndex === 0 && unitIndex > 0) {
      const prevUnit = units[unitIndex - 1];
      return !progress.completedUnitExams.includes(prevUnit.id);
    }

    return false;
  };

  // Unit Exam locking logic
  const isUnitExamCompleted = (unitId: string) => progress.completedUnitExams.includes(unitId);

  const isUnitExamLocked = (unitId: string): boolean => {
    if (import.meta.env.DEV && demoUnlockAll) return false;
    const unit = units.find(u => u.id === unitId);
    if (!unit) return false;
    // All lessons of this unit must be completed
    return !unit.lessons.every(l => isLessonCompleted(l.id));
  };

  // Cumulative Exam locking logic
  const isCumulativeExamCompleted = (examId: string) =>
    progress.completedCumulativeExams.includes(examId);

  const isCumulativeExamLocked = (examId: string): boolean => {
    if (import.meta.env.DEV && demoUnlockAll) return false;
    const exam = cumulativeExams.find(e => e.id === examId);
    if (!exam) return false;
    // All required units must have their exams completed
    return !exam.requiredUnitIds.every(uid => isUnitExamCompleted(uid));
  };

  // Practical Programming locking logic
  const isTopicCompleted = (topicId: string) => progress.completedTopics.includes(topicId);

  const isTopicLocked = (topicId: string, languageId: string): boolean => {
    if (import.meta.env.DEV && demoUnlockAll) return false;
    const lang = programmingLanguages.find(l => l.id === languageId);
    if (!lang) return false;
    const topicIndex = lang.topics.findIndex(t => t.id === topicId);
    if (topicIndex === -1) return false;

    // First topic in language is always unlocked
    if (topicIndex === 0) return false;

    // Previous topic must be completed
    const prevTopic = lang.topics[topicIndex - 1];
    return !isTopicCompleted(prevTopic.id);
  };

  const isTopicCumulativeCompleted = (topicId: string) => {
    const cleanId = topicId.replace(/^cum-/, '');
    return progress.completedTopicCumulative.includes(cleanId);
  };

  const isTopicCumulativeLocked = (topicId: string, _languageId: string): boolean => {
    if (import.meta.env.DEV && demoUnlockAll) return false;
    // Topic itself must be completed before taking its cumulative questions
    return !isTopicCompleted(topicId);
  };

  // State mutations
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
      const cleanQuizId = result.quizId.replace(/^cum-/, '');
      const nextResults = {
        ...prev.examResults,
        [result.quizId]: result
      };

      let completedUnitExams = [...prev.completedUnitExams];
      let completedCumulativeExams = [...prev.completedCumulativeExams];
      let completedLessons = [...prev.completedLessons];
      let completedTopics = [...prev.completedTopics];
      let completedTopicCumulative = [...prev.completedTopicCumulative];

      if (result.passed) {
        if (result.type === 'unit_exam' && !completedUnitExams.includes(result.quizId)) {
          completedUnitExams.push(result.quizId);
        } else if (result.type === 'cumulative_exam' && !completedCumulativeExams.includes(result.quizId)) {
          completedCumulativeExams.push(result.quizId);
        } else if (result.type === 'lesson' && !completedLessons.includes(result.quizId)) {
          completedLessons.push(result.quizId);
        } else if (result.type === 'topic' && !completedTopics.includes(result.quizId)) {
          completedTopics.push(result.quizId);
        } else if (result.type === 'topic_cumulative' && !completedTopicCumulative.includes(cleanQuizId)) {
          completedTopicCumulative.push(cleanQuizId);
        }
      }

      return {
        ...prev,
        examResults: nextResults,
        completedUnitExams,
        completedCumulativeExams,
        completedLessons,
        completedTopics,
        completedTopicCumulative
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
    const cleanId = topicId.replace(/^cum-/, '');
    setProgress(prev => {
      if (prev.completedTopicCumulative.includes(cleanId)) return prev;
      return {
        ...prev,
        completedTopicCumulative: [...prev.completedTopicCumulative, cleanId]
      };
    });
  };

  const setSelectedGradeId = (gradeId: string) => {
    setProgress(prev => ({
      ...prev,
      selectedGradeId: gradeId
    }));
  };

  const setLastActive = (item: StudentProgress['lastActiveItem']) => {
    if (!item) return;
    setProgress(prev => ({ ...prev, lastActiveItem: item }));
  };

  const resetProgress = () => {
    setProgress(emptyProgress);
    localStorage.removeItem(storageKey);
  };

  // Progress percentages (T2-02 / D-08: accurate cross-language calculation)
  const getTheoreticalProgress = (): number => {
    const allLessonIds = new Set(units.flatMap(u => u.lessons.map(l => l.id)));
    const allUnitIds = new Set(units.map(u => u.id));
    const allCumulativeIds = new Set(cumulativeExams.map(e => e.id));

    const totalItems = allLessonIds.size + allUnitIds.size + allCumulativeIds.size;
    if (totalItems === 0) return 0;

    const validCompletedLessons = progress.completedLessons.filter(id => allLessonIds.has(id));
    const validCompletedUnitExams = progress.completedUnitExams.filter(id => allUnitIds.has(id));
    const validCompletedCumulativeExams = progress.completedCumulativeExams.filter(id => allCumulativeIds.has(id));

    const completed =
      validCompletedLessons.length +
      validCompletedUnitExams.length +
      validCompletedCumulativeExams.length;

    return Math.min(100, Math.round((completed / totalItems) * 100));
  };

  const getPracticalProgress = (): number => {
    const allTopicIds = new Set(
      programmingLanguages.flatMap(l => l.topics.map(t => t.id))
    );
    const totalTopics = allTopicIds.size;
    const totalItems = totalTopics * 2; // each topic has understanding questions + cumulative challenge
    if (totalItems === 0) return 0;

    const validCompletedTopics = progress.completedTopics.filter(id => allTopicIds.has(id));
    const validCompletedCumulative = progress.completedTopicCumulative.filter(id => allTopicIds.has(id));

    const completed = validCompletedTopics.length + validCompletedCumulative.length;
    return Math.min(100, Math.round((completed / totalItems) * 100));
  };

  const getOverallProgress = (): number => {
    const theo = getTheoreticalProgress();
    const prac = getPracticalProgress();
    return Math.round((theo + prac) / 2);
  };

  const recentResults = Object.values(progress.examResults).sort(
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
