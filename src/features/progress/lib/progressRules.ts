import { StudentProgress, ExamResult, Unit, CumulativeExam, ProgrammingLanguage } from '@/shared/types';
import {
  AcademicSemesterId,
  DEFAULT_ACTIVE_SEMESTER,
  isTermLockedForGrade,
} from '@/lib/academicTerm';
import {
  type AccessControlPolicy,
  DEFAULT_ACCESS_CONTROL_POLICY,
  getExamAccessOverride,
  getTrackAccessOverride,
  getUnitAccessOverride,
  isEntryAdminLocked,
  isEntryFreePreview,
  isExamEffectiveTermLocked,
  isTrackEffectiveTermLocked,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControl';

export function isUnitTermLocked(
  unit: Pick<Unit, 'id' | 'gradeId' | 'semesterId'> | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return isUnitEffectiveTermLocked(unit, activeSemester, accessPolicy);
}

export function isUnitAdminLocked(
  unit: Pick<Unit, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return Boolean(unit && isEntryAdminLocked(getUnitAccessOverride(accessPolicy, unit.id)));
}

export function isUnitFreePreview(
  unit: Pick<Unit, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return Boolean(unit && isEntryFreePreview(getUnitAccessOverride(accessPolicy, unit.id)));
}

export function isPracticalTrackTermLocked(
  language: Pick<ProgrammingLanguage, 'id' | 'gradeId' | 'termId'> | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return isTrackEffectiveTermLocked(language, activeSemester, accessPolicy);
}

export function isTrackAdminLocked(
  language: Pick<ProgrammingLanguage, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return Boolean(language && isEntryAdminLocked(getTrackAccessOverride(accessPolicy, language.id)));
}

export function isTrackFreePreview(
  language: Pick<ProgrammingLanguage, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return Boolean(language && isEntryFreePreview(getTrackAccessOverride(accessPolicy, language.id)));
}

export function isExamAdminLocked(
  exam: Pick<CumulativeExam, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return Boolean(exam && isEntryAdminLocked(getExamAccessOverride(accessPolicy, exam.id)));
}

export function isExamFreePreview(
  exam: Pick<CumulativeExam, 'id'> | undefined,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  return Boolean(exam && isEntryFreePreview(getExamAccessOverride(accessPolicy, exam.id)));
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

const allowDemoUnlock = (demoUnlockAll: boolean): boolean =>
  demoUnlockAll && process.env.NODE_ENV !== 'production';

export function isLessonLocked(
  progress: StudentProgress,
  lessonId: string,
  unitId: string,
  units: Unit[],
  demoUnlockAll = false,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  const unit = units.find(u => u.id === unitId);
  if (!unit) return true;

  if (isUnitAdminLocked(unit, accessPolicy)) {
    return true;
  }

  if (isUnitFreePreview(unit, accessPolicy)) {
    return false;
  }

  if (isUnitTermLocked(unit, activeSemester, accessPolicy)) {
    return true;
  }

  if (allowDemoUnlock(demoUnlockAll)) return false;

  const hasTermSubscription = progress.subscriptionType === 'term';
  const hasUnitSubscription = (progress.subscribedUnitIds || []).includes(unitId);

  const lesson = unit.lessons.find(l => l.id === lessonId);
  if (!lesson) return true;

  // If the unit is unlocked via subscription (Term or Single Unit purchase):
  if (hasTermSubscription || hasUnitSubscription) {
    if (lesson.order === 1) return false;
    const prevLesson = unit.lessons.find(l => l.order === lesson.order - 1);
    if (!prevLesson) return true;
    return !progress.completedLessons.includes(prevLesson.id);
  }

  // If student is NOT subscribed:
  // ONLY the very first lesson of the first unit (Unit 1, Lesson 1) is unlocked as a free preview.
  // All other lessons in Unit 1 and all subsequent units are strictly locked behind paid subscription (Resolves P0-B).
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
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  const unit = units.find(u => u.id === unitId);
  if (!unit) return true;

  if (isUnitAdminLocked(unit, accessPolicy)) {
    return true;
  }

  if (isUnitFreePreview(unit, accessPolicy)) {
    return false;
  }

  if (isUnitTermLocked(unit, activeSemester, accessPolicy)) {
    return true;
  }

  if (allowDemoUnlock(demoUnlockAll)) return false;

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
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  const exam = cumulativeExams.find(e => e.id === examId);
  if (!exam) return true;

  if (isExamAdminLocked(exam, accessPolicy)) {
    return true;
  }

  if (isExamFreePreview(exam, accessPolicy)) {
    return false;
  }

  if (isExamEffectiveTermLocked(exam, activeSemester, accessPolicy)) {
    return true;
  }

  if (exam.requiredUnitIds.some(uId => isEntryAdminLocked(getUnitAccessOverride(accessPolicy, uId)))) {
    return true;
  }

  if (allowDemoUnlock(demoUnlockAll)) return false;

  // Cumulative exams strictly require full term subscription (matches server authorizeQuiz)
  if (progress.subscriptionType !== 'term') {
    return true;
  }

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
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  const language = programmingLanguages.find(l => l.id === languageId);
  if (!language) return true;

  if (isTrackAdminLocked(language, accessPolicy)) {
    return true;
  }

  if (isTrackFreePreview(language, accessPolicy)) {
    return false;
  }

  if (isPracticalTrackTermLocked(language, activeSemester, accessPolicy)) {
    return true;
  }

  if (allowDemoUnlock(demoUnlockAll)) return false;

  const topic = language.topics.find(t => t.id === topicId);
  if (!topic) return true;

  // Decision 1.6: Topic 1 (order === 1) in each programming track is an intended free preview
  // (after admin-lock, admin-free-preview, and term-lock checks).
  if (topic.order === 1) return false;

  const hasTermSubscription = progress.subscriptionType === 'term';
  const hasTrackSubscription = (progress.subscribedUnitIds || []).includes(`track-${languageId}`);
  if (!hasTermSubscription && !hasTrackSubscription) {
    return true;
  }

  const prevTopic = language.topics.find(t => t.order === topic.order - 1);
  if (!prevTopic) return true;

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
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
): boolean {
  if (!languageId || !programmingLanguages) {
    return true;
  }
  const language = programmingLanguages.find(l => l.id === languageId);
  if (!language) return true;

  if (isTrackAdminLocked(language, accessPolicy)) {
    return true;
  }

  if (isTrackFreePreview(language, accessPolicy)) {
    return false;
  }

  if (isPracticalTrackTermLocked(language, activeSemester, accessPolicy)) {
    return true;
  }

  if (allowDemoUnlock(demoUnlockAll)) return false;

  if (progress.subscriptionType !== 'term') {
    return true;
  }

  const topic = language.topics.find(t => t.id === topicId);
  if (!topic) return true;

  return !progress.completedTopics.includes(topic.id);
}

export function recordExamResult(prev: StudentProgress, result: ExamResult): StudentProgress {
  const existing = prev.examResults[result.quizId];
  let bestResult = result;
  if (existing) {
    if (existing.passed && !result.passed) {
      bestResult = existing;
    } else if (existing.passed === result.passed && existing.percentage > result.percentage) {
      bestResult = existing;
    }
  }

  const newResults = {
    ...prev.examResults,
    [result.quizId]: bestResult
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
