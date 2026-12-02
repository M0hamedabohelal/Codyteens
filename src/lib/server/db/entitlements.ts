import {
  DEFAULT_ACTIVE_SEMESTER,
  isTermLockedForGrade,
  normalizeSemester,
} from '@/lib/academicTermPolicy';
import { VALID_UNIT_OR_TRACK_RE } from './schema';
import { getSetting } from './settings';

/** Resolves granted unit/track IDs cleanly for both vouchers and verified payment webhooks. */
export function resolveSubscriptionEntitlements(options: {
  gradeId: string;
  currentType: string;
  currentUnits: string[];
  grantedPlan: 'unit' | 'term';
  grantedUnitIds?: string[];
  requestedUnitId?: string;
}):
  | {
      ok: true;
      newSubscriptionType: 'unit' | 'term';
      finalUnits: string[];
    }
  | {
      ok: false;
      error: string;
      message: string;
    } {
  // An invalid grade is rejected instead of silently coerced to grade-1:
  // granting the wrong grade's units would be a billing error.
  if (options.gradeId !== 'grade-1' && options.gradeId !== 'grade-2') {
    return {
      ok: false,
      error: 'invalid_grade_id',
      message: 'الصف الدراسي غير مدعوم.',
    };
  }
  const effectiveGradeId = options.gradeId;
  const rawSemester = getSetting('active_semester');
  const activeSemester = rawSemester ? normalizeSemester(rawSemester) : DEFAULT_ACTIVE_SEMESTER;
  const newSubscriptionType: 'unit' | 'term' =
    options.currentType === 'term' || options.grantedPlan === 'term' ? 'term' : 'unit';

  if (newSubscriptionType === 'term') {
    const finalUnits =
      effectiveGradeId === 'grade-1'
        ? activeSemester === 'sem-1'
          ? ['g1-unit-1', 'g1-unit-2']
          : ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4']
        : ['unit-1', 'unit-2', 'unit-3', 'unit-4'];
    return { ok: true, newSubscriptionType, finalUnits };
  }

  const candidateUnits =
    options.grantedUnitIds && options.grantedUnitIds.length > 0
      ? options.grantedUnitIds
      : options.requestedUnitId && VALID_UNIT_OR_TRACK_RE.test(options.requestedUnitId)
        ? [options.requestedUnitId]
        : null;

  // A unit grant with no identifiable unit must fail closed instead of
  // silently defaulting to unit-1 of the grade.
  if (!candidateUnits) {
    return {
      ok: false,
      error: 'missing_unit',
      message: 'لم يتم تحديد الوحدة المراد تفعيلها.',
    };
  }

  for (const unitId of candidateUnits) {
    const targetSemester = unitId === 'g1-unit-3' || unitId === 'g1-unit-4' ? 'sem-2' : 'sem-1';
    if (isTermLockedForGrade(effectiveGradeId, targetSemester, activeSemester)) {
      return {
        ok: false,
        error: 'term_locked',
        message: 'الترم الثاني مغلق حالياً أثناء الفصل الدراسي الأول ولا يمكن تفعيل وحداته.',
      };
    }
  }

  return {
    ok: true,
    newSubscriptionType,
    finalUnits: Array.from(new Set([...options.currentUnits, ...candidateUnits])),
  };
}
