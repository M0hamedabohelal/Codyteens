import { StudentProgress, ExamResult, Unit, CumulativeExam, ProgrammingLanguage } from '@/shared/types';
import {
  AcademicSemesterId,
  DEFAULT_ACTIVE_SEMESTER,
  isTermLockedForGrade,
} from '@/lib/academicTerm';

export function isUnitTermLocked(
  unit: Pick<Unit, 'gradeId' | 'semesterId'> | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER
): boolean {
  if (!unit) return false;
  return isTermLockedForGrade(unit.gradeId, unit.semesterId, activeSemester);
}

export function isPracticalTrackTermLocked(
  language: Pick<ProgrammingLanguage, 'gradeId' | 'termId'> | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER
): boolean {
  if (!language) return false;
  return isTermLockedForGrade(language.gradeId, language.termId, activeSemester);
}

export const emptyProgress: StudentProgress = {
  selectedGradeId: 'grade-2',
  completedLessons: [],
  completedUnitExams: [],
  completedCumulativeExams: [],
  completedTopics: [],
  completedTopicCumulative: [],
  examResults: {},
  lastActiveItem: undefined,
  subscriptionType: 'none',
  subscribedUnitIds: []
};

export function migrateProgress(data: StudentProgress | null | undefined): StudentProgress {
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
    examResults: data.examResults || {},
    subscriptionType: data.subscriptionType || 'none',
    subscribedUnitIds: data.subscribedUnitIds || []
  };
}

export function isLessonCompleted(progress: StudentProgress, lessonId: string): boolean {
  return progress.completedLessons.includes(lessonId);
}

export function isLessonLocked(
  progress: StudentProgress,
  lessonId: string,
  unitId: string,
  units: Unit[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER
): boolean {
  const unit = units.find(u => u.id === unitId);
  if (!unit) return false;

  if (isUnitTermLocked(unit, activeSemester)) {
    return true;
  }

  if (demoUnlockAll) return false;

  const hasTermSubscription = progress.subscriptionType === 'term';
  const hasUnitSubscription = (progress.subscribedUnitIds || []).includes(unitId);

  // If the unit is unlocked via subscription (Term or Single Unit purchase):
  if (hasTermSubscription || hasUnitSubscription) {
    const lesson = unit.lessons.find(l => l.id === lessonId);
    if (!lesson) return false;
    if (lesson.order === 1) return false;
    const prevLesson = unit.lessons.find(l => l.order === lesson.order - 1);
    if (!prevLesson) return false;
    return !progress.completedLessons.includes(prevLesson.id);
  }

  // If student is NOT subscribed:
  // ONLY the very first lesson of the first unit (Unit 1, Lesson 1) is unlocked as a free preview.
  // All other lessons in Unit 1 and all subsequent units are strictly locked behind paid subscription (Resolves P0-B).
  const lesson = unit.lessons.find(l => l.id === lessonId);
  if (!lesson) return false;

  const isFreePreviewLesson = unit.order === 1 && lesson.order === 1;
  if (isFreePreviewLesson) {
    return false;
  }

  return true;
}

export function isUnitExamCompleted(progress: StudentProgress, unitId: string): boolean {
  return progress.completedUnitExams.includes(unitId);
}

export function isUnitExamLocked(
  progress: StudentProgress,
  unitId: string,
  units: Unit[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER
): boolean {
  const unit = units.find(u => u.id === unitId);
  if (!unit) return false;

  if (isUnitTermLocked(unit, activeSemester)) {
    return true;
  }

  if (demoUnlockAll) return false;

  const hasTermSubscription = progress.subscriptionType === 'term';
  const hasUnitSubscription = (progress.subscribedUnitIds || []).includes(unitId);

  // Unit exams strictly require an active subscription for that unit (Resolves P0-B)
  if (!hasTermSubscription && !hasUnitSubscription) {
    return true;
  }

  return !unit.lessons.every(l => progress.completedLessons.includes(l.id));
}

export function isCumulativeExamCompleted(progress: StudentProgress, examId: string): boolean {
  return progress.completedCumulativeExams.includes(examId);
}

export function isCumulativeExamLocked(
  progress: StudentProgress,
  examId: string,
  cumulativeExams: CumulativeExam[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER
): boolean {
  const exam = cumulativeExams.find(e => e.id === examId);
  if (!exam) return false;

  if (isTermLockedForGrade(exam.gradeId, exam.semesterId, activeSemester)) {
    return true;
  }

  if (demoUnlockAll) return false;

  return !exam.requiredUnitIds.every(uId => progress.completedUnitExams.includes(uId));
}

export function isTopicCompleted(progress: StudentProgress, topicId: string): boolean {
  return progress.completedTopics.includes(topicId);
}

export function isTopicLocked(
  progress: StudentProgress,
  topicId: string,
  languageId: string,
  programmingLanguages: ProgrammingLanguage[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER
): boolean {
  const language = programmingLanguages.find(l => l.id === languageId);
  if (!language) return false;

  if (isPracticalTrackTermLocked(language, activeSemester)) {
    return true;
  }

  if (demoUnlockAll) return false;

  const topic = language.topics.find(t => t.id === topicId);
  if (!topic) return false;

  if (topic.order === 1) return false;

  const prevTopic = language.topics.find(t => t.order === topic.order - 1);
  if (!prevTopic) return false;

  return !progress.completedTopics.includes(prevTopic.id);
}

export function isTopicCumulativeCompleted(progress: StudentProgress, topicId: string): boolean {
  const rawId = topicId.replace(/^cum-/, '');
  return progress.completedTopicCumulative.includes(rawId);
}

export function isTopicCumulativeLocked(
  progress: StudentProgress,
  topicId: string,
  languageId?: string,
  programmingLanguages?: ProgrammingLanguage[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER
): boolean {
  if (!languageId || !programmingLanguages) {
    return demoUnlockAll ? false : !progress.completedTopics.includes(topicId);
  }
  const language = programmingLanguages.find(l => l.id === languageId);
  if (!language) return false;

  if (isPracticalTrackTermLocked(language, activeSemester)) {
    return true;
  }

  if (demoUnlockAll) return false;

  const topic = language.topics.find(t => t.id === topicId);
  if (!topic) return false;

  return !progress.completedTopics.includes(topic.id);
}

export function recordExamResult(prev: StudentProgress, result: ExamResult): StudentProgress {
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
}

export function getTheoreticalProgress(
  progress: StudentProgress,
  units: Unit[],
  cumulativeExams: CumulativeExam[] = []
): number {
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
}

export function getPracticalProgress(
  progress: StudentProgress,
  programmingLanguages: ProgrammingLanguage[]
): number {
  const allTopicIds = new Set(
    programmingLanguages.flatMap(l => l.topics.map(t => t.id))
  );
  const totalTopics = allTopicIds.size;
  const totalItems = totalTopics * 2;
  if (totalItems === 0) return 0;

  const validCompletedTopics = progress.completedTopics.filter(id => allTopicIds.has(id));
  const validCompletedCumulative = progress.completedTopicCumulative.filter(id => allTopicIds.has(id));

  const completed = validCompletedTopics.length + validCompletedCumulative.length;
  return Math.min(100, Math.round((completed / totalItems) * 100));
}

export function getOverallProgress(
  progress: StudentProgress,
  units: Unit[],
  programmingLanguages: ProgrammingLanguage[]
): number {
  const theoretical = getTheoreticalProgress(progress, units);
  const practical = getPracticalProgress(progress, programmingLanguages);
  return Math.round((theoretical + practical) / 2);
}
