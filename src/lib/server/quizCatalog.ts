import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { MASTER_QUIZ_BANK } from './masterQuizBank';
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
  requiresTerm: boolean;        // التراكمي النظري/البرمجي
  isFreePreview: boolean;       // g1-u1-l1 و u1-l1 فقط
}

const QUIZ_CATALOG: Map<string, QuizDefinition> = new Map();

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

export function authorizeQuiz(
  user: UserAuthContext | null | undefined,
  quiz: QuizDefinition | null | undefined,
  activeSemester: AcademicSemesterId = DEFAULT_ACTIVE_SEMESTER,
  accessPolicy: AccessControlPolicy = DEFAULT_ACCESS_CONTROL_POLICY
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

  const termLocked =
    quiz.kind === 'cumulative_exam'
      ? isTermLockedForGrade(quiz.gradeId, quiz.semesterId, activeSemester)
      : isTermLockedForGrade(quiz.gradeId, quiz.semesterId, activeSemester);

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
    return { allowed: true, status: 200 };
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
    return { allowed: true, status: 200 };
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
    return { allowed: true, status: 200 };
  }

  return { allowed: true, status: 200 };
}
