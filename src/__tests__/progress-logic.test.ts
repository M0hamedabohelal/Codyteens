import { describe, it, expect } from 'vitest';
import { mockUnits, mockCumulativeExams } from '@/features/curriculum';
import { mockProgrammingLanguages } from '@/features/programming';
import { StudentProgress, ExamResult } from '@/shared/types';

// Helper mock progress logic mirror
function isLessonCompleted(progress: StudentProgress, lessonId: string): boolean {
  return progress.completedLessons.includes(lessonId);
}

function isLessonLocked(progress: StudentProgress, lessonId: string, unitId: string): boolean {
  const unitIndex = mockUnits.findIndex(u => u.id === unitId);
  if (unitIndex === -1) return false;

  const unit = mockUnits[unitIndex];
  const lessonIndex = unit.lessons.findIndex(l => l.id === lessonId);
  if (lessonIndex === -1) return false;

  // First lesson of first unit is always unlocked
  if (unitIndex === 0 && lessonIndex === 0) return false;

  // If not first lesson in unit, previous lesson in this unit must be completed
  if (lessonIndex > 0) {
    const prevLesson = unit.lessons[lessonIndex - 1];
    return !isLessonCompleted(progress, prevLesson.id);
  }

  // If first lesson of subsequent unit, previous unit exam must be completed
  if (lessonIndex === 0 && unitIndex > 0) {
    const prevUnit = mockUnits[unitIndex - 1];
    return !progress.completedUnitExams.includes(prevUnit.id);
  }

  return false;
}

function isUnitExamLocked(progress: StudentProgress, unitId: string): boolean {
  const unit = mockUnits.find(u => u.id === unitId);
  if (!unit) return false;
  return !unit.lessons.every(l => isLessonCompleted(progress, l.id));
}

function isCumulativeExamLocked(progress: StudentProgress, examId: string): boolean {
  const exam = mockCumulativeExams.find(e => e.id === examId);
  if (!exam) return false;
  return !exam.requiredUnitIds.every(uid => progress.completedUnitExams.includes(uid));
}

function isTopicCompleted(progress: StudentProgress, topicId: string): boolean {
  return progress.completedTopics.includes(topicId);
}

function isTopicLocked(progress: StudentProgress, topicId: string, languageId: string): boolean {
  const lang = mockProgrammingLanguages.find(l => l.id === languageId);
  if (!lang) return false;
  const topicIndex = lang.topics.findIndex(t => t.id === topicId);
  if (topicIndex === -1) return false;
  if (topicIndex === 0) return false;
  const prevTopic = lang.topics[topicIndex - 1];
  return !isTopicCompleted(progress, prevTopic.id);
}

function isTopicCumulativeLocked(progress: StudentProgress, topicId: string): boolean {
  return !isTopicCompleted(progress, topicId);
}

function getTheoreticalProgress(progress: StudentProgress): number {
  const allLessonIds = new Set(mockUnits.flatMap(u => u.lessons.map(l => l.id)));
  const allUnitIds = new Set(mockUnits.map(u => u.id));
  const allCumulativeIds = new Set(mockCumulativeExams.map(e => e.id));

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

function getPracticalProgress(progress: StudentProgress): number {
  const allTopicIds = new Set(
    mockProgrammingLanguages.flatMap(l => l.topics.map(t => t.id))
  );
  const totalTopics = allTopicIds.size;
  const totalItems = totalTopics * 2;
  if (totalItems === 0) return 0;

  const validCompletedTopics = progress.completedTopics.filter(id => allTopicIds.has(id));
  const validCompletedCumulative = progress.completedTopicCumulative.filter(id => allTopicIds.has(id));

  const completed = validCompletedTopics.length + validCompletedCumulative.length;
  return Math.min(100, Math.round((completed / totalItems) * 100));
}

function recordExamResult(prev: StudentProgress, result: ExamResult): StudentProgress {
  const cleanQuizId = result.quizId.replace(/^cum-/, '');
  const nextResults = {
    ...prev.examResults,
    [result.quizId]: result
  };

  const completedUnitExams = [...prev.completedUnitExams];
  const completedCumulativeExams = [...prev.completedCumulativeExams];
  const completedLessons = [...prev.completedLessons];
  const completedTopics = [...prev.completedTopics];
  const completedTopicCumulative = [...prev.completedTopicCumulative];

  if (result.passed) {
    if (result.type === 'unit_exam' && !completedUnitExams.includes(result.quizId)) {
      completedUnitExams.push(result.quizId);
    } else if (result.type === 'cumulative_exam' && !completedCumulativeExams.includes(result.quizId)) {
      completedCumulativeExams.push(result.quizId);
    } else if (result.type === 'lesson' && !completedLessons.includes(result.quizId)) {
      completedLessons.push(result.quizId);
    } else if (result.type === 'topic' && !completedTopics.includes(result.quizId)) {
      completedTopics.push(result.quizId);
    } else if (result.type === 'topic_cumulative' && !completedTopicCumulative.includes(cleanQuizId)) {
      completedTopicCumulative.push(cleanQuizId);
    }
  }

  return {
    ...prev,
    examResults: nextResults,
    completedUnitExams,
    completedCumulativeExams,
    completedLessons,
    completedTopics,
    completedTopicCumulative
  };
}

describe('Locking & Progress Logic Tests (T2-07)', () => {
  const createEmptyProgress = (): StudentProgress => ({
    selectedGradeId: 'grade-2',
    completedLessons: [],
    completedUnitExams: [],
    completedCumulativeExams: [],
    completedTopics: [],
    completedTopicCumulative: [],
    examResults: {},
    lastActiveItem: undefined
  });

  it('1. First lesson of first unit is always unlocked for fresh student', () => {
    const progress = createEmptyProgress();
    expect(isLessonLocked(progress, 'u1-l1', 'unit-1')).toBe(false);
  });

  it('2. Second lesson is locked until first lesson is completed', () => {
    const progress = createEmptyProgress();
    expect(isLessonLocked(progress, 'u1-l2', 'unit-1')).toBe(true);
  });

  it('3. Completing first lesson unlocks second lesson', () => {
    const progress = createEmptyProgress();
    progress.completedLessons.push('u1-l1');
    expect(isLessonLocked(progress, 'u1-l2', 'unit-1')).toBe(false);
  });

  it('4. Failing a quiz does not mark lesson completed or unlock next lesson', () => {
    let progress = createEmptyProgress();
    const failedResult: ExamResult = {
      quizId: 'u1-l1',
      title: 'اختبار الدرس الأول',
      type: 'lesson',
      score: 1,
      totalQuestions: 5,
      percentage: 20,
      passed: false,
      date: new Date().toISOString(),
      answers: { 'q1': 0 }
    };
    progress = recordExamResult(progress, failedResult);
    expect(progress.completedLessons.includes('u1-l1')).toBe(false);
    expect(isLessonLocked(progress, 'u1-l2', 'unit-1')).toBe(true);
  });

  it('5. Unit 1 exam is locked when not all unit lessons are completed', () => {
    const progress = createEmptyProgress();
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3'); // missing u1-l4
    expect(isUnitExamLocked(progress, 'unit-1')).toBe(true);
  });

  it('6. Unit 1 exam unlocks when all unit lessons are completed', () => {
    const progress = createEmptyProgress();
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3', 'u1-l4');
    expect(isUnitExamLocked(progress, 'unit-1')).toBe(false);
  });

  it('7. Lesson 1 of Unit 2 is locked until Unit 1 exam is completed', () => {
    const progress = createEmptyProgress();
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3', 'u1-l4');
    // Unit exam not completed yet
    expect(isLessonLocked(progress, 'u2-l1', 'unit-2')).toBe(true);

    progress.completedUnitExams.push('unit-1');
    expect(isLessonLocked(progress, 'u2-l1', 'unit-2')).toBe(false);
  });

  it('8. Cumulative exam is locked until all its required units are completed', () => {
    const progress = createEmptyProgress();
    // cum-exam-1-2 requires unit-1 and unit-2
    progress.completedUnitExams.push('unit-1');
    expect(isCumulativeExamLocked(progress, 'cum-exam-1-2')).toBe(true);
  });

  it('9. Cumulative exam unlocks once all required unit exams are completed', () => {
    const progress = createEmptyProgress();
    progress.completedUnitExams.push('unit-1', 'unit-2');
    expect(isCumulativeExamLocked(progress, 'cum-exam-1-2')).toBe(false);
  });

  it('10. First topic in Python is always unlocked', () => {
    const progress = createEmptyProgress();
    expect(isTopicLocked(progress, 'py-top-1', 'python')).toBe(false);
  });

  it('11. Second topic in Python is locked until first topic is completed', () => {
    const progress = createEmptyProgress();
    expect(isTopicLocked(progress, 'py-top-2', 'python')).toBe(true);
    progress.completedTopics.push('py-top-1');
    expect(isTopicLocked(progress, 'py-top-2', 'python')).toBe(false);
  });

  it('12. Topic cumulative questions are locked until topic itself is completed', () => {
    const progress = createEmptyProgress();
    expect(isTopicCumulativeLocked(progress, 'py-top-1')).toBe(true);
    progress.completedTopics.push('py-top-1');
    expect(isTopicCumulativeLocked(progress, 'py-top-1')).toBe(false);
  });

  it('13. Theoretical progress calculates accurately and starts at 0%', () => {
    const progress = createEmptyProgress();
    expect(getTheoreticalProgress(progress)).toBe(0);

    // Complete 1 lesson
    progress.completedLessons.push('u1-l1');
    const pct = getTheoreticalProgress(progress);
    expect(pct).toBeGreaterThan(0);
    expect(pct).toBeLessThan(10);
  });

  it('14. Practical progress calculates accurately across all languages without exceeding 100% (D-08)', () => {
    const progress = createEmptyProgress();
    expect(getPracticalProgress(progress)).toBe(0);

    // Complete all Python topics (5) and all JS topics (3) + their cumulatives
    const allTopicIds = mockProgrammingLanguages.flatMap(l => l.topics.map(t => t.id));
    progress.completedTopics.push(...allTopicIds);
    progress.completedTopicCumulative.push(...allTopicIds);

    const practicalPct = getPracticalProgress(progress);
    expect(practicalPct).toBe(100);
  });

  it('15. Single topic completed gives proportional progress, not inflated Python-only (D-08)', () => {
    const progress = createEmptyProgress();
    progress.completedTopics.push('py-top-1');
    const totalTopics = mockProgrammingLanguages.reduce((acc, l) => acc + l.topics.length, 0);
    const expected = Math.round((1 / (totalTopics * 2)) * 100);
    expect(getPracticalProgress(progress)).toBe(expected);
  });

  it('16. Topic quiz and Topic cumulative results do not overwrite each other in examResults (D-07)', () => {
    let progress = createEmptyProgress();
    const topicQuizRes: ExamResult = {
      quizId: 'py-top-1',
      title: 'اختبار موضوع بايثون 1',
      type: 'topic',
      score: 5,
      totalQuestions: 5,
      percentage: 100,
      passed: true,
      date: '2026-11-18T10:00:00.000Z',
      answers: { 'q1': 0 }
    };
    const cumQuizRes: ExamResult = {
      quizId: 'cum-py-top-1',
      title: 'أسئلة تراكمية بايثون 1',
      type: 'topic_cumulative',
      score: 4,
      totalQuestions: 5,
      percentage: 80,
      passed: true,
      date: '2026-11-18T11:00:00.000Z',
      answers: { 'cq1': 1 }
    };

    progress = recordExamResult(progress, topicQuizRes);
    progress = recordExamResult(progress, cumQuizRes);

    expect(progress.examResults['py-top-1']).toBeDefined();
    expect(progress.examResults['cum-py-top-1']).toBeDefined();
    expect(progress.examResults['py-top-1'].percentage).toBe(100);
    expect(progress.examResults['cum-py-top-1'].percentage).toBe(80);
    expect(progress.completedTopics).toContain('py-top-1');
    expect(progress.completedTopicCumulative).toContain('py-top-1'); // normalized clean ID
  });

  it('17. Cumulative topic completion normalizes cum- prefix properly', () => {
    let progress = createEmptyProgress();
    const cumQuizRes: ExamResult = {
      quizId: 'cum-py-top-2',
      title: 'أسئلة تراكمية بايثون 2',
      type: 'topic_cumulative',
      score: 5,
      totalQuestions: 5,
      percentage: 100,
      passed: true,
      date: '2026-11-18T12:00:00.000Z',
      answers: { 'cq2': 0 }
    };
    progress = recordExamResult(progress, cumQuizRes);
    expect(progress.completedTopicCumulative).toContain('py-top-2');
    expect(progress.completedTopicCumulative).not.toContain('cum-py-top-2');
  });
});
