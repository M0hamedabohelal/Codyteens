import {
  DEFAULT_ACTIVE_SEMESTER,
  isTermLockedForGrade,
  normalizeSemester,
} from '@/lib/academicTerm';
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
  const effectiveGradeId = options.gradeId === 'grade-2' ? 'grade-2' : 'grade-1';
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
        : [effectiveGradeId === 'grade-1' ? 'g1-unit-1' : 'unit-1'];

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
