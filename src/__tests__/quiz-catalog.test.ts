import { describe, it, expect } from 'vitest';
import { getAllQuizzes, getQuizDefinition } from '@/lib/server/quizCatalog';
import { MASTER_QUIZ_BANK } from '@/lib/server/masterQuizBank';
import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';

describe('Quiz Catalog & Master Quiz Bank Consistency (P0-A)', () => {
  it('contains exactly 63 quizzes in the catalog', () => {
    const quizzes = getAllQuizzes();
    expect(quizzes.length).toBe(63);
  });

  it('has no duplicate quiz IDs', () => {
    const quizzes = getAllQuizzes();
    const ids = new Set(quizzes.map((q) => q.id));
    expect(ids.size).toBe(63);
  });

  it('every quiz has at least one question assigned', () => {
    const quizzes = getAllQuizzes();
    for (const q of quizzes) {
      expect(q.questionIds.length).toBeGreaterThan(0);
    }
  });

  it('contains exactly 119 unique questions across the catalog and master bank', () => {
    const quizzes = getAllQuizzes();
    const allCatalogQuestions = new Set<string>();
    for (const q of quizzes) {
      for (const qId of q.questionIds) {
        allCatalogQuestions.add(qId);
      }
    }

    expect(allCatalogQuestions.size).toBe(119);
    expect(Object.keys(MASTER_QUIZ_BANK).length).toBe(119);

    // Every catalog question must be in master quiz bank
    for (const qId of allCatalogQuestions) {
      expect(MASTER_QUIZ_BANK[qId]).toBeDefined();
      expect(typeof MASTER_QUIZ_BANK[qId].correctOptionIndex).toBe('number');
      expect(MASTER_QUIZ_BANK[qId].explanation).toBeTruthy();
    }

    // Every key in master quiz bank must be in catalog
    for (const bankKey of Object.keys(MASTER_QUIZ_BANK)) {
      expect(allCatalogQuestions.has(bankKey)).toBe(true);
    }
  });

  it('curriculum data matches master bank exactly (119/119)', () => {
    const curriculumQIds = new Set<string>();

    for (const u of mockUnits) {
      for (const l of u.lessons) {
        (l.questions || []).forEach((q) => curriculumQIds.add(q.id));
      }
      (u.examQuestions || []).forEach((q) => curriculumQIds.add(q.id));
    }

    for (const e of mockCumulativeExams) {
      (e.questions || []).forEach((q) => curriculumQIds.add(q.id));
    }

    for (const lang of mockProgrammingLanguages) {
      for (const t of lang.topics) {
        (t.questions || []).forEach((q) => curriculumQIds.add(q.id));
        (t.cumulativeQuestions || []).forEach((q) => curriculumQIds.add(q.id));
      }
    }

    expect(curriculumQIds.size).toBe(119);
    for (const qId of curriculumQIds) {
      expect(MASTER_QUIZ_BANK[qId]).toBeDefined();
    }
  });

  it('marks only g1-u1-l1 and u1-l1 as free preview', () => {
    const quizzes = getAllQuizzes();
    const freeQuizzes = quizzes.filter((q) => q.isFreePreview);
    expect(freeQuizzes.length).toBe(2);
    expect(freeQuizzes.map((q) => q.id).sort()).toEqual(['g1-u1-l1', 'u1-l1'].sort());

    const g1L1 = getQuizDefinition('g1-u1-l1');
    expect(g1L1?.isFreePreview).toBe(true);

    const u1L1 = getQuizDefinition('u1-l1');
    expect(u1L1?.isFreePreview).toBe(true);

    const u1L2 = getQuizDefinition('u1-l2');
    expect(u1L2?.isFreePreview).toBe(false);

    const g1L2 = getQuizDefinition('g1-u1-l2');
    expect(g1L2?.isFreePreview).toBe(false);
  });
});
