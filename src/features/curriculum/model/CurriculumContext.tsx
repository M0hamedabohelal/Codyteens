'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Unit, Lesson, ProgrammingLanguage, Topic, CumulativeExam, Question } from '@/shared/types';
import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { logger } from '@/shared/lib/logger';

interface CurriculumContextType {
  units: Unit[];
  cumulativeExams: CumulativeExam[];
  programmingLanguages: ProgrammingLanguage[];
  getUnitById: (unitId: string) => Unit | undefined;
  getLessonById: (lessonId: string) => { lesson: Lesson; unit: Unit } | undefined;
  getLanguageById: (langId: string) => ProgrammingLanguage | undefined;
  getTopicById: (topicId: string) => { topic: Topic; language: ProgrammingLanguage } | undefined;
  getCumulativeExamById: (examId: string) => CumulativeExam | undefined;
  // Admin Operations
  addUnit: (unit: Omit<Unit, 'id' | 'lessons' | 'examQuestions' | 'order'>) => void;
  updateUnit: (unitId: string, updates: Partial<Unit>) => void;
  deleteUnit: (unitId: string) => void;
  addLesson: (unitId: string, lesson: Omit<Lesson, 'id' | 'unitId' | 'questions' | 'order'>) => void;
  updateLesson: (lessonId: string, updates: Partial<Lesson>) => void;
  deleteLesson: (lessonId: string) => void;
  addTopic: (languageId: string, topic: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>) => void;
  updateTopic: (topicId: string, updates: Partial<Topic>) => void;
  deleteTopic: (topicId: string) => void;
  addQuestionToCumulativeExam: (examId: string, question: Omit<Question, 'id'>) => void;
  deleteQuestionFromCumulativeExam: (examId: string, questionId: string) => void;
  resetCurriculumToDefaults: () => void;
}

const CurriculumContext = createContext<CurriculumContextType | undefined>(undefined);

export const CurriculumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [units, setUnits] = useState<Unit[]>(mockUnits);
  const [cumulativeExams, setCumulativeExams] = useState<CumulativeExam[]>(mockCumulativeExams);
  const [programmingLanguages, setProgrammingLanguages] = useState<ProgrammingLanguage[]>(mockProgrammingLanguages);
  const isHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedUnits = localStorage.getItem('egypt_edu_units');
      if (savedUnits) {
        const parsed: Unit[] = JSON.parse(savedUnits);
        const existingIds = new Set(parsed.map(u => u.id));
        const missing = mockUnits.filter(u => !existingIds.has(u.id));
        const mergedUnits = missing.length > 0 ? [...parsed, ...missing] : parsed;
        // Legacy saves had every unit in 'sem-1' (or Grade 2 split into 'sem-1'/'sem-2') —
        // re-apply the default semesterId so Grade 1 Term 1/2 and Grade 2 unified ('all') are accurate.
        setUnits(
          mergedUnits.map(u => {
            const def = mockUnits.find(d => d.id === u.id);
            if (!def) return u;
            if (def.gradeId === 'grade-2' && u.semesterId !== 'all') {
              return { ...u, semesterId: 'all' };
            }
            if (u.semesterId === 'sem-1' && def.semesterId !== 'sem-1') {
              return { ...u, semesterId: def.semesterId };
            }
            return u;
          })
        );
      }
      const savedExams = localStorage.getItem('egypt_edu_cumulative_exams');
      if (savedExams) {
        const parsed: CumulativeExam[] = JSON.parse(savedExams);
        const existingIds = new Set(parsed.map(e => e.id));
        const missing = mockCumulativeExams.filter(e => !existingIds.has(e.id));
        const merged = missing.length > 0 ? [...parsed, ...missing] : parsed;
        setCumulativeExams(
          merged.map(e => {
            const def = mockCumulativeExams.find(d => d.id === e.id);
            if (def) {
              return {
                ...e,
                semesterId: def.semesterId,
                afterUnitId: e.afterUnitId || def.afterUnitId,
                requiredUnitIds: def.requiredUnitIds,
                description: e.id === 'cum-exam-1-2' ? '' : def.description,
              };
            }
            return e;
          })
        );
      }
      const savedLanguages = localStorage.getItem('egypt_edu_programming_languages');
      if (savedLanguages) {
        const parsed = JSON.parse(savedLanguages) as ProgrammingLanguage[];
        const existingIds = new Set(parsed.map(l => l.id));
        const missing = mockProgrammingLanguages.filter(l => !existingIds.has(l.id));
        // Backfill grade/term fields added after these saves, and keep Grade 2 tracks unified ('all').
        const merged = [
          ...parsed.map(l => {
            const def = mockProgrammingLanguages.find(d => d.id === l.id);
            if (!def) return l;
            return {
              ...l,
              gradeId: l.gradeId || def.gradeId,
              termId: def.gradeId === 'grade-2' ? 'all' : (l.termId || def.termId),
            };
          }),
          ...missing,
        ];
        setProgrammingLanguages(merged);
      }
    } catch (e) {
      logger.error('Error hydrating curriculum data', e);
    } finally {
      isHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (!isHydratedRef.current || typeof window === 'undefined') return;
    try {
      localStorage.setItem('egypt_edu_units', JSON.stringify(units));
    } catch (e) {
      logger.error('Error saving units to storage', e);
    }
  }, [units]);

  useEffect(() => {
    if (!isHydratedRef.current || typeof window === 'undefined') return;
    try {
      localStorage.setItem('egypt_edu_cumulative_exams', JSON.stringify(cumulativeExams));
    } catch (e) {
      logger.error('Error saving cumulative exams to storage', e);
    }
  }, [cumulativeExams]);

  useEffect(() => {
    if (!isHydratedRef.current || typeof window === 'undefined') return;
    try {
      localStorage.setItem('egypt_edu_programming_languages', JSON.stringify(programmingLanguages));
    } catch (e) {
      logger.error('Error saving programming languages to storage', e);
    }
  }, [programmingLanguages]);

  const getUnitById = (unitId: string): Unit | undefined => {
    return units.find(u => u.id === unitId);
  };

  const getLessonById = (lessonId: string): { lesson: Lesson; unit: Unit } | undefined => {
    for (const unit of units) {
      const lesson = unit.lessons.find(l => l.id === lessonId);
      if (lesson) {
        return { lesson, unit };
      }
    }
    return undefined;
  };

  const getLanguageById = (langId: string): ProgrammingLanguage | undefined => {
    return programmingLanguages.find(l => l.id === langId);
  };

  const getTopicById = (topicId: string): { topic: Topic; language: ProgrammingLanguage } | undefined => {
    for (const language of programmingLanguages) {
      const topic = language.topics.find(t => t.id === topicId);
      if (topic) {
        return { topic, language };
      }
    }
    return undefined;
  };

  const getCumulativeExamById = (examId: string): CumulativeExam | undefined => {
    return cumulativeExams.find(e => e.id === examId);
  };

  const addUnit = (unitData: Omit<Unit, 'id' | 'lessons' | 'examQuestions' | 'order'>) => {
    const newUnit: Unit = {
      ...unitData,
      id: `unit-${Date.now()}`,
      order: units.length + 1,
      lessons: [],
      examQuestions: []
    };
    setUnits(prev => [...prev, newUnit]);
  };

  const updateUnit = (unitId: string, updates: Partial<Unit>) => {
    setUnits(prev => prev.map(u => (u.id === unitId ? { ...u, ...updates } : u)));
  };

  const deleteUnit = (unitId: string) => {
    setUnits(prev => prev.filter(u => u.id !== unitId));
  };

  const addLesson = (unitId: string, lessonData: Omit<Lesson, 'id' | 'unitId' | 'questions' | 'order'>) => {
    setUnits(prev =>
      prev.map(u => {
        if (u.id !== unitId) return u;
        const newLesson: Lesson = {
          ...lessonData,
          id: `lesson-${Date.now()}`,
          unitId,
          order: u.lessons.length + 1,
          questions: []
        };
        return {
          ...u,
          lessons: [...u.lessons, newLesson]
        };
      })
    );
  };

  const updateLesson = (lessonId: string, updates: Partial<Lesson>) => {
    setUnits(prev =>
      prev.map(u => ({
        ...u,
        lessons: u.lessons.map(l => (l.id === lessonId ? { ...l, ...updates } : l))
      }))
    );
  };

  const deleteLesson = (lessonId: string) => {
    setUnits(prev =>
      prev.map(u => ({
        ...u,
        lessons: u.lessons.filter(l => l.id !== lessonId)
      }))
    );
  };

  const addTopic = (
    languageId: string,
    topicData: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>
  ) => {
    setProgrammingLanguages(prev =>
      prev.map(lang => {
        if (lang.id !== languageId) return lang;
        const newTopic: Topic = {
          ...topicData,
          id: `topic-${Date.now()}`,
          languageId,
          order: lang.topics.length + 1,
          questions: [],
          cumulativeQuestions: []
        };
        return {
          ...lang,
          topics: [...lang.topics, newTopic]
        };
      })
    );
  };

  const updateTopic = (topicId: string, updates: Partial<Topic>) => {
    setProgrammingLanguages(prev =>
      prev.map(lang => ({
        ...lang,
        topics: lang.topics.map(t => (t.id === topicId ? { ...t, ...updates } : t))
      }))
    );
  };

  const deleteTopic = (topicId: string) => {
    setProgrammingLanguages(prev =>
      prev.map(lang => ({
        ...lang,
        topics: lang.topics.filter(t => t.id !== topicId)
      }))
    );
  };

  const addQuestionToCumulativeExam = (examId: string, questionData: Omit<Question, 'id'>) => {
    const newQuestion: Question = {
      ...questionData,
      id: `cum-q-${Date.now()}`
    };
    setCumulativeExams(prev =>
      prev.map(e => (e.id === examId ? { ...e, questions: [...e.questions, newQuestion] } : e))
    );
  };

  const deleteQuestionFromCumulativeExam = (examId: string, questionId: string) => {
    setCumulativeExams(prev =>
      prev.map(e =>
        e.id === examId
          ? { ...e, questions: e.questions.filter(q => q.id !== questionId) }
          : e
      )
    );
  };

  const resetCurriculumToDefaults = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('egypt_edu_units');
      localStorage.removeItem('egypt_edu_cumulative_exams');
      localStorage.removeItem('egypt_edu_programming_languages');
    }
    setUnits(mockUnits);
    setCumulativeExams(mockCumulativeExams);
    setProgrammingLanguages(mockProgrammingLanguages);
  };

  return (
    <CurriculumContext.Provider
      value={{
        units,
        cumulativeExams,
        programmingLanguages,
        getUnitById,
        getLessonById,
        getLanguageById,
        getTopicById,
        getCumulativeExamById,
        addUnit,
        updateUnit,
        deleteUnit,
        addLesson,
        updateLesson,
        deleteLesson,
        addTopic,
        updateTopic,
        deleteTopic,
        addQuestionToCumulativeExam,
        deleteQuestionFromCumulativeExam,
        resetCurriculumToDefaults
      }}
    >
      {children}
    </CurriculumContext.Provider>
  );
};

export const useCurriculum = () => {
  const context = useContext(CurriculumContext);
  if (!context) {
    throw new Error('useCurriculum must be used within a CurriculumProvider');
  }
  return context;
};

export default CurriculumProvider;
