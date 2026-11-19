import { describe, it, expect } from 'vitest';
import { mockGrades, mockUnits, mockCumulativeExams } from '@/features/curriculum';
import { GRADE_PRICING, getPricingForGrade, getItemById } from '@/features/billing/data/pricingPlans';
import { StudentProgress } from '@/shared/types';
import { isLessonLocked, isUnitExamLocked } from '@/features/progress/lib/progressRules';

describe('Multi-Grade Curriculum & Pricing Tests', () => {
  it('1. Contains all 3 secondary grades', () => {
    expect(mockGrades.map(g => g.id)).toEqual(['grade-1', 'grade-2', 'grade-3']);
  });

  it('2. Grade 1 has 4 complete units and cumulative exams', () => {
    const g1Units = mockUnits.filter(u => u.gradeId === 'grade-1');
    expect(g1Units).toHaveLength(4);
    expect(g1Units[0].id).toBe('g1-unit-1');
    expect(g1Units[0].lessons).toHaveLength(4);

    const g1Exams = mockCumulativeExams.filter(e => e.gradeId === 'grade-1');
    expect(g1Exams.length).toBeGreaterThanOrEqual(2);
  });

  it('3. Grade 3 has 4 complete units and cumulative exams', () => {
    const g3Units = mockUnits.filter(u => u.gradeId === 'grade-3');
    expect(g3Units).toHaveLength(4);
    expect(g3Units[0].id).toBe('g3-unit-1');
    expect(g3Units[0].lessons).toHaveLength(4);

    const g3Exams = mockCumulativeExams.filter(e => e.gradeId === 'grade-3');
    expect(g3Exams.length).toBeGreaterThanOrEqual(2);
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

  it('5. First lesson of Grade 3 is unlocked for new Grade 3 student', () => {
    const emptyProgress: StudentProgress = {
      selectedGradeId: 'grade-3',
      completedLessons: [],
      completedUnitExams: [],
      completedCumulativeExams: [],
      completedTopics: [],
      completedTopicCumulative: [],
      examResults: {}
    };

    expect(isLessonLocked(emptyProgress, 'g3-u1-l1', 'g3-unit-1', mockUnits)).toBe(false);
    expect(isLessonLocked(emptyProgress, 'g3-u1-l2', 'g3-unit-1', mockUnits)).toBe(true);
  });

  it('6. Grade-based pricing returns distinct prices and plans per stage', () => {
    const pGrade1 = getPricingForGrade('grade-1');
    const pGrade2 = getPricingForGrade('grade-2');
    const pGrade3 = getPricingForGrade('grade-3');

    // Unit prices differ
    expect(pGrade1.perUnitPrice).toBe(65);
    expect(pGrade2.perUnitPrice).toBe(75);
    expect(pGrade3.perUnitPrice).toBe(85);

    // Full term prices differ
    expect(pGrade1.fullTermPlan.price).toBe(240);
    expect(pGrade2.fullTermPlan.price).toBe(290);
    expect(pGrade3.fullTermPlan.price).toBe(340);

    // Grade specific unit items
    expect(getItemById('g1-unit-1', 'grade-1').price).toBe(65);
    expect(getItemById('unit-1', 'grade-2').price).toBe(75);
    expect(getItemById('g3-unit-1', 'grade-3').price).toBe(85);
  });
});
