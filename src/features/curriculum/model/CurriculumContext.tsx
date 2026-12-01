'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Unit, Lesson, ProgrammingLanguage, Topic, CumulativeExam, Question } from '@/shared/types';
import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import {
  CURRICULUM_STORAGE_KEYS,
  clearCurriculumStorage,
  loadHydratedCurriculumData,
  saveCurriculumKey,
} from './curriculumStorage';

interface CurriculumContextType {
  units: Unit[];
  cumulativeExams: CumulativeExam[];
  programmingLanguages: ProgrammingLanguage[];
  getUnitById: (unitId: string) => Unit | undefined;
  getLessonById: (lessonId: string) => { lesson: Lesson; unit: Unit } | undefined;
  getLanguageById: (langId: string) => ProgrammingLanguage | undefined;
  getTopicById: (topicId: string) => { topic: Topic; language: ProgrammingLanguage } | undefined;
  getCumulativeExamById: (examId: string) => CumulativeExam | undefined;
  addUnit: (unit: Omit<Unit, 'id' | 'lessons' | 'examQuestions' | 'order'>) => void;
  updateUnit: (unitId: string, updates: Partial<Unit>) => void;
  deleteUnit: (unitId: string) => void;
  addLesson: (
    unitId: string,
    lesson: Omit<Lesson, 'id' | 'unitId' | 'questions' | 'order'>,
  ) => void;
  updateLesson: (lessonId: string, updates: Partial<Lesson>) => void;
  deleteLesson: (lessonId: string) => void;
  addTopic: (
    languageId: string,
    topic: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>,
  ) => void;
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
  const [programmingLanguages, setProgrammingLanguages] =
    useState<ProgrammingLanguage[]>(mockProgrammingLanguages);
  const isHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const loaded = loadHydratedCurriculumData();
    setUnits(loaded.units);
    setCumulativeExams(loaded.cumulativeExams);
    setProgrammingLanguages(loaded.programmingLanguages);
    isHydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (isHydratedRef.current) saveCurriculumKey(CURRICULUM_STORAGE_KEYS.units, units);
  }, [units]);

  useEffect(() => {
    if (isHydratedRef.current) {
      saveCurriculumKey(CURRICULUM_STORAGE_KEYS.cumulativeExams, cumulativeExams);
    }
  }, [cumulativeExams]);

  useEffect(() => {
    if (isHydratedRef.current) {
      saveCurriculumKey(CURRICULUM_STORAGE_KEYS.programmingLanguages, programmingLanguages);
    }
  }, [programmingLanguages]);

  const getUnitById = (unitId: string) => units.find((u) => u.id === unitId);

  const getLessonById = (lessonId: string) => {
    for (const unit of units) {
      const lesson = unit.lessons.find((l) => l.id === lessonId);
      if (lesson) return { lesson, unit };
    }
    return undefined;
  };

  const getLanguageById = (langId: string) => programmingLanguages.find((l) => l.id === langId);

  const getTopicById = (topicId: string) => {
    for (const language of programmingLanguages) {
      const topic = language.topics.find((t) => t.id === topicId);
      if (topic) return { topic, language };
    }
    return undefined;
  };

  const getCumulativeExamById = (examId: string) => cumulativeExams.find((e) => e.id === examId);

  const addUnit = (unitData: Omit<Unit, 'id' | 'lessons' | 'examQuestions' | 'order'>) => {
    setUnits((prev) => [
      ...prev,
      {
        ...unitData,
        id: `unit-${Date.now()}`,
        order: units.length + 1,
        lessons: [],
        examQuestions: [],
      },
    ]);
  };

  const updateUnit = (unitId: string, updates: Partial<Unit>) =>
    setUnits((prev) => prev.map((u) => (u.id === unitId ? { ...u, ...updates } : u)));

  const deleteUnit = (unitId: string) => setUnits((prev) => prev.filter((u) => u.id !== unitId));

  const addLesson = (
    unitId: string,
    lessonData: Omit<Lesson, 'id' | 'unitId' | 'questions' | 'order'>,
  ) => {
    setUnits((prev) =>
      prev.map((u) =>
        u.id !== unitId
          ? u
          : {
              ...u,
              lessons: [
                ...u.lessons,
                {
                  ...lessonData,
                  id: `lesson-${Date.now()}`,
                  unitId,
                  order: u.lessons.length + 1,
                  questions: [],
                },
              ],
            },
      ),
    );
  };

  const updateLesson = (lessonId: string, updates: Partial<Lesson>) => {
    setUnits((prev) =>
      prev.map((u) => ({
        ...u,
        lessons: u.lessons.map((l) => (l.id === lessonId ? { ...l, ...updates } : l)),
      })),
    );
  };

  const deleteLesson = (lessonId: string) => {
    setUnits((prev) =>
      prev.map((u) => ({
        ...u,
        lessons: u.lessons.filter((l) => l.id !== lessonId),
      })),
    );
  };

  const addTopic = (
    languageId: string,
    topicData: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>,
  ) => {
    setProgrammingLanguages((prev) =>
      prev.map((lang) =>
        lang.id !== languageId
          ? lang
          : {
              ...lang,
              topics: [
                ...lang.topics,
                {
                  ...topicData,
                  id: `topic-${Date.now()}`,
                  languageId,
                  order: lang.topics.length + 1,
                  questions: [],
                  cumulativeQuestions: [],
                },
              ],
            },
      ),
    );
  };

  const updateTopic = (topicId: string, updates: Partial<Topic>) => {
    setProgrammingLanguages((prev) =>
      prev.map((lang) => ({
        ...lang,
        topics: lang.topics.map((t) => (t.id === topicId ? { ...t, ...updates } : t)),
      })),
    );
  };

  const deleteTopic = (topicId: string) => {
    setProgrammingLanguages((prev) =>
      prev.map((lang) => ({
        ...lang,
        topics: lang.topics.filter((t) => t.id !== topicId),
      })),
    );
  };

  const addQuestionToCumulativeExam = (examId: string, questionData: Omit<Question, 'id'>) => {
    const newQuestion: Question = { ...questionData, id: `cum-q-${Date.now()}` };
    setCumulativeExams((prev) =>
      prev.map((e) => (e.id === examId ? { ...e, questions: [...e.questions, newQuestion] } : e)),
    );
  };

  const deleteQuestionFromCumulativeExam = (examId: string, questionId: string) => {
    setCumulativeExams((prev) =>
      prev.map((e) =>
        e.id === examId ? { ...e, questions: e.questions.filter((q) => q.id !== questionId) } : e,
      ),
    );
  };

  const resetCurriculumToDefaults = () => {
    clearCurriculumStorage();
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
        resetCurriculumToDefaults,
      }}
    >
      {children}
    </CurriculumContext.Provider>
  );
};

export const useCurriculum = () => {
  const context = useContext(CurriculumContext);
  if (!context) throw new Error('useCurriculum must be used within a CurriculumProvider');
  return context;
};

export default CurriculumProvider;
