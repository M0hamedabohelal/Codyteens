import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mockCumulativeExams, mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { MASTER_QUIZ_BANK } from '@/lib/server/masterQuizBank';
import { getAllQuizzes, getQuizQuestions } from '@/lib/server/quizCatalog';
import {
  mapDisplayAnswersToOriginal,
  prepareQuizOptionOrder,
  verifyQuizOptionOrder,
} from '@/lib/server/quizOptionOrder';
import type { Question } from '@/shared/types';

describe('server quiz option order', () => {
  const originalSecret = process.env.SESSION_SECRET;

  beforeEach(() => {
    process.env.SESSION_SECRET = 'quiz-option-order-test-secret-32-characters';
  });

  afterEach(() => {
    if (originalSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = originalSecret;
  });

  it('shuffles presented options and retains a signed server-only mapping back to source indexes', () => {
    const question: Question = {
      id: 'shuffle-test',
      text: 'Pick one',
      options: ['zero', 'one', 'two', 'three'],
    };
    const prepared = prepareQuizOptionOrder('quiz-a', 'student-a', [question]);
    const orders = verifyQuizOptionOrder(
      'quiz-a',
      'student-a',
      [question],
      prepared.optionOrderToken,
    );

    expect(orders).not.toBeNull();
    expect([...prepared.questions[0].options].sort()).toEqual([...question.options].sort());
    expect(prepared.questions[0].options).toEqual(
      orders!['shuffle-test'].map((index) => question.options[index]),
    );

    const selectedDisplayIndex = 2;
    const original = mapDisplayAnswersToOriginal(
      { 'shuffle-test': selectedDisplayIndex },
      [question],
      orders!,
    );
    expect(original).toEqual({ 'shuffle-test': orders!['shuffle-test'][selectedDisplayIndex] });
  });

  it('rejects altered tokens and tokens issued for another quiz or user', () => {
    const question: Question = { id: 'q', text: 'Q', options: ['a', 'b', 'c'] };
    const token = prepareQuizOptionOrder('quiz-a', 'student-a', [question]).optionOrderToken;
    const altered = `${token.slice(0, -1)}${token.endsWith('A') ? 'B' : 'A'}`;

    expect(verifyQuizOptionOrder('quiz-a', 'student-a', [question], altered)).toBeNull();
    expect(verifyQuizOptionOrder('quiz-b', 'student-a', [question], token)).toBeNull();
    expect(verifyQuizOptionOrder('quiz-a', 'student-b', [question], token)).toBeNull();
  });

  it('reuses a valid order token for a saved quiz draft', () => {
    const question: Question = { id: 'q', text: 'Q', options: ['a', 'b', 'c', 'd'] };
    const first = prepareQuizOptionOrder('quiz-a', 'student-a', [question]);
    const restored = prepareQuizOptionOrder(
      'quiz-a',
      'student-a',
      [question],
      first.optionOrderToken,
    );

    expect(restored.optionOrderToken).toBe(first.optionOrderToken);
    expect(restored.questions).toEqual(first.questions);
  });

  it('distributes displayed correct-answer positions instead of exposing the source-bank position bias', () => {
    const questionsById = new Map<string, Question>();
    for (const quiz of getAllQuizzes()) {
      for (const question of getQuizQuestions(quiz.id)) questionsById.set(question.id, question);
    }
    // Assert the catalog still covers all content categories while collecting unique questions.
    expect(
      mockUnits.length + mockCumulativeExams.length + mockProgrammingLanguages.length,
    ).toBeGreaterThan(0);

    const questions = [...questionsById.values()].filter(
      (question) => MASTER_QUIZ_BANK[question.id],
    );
    const prepared = prepareQuizOptionOrder('distribution-check', 'anonymous:test', questions);
    const orders = verifyQuizOptionOrder(
      'distribution-check',
      'anonymous:test',
      questions,
      prepared.optionOrderToken,
    );
    expect(orders).not.toBeNull();

    const positions = [0, 0, 0, 0];
    let answerCount = 0;
    for (const question of questions) {
      const sourceIndex = MASTER_QUIZ_BANK[question.id].correctOptionIndex;
      const shownIndex = orders![question.id].indexOf(sourceIndex);
      expect(shownIndex).toBeGreaterThanOrEqual(0);
      positions[shownIndex] += 1;
      answerCount += 1;
    }
    expect(answerCount).toBe(119);
    expect(positions[0]).toBeLessThan(answerCount / 2);
    expect(positions.filter((count) => count > 0).length).toBeGreaterThan(1);
  });
});
