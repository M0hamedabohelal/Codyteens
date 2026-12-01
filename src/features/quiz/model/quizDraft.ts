export interface QuizDraft {
  answers: Record<string, number>;
  flaggedIds: Record<string, boolean>;
  currentIndex: number;
  optionOrderToken?: string;
}

const EMPTY_DRAFT: QuizDraft = { answers: {}, flaggedIds: {}, currentIndex: 0 };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

export function readQuizDraft(key: string): QuizDraft {
  try {
    const saved = sessionStorage.getItem(key);
    if (!saved) return EMPTY_DRAFT;
    const parsed: unknown = JSON.parse(saved);
    if (!isRecord(parsed)) return EMPTY_DRAFT;
    return {
      answers: isRecord(parsed.answers) ? (parsed.answers as Record<string, number>) : {},
      flaggedIds: isRecord(parsed.flaggedIds) ? (parsed.flaggedIds as Record<string, boolean>) : {},
      currentIndex:
        typeof parsed.currentIndex === 'number' && Number.isInteger(parsed.currentIndex)
          ? parsed.currentIndex
          : 0,
      optionOrderToken:
        typeof parsed.optionOrderToken === 'string' ? parsed.optionOrderToken : undefined,
    };
  } catch {
    return EMPTY_DRAFT;
  }
}
