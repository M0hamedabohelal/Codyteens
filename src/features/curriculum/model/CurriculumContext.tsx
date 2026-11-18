import React, { createContext, useContext, useState, useEffect } from 'react';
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
  const [units, setUnits] = useState<Unit[]>(() => {
    const saved = localStorage.getItem('egypt_edu_units');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        logger.error('Error parsing units', e);
      }
    }
    return mockUnits;
  });

  const [cumulativeExams, setCumulativeExams] = useState<CumulativeExam[]>(() => {
    const saved = localStorage.getItem('egypt_edu_cumulative_exams');
    if (saved) {
      try {
        const parsed: CumulativeExam[] = JSON.parse(saved);
        return parsed.map(e => (e.id === 'cum-exam-1-2' ? { ...e, description: '' } : e));
      } catch (e) {
        logger.error('Error parsing cumulative exams', e);
      }
    }
    return mockCumulativeExams;
  });

  const [programmingLanguages, setProgrammingLanguages] = useState<ProgrammingLanguage[]>(() => {
    const saved = localStorage.getItem('egypt_edu_programming_languages');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        logger.error('Error parsing languages', e);
      }
    }
    return mockProgrammingLanguages;
  });

  useEffect(() => {
    localStorage.setItem('egypt_edu_units', JSON.stringify(units));
  }, [units]);

  useEffect(() => {
    localStorage.setItem('egypt_edu_cumulative_exams', JSON.stringify(cumulativeExams));
  }, [cumulativeExams]);

  useEffect(() => {
    localStorage.setItem('egypt_edu_programming_languages', JSON.stringify(programmingLanguages));
  }, [programmingLanguages]);

  const getUnitById = (unitId: string) => units.find(u => u.id === unitId);

  const getLessonById = (lessonId: string) => {
    for (const unit of units) {
      const lesson = unit.lessons.find(l => l.id === lessonId);
      if (lesson) return { lesson, unit };
    }
    return undefined;
  };

  const getLanguageById = (langId: string) =>
    programmingLanguages.find(l => l.id === langId);

  const getTopicById = (topicId: string) => {
    for (const language of programmingLanguages) {
      const topic = language.topics.find(t => t.id === topicId);
      if (topic) return { topic, language };
    }
    return undefined;
  };

  const getCumulativeExamById = (examId: string) =>
    cumulativeExams.find(e => e.id === examId);

  // Admin mutations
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
    const unit = getUnitById(unitId);
    if (!unit) return;

    const newLesson: Lesson = {
      ...lessonData,
      id: `lesson-${Date.now()}`,
      unitId,
      order: unit.lessons.length + 1,
      questions: [
        {
          id: `q-${Date.now()}-1`,
          text: `سؤال تقييمي لدرس: ${lessonData.title}`,
          options: ['الإجابة الأولى النموذجية', 'الإجابة الثانية الخاطئة', 'الإجابة الثالثة', 'الإجابة الرابعة'],
          correctOptionIndex: 0,
          explanation: 'الشرح التوضيحي لحل السؤال النموذجي.'
        }
      ]
    };

    setUnits(prev =>
      prev.map(u =>
        u.id === unitId ? { ...u, lessons: [...u.lessons, newLesson] } : u
      )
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

  const addTopic = (languageId: string, topicData: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>) => {
    const lang = getLanguageById(languageId);
    if (!lang) return;

    const newTopic: Topic = {
      ...topicData,
      id: `top-${Date.now()}`,
      languageId,
      order: lang.topics.length + 1,
      questions: [
        {
          id: `tq-${Date.now()}-1`,
          text: `سؤال تطبيقي لموضوع ${topicData.titleAr}`,
          options: ['خيار صحيح', 'خيار غير صحيح', 'خيار بديل', 'خيار أخير'],
          correctOptionIndex: 0,
          explanation: 'تطبيق مفاهيم الموضوع البرمجي.'
        }
      ],
      cumulativeQuestions: []
    };

    setProgrammingLanguages(prev =>
      prev.map(l =>
        l.id === languageId ? { ...l, topics: [...l.topics, newTopic] } : l
      )
    );
  };

  const updateTopic = (topicId: string, updates: Partial<Topic>) => {
    setProgrammingLanguages(prev =>
      prev.map(l => ({
        ...l,
        topics: l.topics.map(t => (t.id === topicId ? { ...t, ...updates } : t))
      }))
    );
  };

  const deleteTopic = (topicId: string) => {
    setProgrammingLanguages(prev =>
      prev.map(l => ({
        ...l,
        topics: l.topics.filter(t => t.id !== topicId)
      }))
    );
  };

  const addQuestionToCumulativeExam = (examId: string, questionData: Omit<Question, 'id'>) => {
    const newQuestion: Question = {
      ...questionData,
      id: `q-cum-${Date.now()}`
    };
    setCumulativeExams(prev =>
      prev.map(e =>
        e.id === examId ? { ...e, questions: [...e.questions, newQuestion] } : e
      )
    );
  };

  const deleteQuestionFromCumulativeExam = (examId: string, questionId: string) => {
    setCumulativeExams(prev =>
      prev.map(e =>
        e.id === examId ? { ...e, questions: e.questions.filter(q => q.id !== questionId) } : e
      )
    );
  };

  const resetCurriculumToDefaults = () => {
    setUnits(mockUnits);
    setCumulativeExams(mockCumulativeExams);
    setProgrammingLanguages(mockProgrammingLanguages);
    localStorage.removeItem('egypt_edu_units');
    localStorage.removeItem('egypt_edu_cumulative_exams');
    localStorage.removeItem('egypt_edu_programming_languages');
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

