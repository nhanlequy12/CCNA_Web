export interface FlashcardProgress {
  cardId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  dueDate: string; // ISO YYYY-MM-DD
  lastReviewed?: string;
}

export interface QuizAttempt {
  questionId: string;
  objectiveCode: string;
  correctCount: number;
  wrongCount: number;
  lastCorrect: boolean;
  lastAttemptAt: string;
}

export interface SubnetStats {
  totalAnswered: number;
  totalCorrect: number;
  currentStreak: number;
  bestStreak: number;
}

export interface ExamHistoryEntry {
  id: string;
  date: string;
  mode: 'mini' | 'full';
  scorePercent: number;
  totalQuestions: number;
  correctQuestions: number;
  byDomain: Record<string, { correct: number; total: number }>;
}

export interface StudyProgressState {
  version: number;
  completedLessons: string[]; // lesson slugs
  completedLabs: string[]; // lesson slugs
  practicalLabSteps: Record<string, string[]>; // optional real-world lab step IDs
  quizAttempts: Record<string, QuizAttempt>;
  cliDrillsDone: string[];
  troubleshootDone: string[];
  flashcards: Record<string, FlashcardProgress>;
  notes: Record<string, string>; // keyed by lesson slug
  subnetStats: SubnetStats;
  examHistory: ExamHistoryEntry[];
  updatedAt: string;
}

const STORAGE_KEY = 'ccna_v2_study_progress_v1';

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function toStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];
}

function toFiniteNumber(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

export function todayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createEmptyProgress(): StudyProgressState {
  return {
    version: 1,
    completedLessons: [],
    completedLabs: [],
    practicalLabSteps: {},
    quizAttempts: {},
    cliDrillsDone: [],
    troubleshootDone: [],
    flashcards: {},
    notes: {},
    subnetStats: {
      totalAnswered: 0,
      totalCorrect: 0,
      currentStreak: 0,
      bestStreak: 0,
    },
    examHistory: [],
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeProgress(raw: unknown): StudyProgressState {
  const empty = createEmptyProgress();
  if (!isPlainRecord(raw)) return empty;

  const practicalLabSteps: Record<string, string[]> = {};
  if (isPlainRecord(raw.practicalLabSteps)) {
    for (const [k, v] of Object.entries(raw.practicalLabSteps)) {
      practicalLabSteps[k] = toStringArray(v);
    }
  }

  const notes: Record<string, string> = {};
  if (isPlainRecord(raw.notes)) {
    for (const [k, v] of Object.entries(raw.notes)) {
      if (typeof v === 'string') notes[k] = v;
    }
  }

  const quizAttempts: Record<string, QuizAttempt> = {};
  if (isPlainRecord(raw.quizAttempts)) {
    for (const [k, v] of Object.entries(raw.quizAttempts)) {
      if (isPlainRecord(v) && typeof v.questionId === 'string') {
        quizAttempts[k] = {
          questionId: v.questionId,
          objectiveCode: typeof v.objectiveCode === 'string' ? v.objectiveCode : '',
          correctCount: toFiniteNumber(v.correctCount),
          wrongCount: toFiniteNumber(v.wrongCount),
          lastCorrect: Boolean(v.lastCorrect),
          lastAttemptAt: typeof v.lastAttemptAt === 'string' ? v.lastAttemptAt : empty.updatedAt,
        };
      }
    }
  }

  const flashcards: Record<string, FlashcardProgress> = {};
  if (isPlainRecord(raw.flashcards)) {
    for (const [k, v] of Object.entries(raw.flashcards)) {
      if (isPlainRecord(v) && typeof v.cardId === 'string' && typeof v.dueDate === 'string') {
        flashcards[k] = {
          cardId: v.cardId,
          intervalDays: Math.max(0, toFiniteNumber(v.intervalDays)),
          easeFactor: Math.max(1.3, toFiniteNumber(v.easeFactor, 2.5)),
          repetitions: Math.max(0, toFiniteNumber(v.repetitions)),
          dueDate: v.dueDate,
          lastReviewed: typeof v.lastReviewed === 'string' ? v.lastReviewed : undefined,
        };
      }
    }
  }

  const rawSub = isPlainRecord(raw.subnetStats) ? raw.subnetStats : {};
  const subnetStats: SubnetStats = {
    totalAnswered: Math.max(0, toFiniteNumber(rawSub.totalAnswered)),
    totalCorrect: Math.max(0, toFiniteNumber(rawSub.totalCorrect)),
    currentStreak: Math.max(0, toFiniteNumber(rawSub.currentStreak)),
    bestStreak: Math.max(0, toFiniteNumber(rawSub.bestStreak)),
  };

  const examHistory: ExamHistoryEntry[] = Array.isArray(raw.examHistory)
    ? raw.examHistory
        .filter((e): e is Record<string, unknown> => isPlainRecord(e) && typeof e.id === 'string')
        .map((e) => ({
          id: e.id as string,
          date: typeof e.date === 'string' ? e.date : todayIso(),
          mode: e.mode === 'full' ? 'full' : 'mini',
          scorePercent: toFiniteNumber(e.scorePercent),
          totalQuestions: toFiniteNumber(e.totalQuestions),
          correctQuestions: toFiniteNumber(e.correctQuestions),
          byDomain: isPlainRecord(e.byDomain)
            ? (e.byDomain as Record<string, { correct: number; total: number }>)
            : {},
        }))
    : [];

  return {
    version: toFiniteNumber(raw.version, 1),
    completedLessons: toStringArray(raw.completedLessons),
    completedLabs: toStringArray(raw.completedLabs),
    practicalLabSteps,
    quizAttempts,
    cliDrillsDone: toStringArray(raw.cliDrillsDone),
    troubleshootDone: toStringArray(raw.troubleshootDone),
    flashcards,
    notes,
    subnetStats,
    examHistory,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : empty.updatedAt,
  };
}

export function loadProgress(): StudyProgressState {
  if (typeof window === 'undefined') return createEmptyProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(state: StudyProgressState): void {
  if (typeof window === 'undefined') return;
  const next: StudyProgressState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore QuotaExceededError / SecurityError in strict private browsing
  }
  window.dispatchEvent(new CustomEvent('ccna-progress-updated', { detail: next }));
}

export function toggleLessonComplete(slug: string): StudyProgressState {
  const state = loadProgress();
  const exists = state.completedLessons.includes(slug);
  const completedLessons = exists
    ? state.completedLessons.filter((s) => s !== slug)
    : [...state.completedLessons, slug];
  const next = { ...state, completedLessons };
  saveProgress(next);
  return next;
}

export function toggleLabComplete(slug: string): StudyProgressState {
  const state = loadProgress();
  const exists = state.completedLabs.includes(slug);
  const completedLabs = exists
    ? state.completedLabs.filter((s) => s !== slug)
    : [...state.completedLabs, slug];
  const next = { ...state, completedLabs };
  saveProgress(next);
  return next;
}

export function togglePracticalLabStep(labId: string, stepId: string): StudyProgressState {
  const state = loadProgress();
  const prevSteps = state.practicalLabSteps?.[labId] ?? [];
  const exists = prevSteps.includes(stepId);
  const nextSteps = exists ? prevSteps.filter((s) => s !== stepId) : [...prevSteps, stepId];
  const next: StudyProgressState = {
    ...state,
    practicalLabSteps: {
      ...(state.practicalLabSteps ?? {}),
      [labId]: nextSteps,
    },
  };
  saveProgress(next);
  return next;
}

export function saveLessonNote(slug: string, note: string): StudyProgressState {
  const state = loadProgress();
  const next = { ...state, notes: { ...state.notes, [slug]: note } };
  saveProgress(next);
  return next;
}

export function recordQuizResult(
  questionId: string,
  objectiveCode: string,
  isCorrect: boolean
): StudyProgressState {
  const state = loadProgress();
  const prev = state.quizAttempts[questionId];
  const updated: QuizAttempt = {
    questionId,
    objectiveCode,
    correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    wrongCount: (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
    lastCorrect: isCorrect,
    lastAttemptAt: new Date().toISOString(),
  };
  const next = {
    ...state,
    quizAttempts: { ...state.quizAttempts, [questionId]: updated },
  };
  saveProgress(next);
  return next;
}

export function markCliDrillDone(drillId: string): StudyProgressState {
  const state = loadProgress();
  if (state.cliDrillsDone.includes(drillId)) return state;
  const next = { ...state, cliDrillsDone: [...state.cliDrillsDone, drillId] };
  saveProgress(next);
  return next;
}

export function markTroubleshootDone(caseId: string): StudyProgressState {
  const state = loadProgress();
  if (state.troubleshootDone.includes(caseId)) return state;
  const next = { ...state, troubleshootDone: [...state.troubleshootDone, caseId] };
  saveProgress(next);
  return next;
}

export function recordSubnetAnswer(isCorrect: boolean): StudyProgressState {
  const state = loadProgress();
  const currentStreak = isCorrect ? state.subnetStats.currentStreak + 1 : 0;
  const next: StudyProgressState = {
    ...state,
    subnetStats: {
      totalAnswered: state.subnetStats.totalAnswered + 1,
      totalCorrect: state.subnetStats.totalCorrect + (isCorrect ? 1 : 0),
      currentStreak,
      bestStreak: Math.max(state.subnetStats.bestStreak, currentStreak),
    },
  };
  saveProgress(next);
  return next;
}

/**
 * SM-2 Spaced Repetition rating:
 * quality: 1 (Again), 3 (Hard), 4 (Good), 5 (Easy)
 */
export function reviewFlashcard(cardId: string, quality: 1 | 3 | 4 | 5): StudyProgressState {
  const state = loadProgress();
  const prev = state.flashcards[cardId] ?? {
    cardId,
    intervalDays: 0,
    easeFactor: 2.5,
    repetitions: 0,
    dueDate: todayIso(),
  };

  let repetitions = prev.repetitions;
  let intervalDays = prev.intervalDays;
  let easeFactor = prev.easeFactor;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = quality === 5 ? 4 : 1;
    } else if (repetitions === 1) {
      intervalDays = quality === 3 ? 3 : quality === 5 ? 8 : 6;
    } else {
      const multiplier = quality === 3 ? 1.2 : quality === 5 ? easeFactor * 1.3 : easeFactor;
      intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
    }
    repetitions += 1;
  }

  easeFactor = Math.max(
    1.3,
    Number((easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
  );

  const updated: FlashcardProgress = {
    cardId,
    intervalDays,
    easeFactor,
    repetitions,
    dueDate: quality === 1 ? todayIso() : addDaysIso(intervalDays),
    lastReviewed: new Date().toISOString(),
  };

  const next = {
    ...state,
    flashcards: { ...state.flashcards, [cardId]: updated },
  };
  saveProgress(next);
  return next;
}

export function exportProgressJson(): string {
  return JSON.stringify(loadProgress(), null, 2);
}

export function importProgressJson(jsonText: string): { ok: boolean; error?: string } {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (!isPlainRecord(parsed)) {
      return { ok: false, error: 'File JSON không đúng định dạng đối tượng.' };
    }

    const arrayKeys = ['completedLessons', 'completedLabs', 'cliDrillsDone', 'troubleshootDone', 'examHistory'];
    const objectKeys = ['flashcards', 'quizAttempts', 'notes', 'practicalLabSteps', 'subnetStats'];

    const hasKnownKey = [...arrayKeys, ...objectKeys].some((k) => k in parsed);
    if (!hasKnownKey) {
      return { ok: false, error: 'File không có dữ liệu tiến độ học CCNA hợp lệ.' };
    }

    for (const k of arrayKeys) {
      if (k in parsed && !Array.isArray(parsed[k])) {
        return { ok: false, error: `Trường "${k}" trong file backup không đúng định dạng danh sách.` };
      }
    }
    for (const k of objectKeys) {
      if (k in parsed && !isPlainRecord(parsed[k])) {
        return { ok: false, error: `Trường "${k}" trong file backup không đúng định dạng đối tượng.` };
      }
    }

    saveProgress(sanitizeProgress(parsed));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể phân tích cú pháp JSON. Hãy kiểm tra lại file backup.' };
  }
}

export function resetProgress(): StudyProgressState {
  const empty = createEmptyProgress();
  saveProgress(empty);
  return empty;
}
