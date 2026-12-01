import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { MASTER_QUIZ_BANK } from './masterQuizBank';
import type { StudentProgress } from '@/shared/types';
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
  resolveAdminLockReason,
} from '@/lib/accessControl';

export type QuizKind =
  | 'lesson'
  | 'unit_exam'
  | 'cumulative_exam'
  | 'topic'
  | 'topic_cumulative';

export interface QuizDefinition {
  id: string;
  kind: QuizKind;
  gradeId: string;
  semesterId?: string;          // لتحديد الترم (أولى ثانوي: sem-1 / sem-2)
  unitId?: string;              // للدروس وامتحانات الوحدات
  languageId?: string;          // للمسارات البرمجية
  questionIds: string[];        // الأسئلة المسموح تقييمها فقط
  questionOptionCounts: Record<string, number>; // عدد الخيارات الصالح لكل سؤال
  requiresTerm: boolean;        // التراكمي النظري/البرمجي
  isFreePreview: boolean;       // g1-u1-l1 و u1-l1 فقط
}

const QUIZ_CATALOG: Map<string, QuizDefinition> = new Map();

function buildOptionCounts(questions: Array<{ id: string; options?: string[] }> = []): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const q of questions) {
    counts[q.id] = Array.isArray(q.options) ? q.options.length : 0;
  }
  return counts;
}

function buildCatalog() {
  if (QUIZ_CATALOG.size > 0) return;

  // 1. Lessons & Unit Exams from mockUnits
  for (const unit of mockUnits) {
    // Each lesson
    for (const lesson of unit.lessons) {
      const isFree = lesson.id === 'g1-u1-l1' || lesson.id === 'u1-l1';
      const qIds = (lesson.questions || []).map(q => q.id);
      QUIZ_CATALOG.set(lesson.id, {
        id: lesson.id,
        kind: 'lesson',
        gradeId: unit.gradeId,
        semesterId: unit.semesterId,
        unitId: unit.id,
        questionIds: qIds,
        questionOptionCounts: buildOptionCounts(lesson.questions),
        requiresTerm: false,
        isFreePreview: isFree,
      });
    }

    // Unit exam
    const examQIds = (unit.examQuestions || []).map(q => q.id);
    QUIZ_CATALOG.set(unit.id, {
      id: unit.id,
      kind: 'unit_exam',
      gradeId: unit.gradeId,
      semesterId: unit.semesterId,
      unitId: unit.id,
      questionIds: examQIds,
      questionOptionCounts: buildOptionCounts(unit.examQuestions),
      requiresTerm: false,
      isFreePreview: false,
    });
  }

  // 2. Cumulative Exams
  for (const exam of mockCumulativeExams) {
    const qIds = (exam.questions || []).map(q => q.id);
    QUIZ_CATALOG.set(exam.id, {
      id: exam.id,
      kind: 'cumulative_exam',
      gradeId: exam.gradeId,
      semesterId: exam.semesterId,
      questionIds: qIds,
      questionOptionCounts: buildOptionCounts(exam.questions),
      requiresTerm: true,
      isFreePreview: false,
    });
  }

  // 3. Programming Topics & Topic Cumulative
  for (const lang of mockProgrammingLanguages) {
    const semId =
      lang.gradeId === 'grade-1'
        ? (lang.termId === 'term-2' ? 'sem-2' : 'sem-1')
        : 'all';
    for (const topic of lang.topics) {
      // Topic comprehension quiz
      const qIds = (topic.questions || []).map(q => q.id);
      QUIZ_CATALOG.set(topic.id, {
        id: topic.id,
        kind: 'topic',
        gradeId: lang.gradeId,
        semesterId: semId,
        languageId: lang.id,
        questionIds: qIds,
        questionOptionCounts: buildOptionCounts(topic.questions),
        requiresTerm: true,
        isFreePreview: false,
      });

      // Topic cumulative quiz
      const cumQIds = (topic.cumulativeQuestions || []).map(q => q.id);
      const cumId = `cum-${topic.id}`;
      QUIZ_CATALOG.set(cumId, {
        id: cumId,
        kind: 'topic_cumulative',
        gradeId: lang.gradeId,
        semesterId: semId,
        languageId: lang.id,
        questionIds: cumQIds,
        questionOptionCounts: buildOptionCounts(topic.cumulativeQuestions),
        requiresTerm: true,
        isFreePreview: false,
      });
    }
  }
}

buildCatalog();

export function getQuizDefinition(quizId: string): QuizDefinition | undefined {
  buildCatalog();
  return QUIZ_CATALOG.get(quizId);
}

export function getAllQuizzes(): QuizDefinition[] {
  buildCatalog();
  return Array.from(QUIZ_CATALOG.values());
}

export interface UserAuthContext {
  id: string;
  email: string;
  role: 'student' | 'admin';
  subscription_type?: string;
  subscribed_unit_ids?: string;
}

function authorizeSequentialPrerequisites(
  quiz: QuizDefinition,
  serverProgress: StudentProgress | null | undefined
): { allowed: boolean; status: number; error?: string; message?: string } {
  const completedLessons = serverProgress?.completedLessons || [];
  const completedUnitExams = serverProgress?.completedUnitExams || [];
  const completedTopics = serverProgress?.completedTopics || [];

  if (quiz.kind === 'lesson') {
    const unit = mockUnits.find(u => u.id === quiz.unitId);
    const lesson = unit?.lessons.find(l => l.id === quiz.id);
    if (!unit || !lesson) {
      return { allowed: false, status: 404, error: 'not_found', message: 'الدرس غير موجود.' };
    }
    if (lesson.order > 1) {
      const prevLesson = unit.lessons.find(l => l.order === lesson.order - 1);
      if (!prevLesson || !completedLessons.includes(prevLesson.id)) {
        return {
          allowed: false,
          status: 403,
          error: 'sequence_locked',
          message: 'يجب إكمال الدرس السابق واجتياز اختباره أولاً لفتح هذا الدرس.',
        };
      }
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'unit_exam') {
    const unit = mockUnits.find(u => u.id === quiz.id);
    if (!unit) {
      return { allowed: false, status: 404, error: 'not_found', message: 'الوحدة غير موجودة.' };
    }
    const allDone = unit.lessons.every(l => completedLessons.includes(l.id));
    if (!allDone) {
      return {
        allowed: false,
        status: 403,
        error: 'sequence_locked',
        message: 'يجب إكمال جميع دروس الوحدة أولاً لفتح اختبار نهاية الوحدة.',
      };
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'cumulative_exam') {
    const exam = mockCumulativeExams.find(e => e.id === quiz.id);
    if (!exam) {
      return { allowed: false, status: 404, error: 'not_found', message: 'الامتحان التراكمي غير موجود.' };
    }
    const allRequiredUnitsPassed = exam.requiredUnitIds.every(uId =>
      completedUnitExams.includes(uId)
    );
    if (!allRequiredUnitsPassed) {
      return {
        allowed: false,
        status: 403,
        error: 'sequence_locked',
        message: 'يجب اجتياز اختبارات الوحدات المطلوبة أولاً لفتح الامتحان التراكمي.',
      };
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'topic') {
    const lang = mockProgrammingLanguages.find(l => l.id === quiz.languageId);
    const topic = lang?.topics.find(t => t.id === quiz.id);
    if (!lang || !topic) {
      return { allowed: false, status: 404, error: 'not_found', message: 'الموضوع البرمجي غير موجود.' };
    }
    if (topic.order > 1) {
      const prevTopic = lang.topics.find(t => t.order === topic.order - 1);
      if (!prevTopic || !completedTopics.includes(prevTopic.id)) {
        return {
          allowed: false,
          status: 403,
          error: 'sequence_locked',
          message: 'يجب استكمال الموضوع البرمجي السابق واجتياز اختباره أولاً.',
        };
      }
    }
    return { allowed: true, status: 200 };
  }

  if (quiz.kind === 'topic_cumulative') {
    const rawTopicId = quiz.id.replace(/^cum-/, '');
    if (!completedTopics.includes(rawTopicId)) {
      return {
        allowed: false,
        status: 403,
        error: 'sequence_locked',
        message: 'يجب استكمال الموضوع البرمجي واجتياز اختبار فهمه أولاً لفتح الأسئلة التراكمية.',
      };
    }
    return { allowed: true, status: 200 };
  }

  return { allowed: true, status: 200 };
}

export function authorizeQuiz(
  user: UserAuthContext | null | undefined,
  quiz: QuizDefinition | null | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
  serverProgress?: StudentProgress | null
): { allowed: boolean; status: number; error?: string; message?: string } {
  if (!quiz) {
    return {
      allowed: false,
      status: 404,
      error: 'not_found',
      message: 'الاختبار غير موجود.',
    };
  }

  if (user?.role === 'admin') {
    return { allowed: true, status: 200 };
  }

  const unitOverride = quiz.unitId ? getUnitAccessOverride(accessPolicy, quiz.unitId) : undefined;
  const trackOverride = quiz.languageId
    ? getTrackAccessOverride(accessPolicy, quiz.languageId)
    : undefined;
  const examOverride =
    quiz.kind === 'cumulative_exam' ? getExamAccessOverride(accessPolicy, quiz.id) : undefined;

  const primaryOverride =
    quiz.kind === 'cumulative_exam'
      ? examOverride
      : quiz.kind === 'topic' || quiz.kind === 'topic_cumulative'
        ? trackOverride
        : unitOverride;

  if (primaryOverride?.mode === 'locked') {
    return {
      allowed: false,
      status: 403,
      error: 'admin_locked',
      message: resolveAdminLockReason(primaryOverride),
    };
  }

  if (quiz.kind === 'cumulative_exam') {
    const exam = mockCumulativeExams.find(e => e.id === quiz.id);
    if (
      exam &&
      exam.requiredUnitIds.some(uId => isEntryAdminLocked(getUnitAccessOverride(accessPolicy, uId)))
    ) {
      return {
        allowed: false,
        status: 403,
        error: 'admin_locked',
        message: 'الامتحان التراكمي مقفل لأن إحدى الوحدات المرتبطة به مغلقة من الإدارة.',
      };
    }
  }

  // Free preview (g1-u1-l1 and u1-l1) is accessible to everyone including unauthenticated users
  if (quiz.isFreePreview) {
    return { allowed: true, status: 200 };
  }

  if (!user) {
    return {
      allowed: false,
      status: 401,
      error: 'unauthorized',
      message: 'يرجى تسجيل الدخول للوصول إلى هذا الاختبار.',
    };
  }

  if (primaryOverride?.mode === 'free_preview') {
    return { allowed: true, status: 200 };
  }

  const termLocked = isTermLockedForGrade(quiz.gradeId, quiz.semesterId, activeSemester);

  // Grade 1 Term 2 is strictly locked while the platform is in Term 1
  if (termLocked) {
    return {
      allowed: false,
      status: 403,
      error: 'term_locked',
      message: 'محتوى واختبارات الترم الثاني مقفولة حالياً أثناء الفصل الدراسي الأول.',
    };
  }

  const subType = user.subscription_type || 'none';
  let userUnits: string[] = [];
  try {
    userUnits = JSON.parse(user.subscribed_unit_ids || '[]');
  } catch {
    userUnits = [];
  }

  const hasTerm = subType === 'term';
  const hasUnit = quiz.unitId ? userUnits.includes(quiz.unitId) : false;
  const hasTrack = quiz.languageId ? (userUnits.includes(`track-${quiz.languageId}`) || hasTerm) : false;

  // Cumulative exams strictly require term subscription
  if (quiz.kind === 'cumulative_exam' || quiz.kind === 'topic_cumulative') {
    if (!hasTerm) {
      return {
        allowed: false,
        status: 403,
        error: 'subscription_required',
        message: 'الامتحانات التراكمية تتطلب اشتراك الترم الكامل.',
      };
    }
    return authorizeSequentialPrerequisites(quiz, serverProgress);
  }

  // Topic quizzes require either term or track subscription
  if (quiz.kind === 'topic') {
    if (!hasTerm && !hasTrack) {
      return {
        allowed: false,
        status: 403,
        error: 'subscription_required',
        message: 'اختبارات المسار البرمجي تتطلب اشتراكاً سارياً بالمسار أو الترم الكامل.',
      };
    }
    return authorizeSequentialPrerequisites(quiz, serverProgress);
  }

  // Unit exams and paid lessons require either term or unit subscription
  if (quiz.kind === 'lesson' || quiz.kind === 'unit_exam') {
    if (!hasTerm && !hasUnit) {
      return {
        allowed: false,
        status: 403,
        error: 'subscription_required',
        message: 'هذا المحتوى يتطلب اشتراكاً سارياً بالوحدة أو الترم.',
      };
    }
    return authorizeSequentialPrerequisites(quiz, serverProgress);
  }

  return authorizeSequentialPrerequisites(quiz, serverProgress);
}
