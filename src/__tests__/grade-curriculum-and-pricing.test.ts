import { describe, it, expect } from 'vitest';
import { mockGrades, mockUnits, mockCumulativeExams } from '@/features/curriculum';
import {
  GRADE_PRICING,
  PROGRAMMING_PRICING,
  getPricingForGrade,
  getItemById,
} from '@/features/billing/data/pricingPlans';
import { StudentProgress } from '@/shared/types';
import { isLessonLocked, isUnitExamLocked } from '@/features/progress/lib/progressRules';

describe('Multi-Grade Curriculum & Pricing Tests', () => {
  it('1. Student can choose between Grade 1 and Grade 2', () => {
    expect(mockGrades.map(g => g.id)).toEqual(['grade-1', 'grade-2']);
    expect(mockGrades[0].name).toContain('الأول الثانوي');
    expect(mockGrades[1].name).toContain('الثاني الثانوي');
  });

  it('2. Grade 1 has 2 terms and each term has its own units', () => {
    const g1Units = mockUnits.filter(u => u.gradeId === 'grade-1');
    expect(g1Units).toHaveLength(4);

    const term1Units = g1Units.filter(u => u.semesterId === 'sem-1');
    const term2Units = g1Units.filter(u => u.semesterId === 'sem-2');

    expect(term1Units).toHaveLength(2);
    expect(term1Units.map(u => u.id)).toEqual(['g1-unit-1', 'g1-unit-2']);

    expect(term2Units).toHaveLength(2);
    expect(term2Units.map(u => u.id)).toEqual(['g1-unit-3', 'g1-unit-4']);

    const g1Exams = mockCumulativeExams.filter(e => e.gradeId === 'grade-1');
    expect(g1Exams.length).toBeGreaterThanOrEqual(2);
  });

  it('3. Grade 2 is continuous on its own and divided strictly by units', () => {
    const g2Units = mockUnits.filter(u => u.gradeId === 'grade-2');
    expect(g2Units).toHaveLength(4);
    expect(g2Units.map(u => u.id)).toEqual(['unit-1', 'unit-2', 'unit-3', 'unit-4']);

    const g2Pricing = getPricingForGrade('grade-2');
    expect(g2Pricing.hasTerms).toBe(false);
  });

  it('4. First lesson of Grade 1 is unlocked for new student', () => {
    const emptyProgress: StudentProgress = {
      selectedGradeId: 'grade-1',
      completedLessons: [],
      completedUnitExams: [],
      completedCumulativeExams: [],
      completedTopics: [],
      completedTopicCumulative: [],
      examResults: {}
    };

    expect(isLessonLocked(emptyProgress, 'g1-u1-l1', 'g1-unit-1', mockUnits)).toBe(false);
    expect(isLessonLocked(emptyProgress, 'g1-u1-l2', 'g1-unit-1', mockUnits)).toBe(true);
  });

  it('5. Secondary curriculum pricing is separated from programming languages', () => {
    const pGrade1 = getPricingForGrade('grade-1');
    const pGrade2 = getPricingForGrade('grade-2');

    // Unit prices
    expect(pGrade1.perUnitPrice).toBe(65);
    expect(pGrade2.perUnitPrice).toBe(75);

    // Grade 1 has term 1 and term 2 plans + full year plan
    expect(pGrade1.hasTerms).toBe(true);
    expect(pGrade1.term1Plan?.price).toBe(110);
    expect(pGrade1.term2Plan?.price).toBe(110);
    expect(pGrade1.fullTermPlan.price).toBe(200);

    // Grade 2 has continuous full course plan
    expect(pGrade2.hasTerms).toBe(false);
    expect(pGrade2.fullTermPlan.price).toBe(240);

    // Secondary curriculum items are only theoretical
    expect(pGrade1.individualItems.every(i => i.category === 'theoretical')).toBe(true);
    expect(pGrade2.individualItems.every(i => i.category === 'theoretical')).toBe(true);

    // Programming tracks are independent
    expect(PROGRAMMING_PRICING.tracks).toHaveLength(4);
    expect(PROGRAMMING_PRICING.bundlePlan.price).toBe(220);
    expect(getItemById('track-python').price).toBe(120);
    expect(getItemById('track-javascript').price).toBe(100);
    expect(getItemById('track-html').price).toBe(95);
    expect(getItemById('track-scratch').price).toBe(80);
  });
});
