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

export type ExamMode = 'mini' | 'medium' | 'full' | 'retry';

export interface ExamHistoryEntry {
  id: string;
  date: string;
  mode: ExamMode;
  scorePercent: number;
  totalQuestions: number;
  correctQuestions: number;
  byDomain: Record<string, { correct: number; total: number }>;
}

export interface RoadmapPrefs {
  examDate?: string;
  weeks: number;
  hoursPerWeek: number;
  level: 'beginner' | 'intermediate' | 'review';
}

export interface PlacementResult {
  date: string;
  scorePercent: number;
  recommendedStartSlug: string;
  recommendedLevel: 'beginner' | 'intermediate' | 'review';
  weakDomains: string[];
  byDomain: Record<string, { correct: number; total: number }>;
}

export type LessonStatus = 'unstarted' | 'in-progress' | 'review' | 'done';

export interface LessonMastery {
  theory: boolean;
  lab: boolean;
  practice: 'none' | 'partial' | 'pass' | 'review';
  practiceCorrect: number;
  practiceTotal: number;
  status: LessonStatus;
}

export interface StudyProgressState {
  version: number;
  completedLessons: string[]; // lesson slugs
  theoryReadLessons: string[]; // lesson slugs explicitly read
  needsReviewLessons: string[]; // lesson slugs flagged for review
  completedLabs: string[]; // lesson slugs
  completedSimScenarios: string[]; // PacketLabSimulator scenario IDs
  practicalLabSteps: Record<string, string[]>; // optional real-world lab step IDs
  quizAttempts: Record<string, QuizAttempt>;
  cliDrillsDone: string[];
  troubleshootDone: string[];
  flashcards: Record<string, FlashcardProgress>;
  notes: Record<string, string>; // keyed by lesson slug
  subnetStats: SubnetStats;
  examHistory: ExamHistoryEntry[];
  roadmapPrefs?: RoadmapPrefs;
  placementResult?: PlacementResult;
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

function toDomainScores(val: unknown): Record<string, { correct: number; total: number }> {
  const out: Record<string, { correct: number; total: number }> = {};
  if (!isPlainRecord(val)) return out;
  for (const [domain, score] of Object.entries(val)) {
    if (!isPlainRecord(score)) continue;
    out[domain] = {
      correct: Math.max(0, toFiniteNumber(score.correct)),
      total: Math.max(0, toFiniteNumber(score.total)),
    };
  }
  return out;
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
    version: 2,
    completedLessons: [],
    theoryReadLessons: [],
    needsReviewLessons: [],
    completedLabs: [],
    completedSimScenarios: [],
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
          mode:
            e.mode === 'full' || e.mode === 'medium' || e.mode === 'retry'
              ? e.mode
              : 'mini',
          scorePercent: toFiniteNumber(e.scorePercent),
          totalQuestions: toFiniteNumber(e.totalQuestions),
          correctQuestions: toFiniteNumber(e.correctQuestions),
          byDomain: toDomainScores(e.byDomain),
        }))
    : [];

  let roadmapPrefs: RoadmapPrefs | undefined;
  if (isPlainRecord(raw.roadmapPrefs)) {
    const lvl = raw.roadmapPrefs.level;
    roadmapPrefs = {
      examDate: typeof raw.roadmapPrefs.examDate === 'string' ? raw.roadmapPrefs.examDate : undefined,
      weeks: Math.max(2, Math.min(30, Math.round(toFiniteNumber(raw.roadmapPrefs.weeks, 14)))),
      hoursPerWeek: Math.max(2, Math.min(40, Math.round(toFiniteNumber(raw.roadmapPrefs.hoursPerWeek, 10)))),
      level: lvl === 'intermediate' || lvl === 'review' ? lvl : 'beginner',
    };
  }

  let placementResult: PlacementResult | undefined;
  if (isPlainRecord(raw.placementResult) && typeof raw.placementResult.recommendedStartSlug === 'string') {
    const recLvl = raw.placementResult.recommendedLevel;
    placementResult = {
      date: typeof raw.placementResult.date === 'string' ? raw.placementResult.date : todayIso(),
      scorePercent: toFiniteNumber(raw.placementResult.scorePercent),
      recommendedStartSlug: raw.placementResult.recommendedStartSlug,
      recommendedLevel: recLvl === 'intermediate' || recLvl === 'review' ? recLvl : 'beginner',
      weakDomains: toStringArray(raw.placementResult.weakDomains),
      byDomain: toDomainScores(raw.placementResult.byDomain),
    };
  }

  return {
    version: toFiniteNumber(raw.version, 2),
    completedLessons: toStringArray(raw.completedLessons),
    theoryReadLessons: toStringArray(raw.theoryReadLessons),
    needsReviewLessons: toStringArray(raw.needsReviewLessons),
    completedLabs: toStringArray(raw.completedLabs),
    completedSimScenarios: toStringArray(raw.completedSimScenarios),
    practicalLabSteps,
    quizAttempts,
    cliDrillsDone: toStringArray(raw.cliDrillsDone),
    troubleshootDone: toStringArray(raw.troubleshootDone),
    flashcards,
    notes,
    subnetStats,
    examHistory,
    roadmapPrefs,
    placementResult,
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

export const SAVE_FAILED_EVENT = 'ccna-progress-save-failed';
export const SAVE_FAILED_MESSAGE =
  'Không lưu được tiến độ: trình duyệt đang chặn hoặc hết dung lượng bộ nhớ (localStorage). Tiến độ mới sẽ mất khi tải lại trang — hãy xuất backup hoặc tắt chế độ duyệt riêng tư.';
let saveFailureReported = false;

export function saveProgress(state: StudyProgressState): void {
  if (typeof window === 'undefined') return;
  const next: StudyProgressState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // QuotaExceededError / SecurityError (strict private browsing): never throw, but don't claim it was saved
    if (!saveFailureReported) {
      saveFailureReported = true;
      window.dispatchEvent(new CustomEvent(SAVE_FAILED_EVENT));
    }
    return;
  }
  window.dispatchEvent(new CustomEvent('ccna-progress-updated', { detail: next }));
}

export function toggleLessonComplete(slug: string): StudyProgressState {
  const state = loadProgress();
  const exists = state.completedLessons.includes(slug);
  const completedLessons = exists
    ? state.completedLessons.filter((s) => s !== slug)
    : [...state.completedLessons, slug];
  const needsReviewLessons = exists
    ? state.needsReviewLessons
    : state.needsReviewLessons.filter((s) => s !== slug);
  const next = { ...state, completedLessons, needsReviewLessons };
  saveProgress(next);
  return next;
}

export function markTheoryRead(slug: string, read = true): StudyProgressState {
  const state = loadProgress();
  const exists = state.theoryReadLessons.includes(slug);
  if (read && exists) return state;
  if (!read && !exists) return state;
  const theoryReadLessons = read
    ? [...state.theoryReadLessons, slug]
    : state.theoryReadLessons.filter((s) => s !== slug);
  const next = { ...state, theoryReadLessons };
  saveProgress(next);
  return next;
}

export function toggleNeedsReview(slug: string, force?: boolean): StudyProgressState {
  const state = loadProgress();
  const exists = state.needsReviewLessons.includes(slug);
  const want = force ?? !exists;
  if (want === exists) return state;
  const needsReviewLessons = want
    ? [...state.needsReviewLessons, slug]
    : state.needsReviewLessons.filter((s) => s !== slug);
  const next = { ...state, needsReviewLessons };
  saveProgress(next);
  return next;
}

export function markSimScenarioDone(scenarioId: string): StudyProgressState {
  const state = loadProgress();
  if (state.completedSimScenarios.includes(scenarioId)) return state;
  const next = {
    ...state,
    completedSimScenarios: [...state.completedSimScenarios, scenarioId],
  };
  saveProgress(next);
  return next;
}

export function saveRoadmapPrefs(prefs: RoadmapPrefs): StudyProgressState {
  const state = loadProgress();
  const next = { ...state, roadmapPrefs: prefs };
  saveProgress(next);
  return next;
}

export function savePlacementResult(result: PlacementResult): StudyProgressState {
  const state = loadProgress();
  const next = { ...state, placementResult: result };
  saveProgress(next);
  return next;
}

/**
 * Returns question IDs where user answered wrongly and has NOT yet corrected them.
 */
export function getPendingWrongQuestionIds(state: StudyProgressState): string[] {
  return Object.values(state.quizAttempts)
    .filter((a) => a.wrongCount > 0 && !a.lastCorrect)
    .sort((a, b) => b.wrongCount - a.wrongCount)
    .map((a) => a.questionId);
}

export function getLessonMastery(
  state: StudyProgressState,
  slug: string,
  objectiveCode: string,
  quizIds: string[] = [],
  tsIds: string[] = [],
  cliIds: string[] = []
): LessonMastery {
  const isCompleted = state.completedLessons.includes(slug);
  const theory = isCompleted || state.theoryReadLessons.includes(slug);
  const lab = state.completedLabs.includes(slug);

  const relevantAttempts =
    quizIds.length > 0
      ? quizIds.map((id) => state.quizAttempts[id]).filter((a): a is QuizAttempt => Boolean(a))
      : Object.values(state.quizAttempts).filter((a) => a.objectiveCode === objectiveCode);

  const totalQuiz = quizIds.length > 0 ? quizIds.length : relevantAttempts.length;
  const lastCorrectCount = relevantAttempts.filter((a) => a.lastCorrect).length;
  const hasPendingWrong = relevantAttempts.some((a) => a.wrongCount > 0 && !a.lastCorrect);
  const tsDoneCount = tsIds.filter((id) => state.troubleshootDone.includes(id)).length;
  const cliDoneCount = cliIds.filter((id) => state.cliDrillsDone.includes(id)).length;

  let practice: LessonMastery['practice'] = 'none';
  if (relevantAttempts.length > 0) {
    const rate = lastCorrectCount / relevantAttempts.length;
    if (hasPendingWrong || rate < 0.7) {
      practice = 'review';
    } else if (totalQuiz > 0 && relevantAttempts.length >= totalQuiz) {
      practice = 'pass';
    } else {
      practice = 'partial';
    }
  } else if (tsDoneCount > 0 || cliDoneCount > 0) {
    practice = 'partial';
  }

  const flaggedReview = state.needsReviewLessons.includes(slug);
  const hasNote = Boolean(state.notes[slug]?.trim());
  const hasAnySignal =
    theory || lab || relevantAttempts.length > 0 || tsDoneCount > 0 || cliDoneCount > 0 || hasNote;

  let status: LessonStatus = 'unstarted';
  if (flaggedReview || practice === 'review') {
    status = 'review';
  } else if (isCompleted) {
    status = 'done';
  } else if (hasAnySignal) {
    status = 'in-progress';
  }

  return {
    theory,
    lab,
    practice,
    practiceCorrect: lastCorrectCount,
    practiceTotal: totalQuiz,
    status,
  };
}

export function getDomainAccuracy(
  state: StudyProgressState,
  objectiveCodes: string[]
): { correct: number; attempted: number; percent: number | null } {
  const codeSet = new Set(objectiveCodes);
  const attempts = Object.values(state.quizAttempts).filter((a) => codeSet.has(a.objectiveCode));
  if (attempts.length === 0) return { correct: 0, attempted: 0, percent: null };
  const correct = attempts.filter((a) => a.lastCorrect).length;
  return {
    correct,
    attempted: attempts.length,
    percent: Math.round((correct / attempts.length) * 100),
  };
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

/** Pure SM-2 step shared by reviewFlashcard and the rating-button previews. */
export function nextSm2Schedule(
  prev: Pick<FlashcardProgress, 'repetitions' | 'intervalDays' | 'easeFactor'> | undefined,
  quality: 1 | 3 | 4 | 5
): { repetitions: number; intervalDays: number; easeFactor: number } {
  let repetitions = prev?.repetitions ?? 0;
  let intervalDays = prev?.intervalDays ?? 0;
  const prevEase = prev?.easeFactor ?? 2.5;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) {
      intervalDays = quality === 5 ? 4 : 1;
    } else if (repetitions === 1) {
      intervalDays = quality === 3 ? 3 : quality === 5 ? 8 : 6;
    } else {
      const multiplier = quality === 3 ? 1.2 : quality === 5 ? prevEase * 1.3 : prevEase;
      intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
    }
    repetitions += 1;
  }

  const easeFactor = Math.max(
    1.3,
    Number((prevEase + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
  );
  return { repetitions, intervalDays, easeFactor };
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

  const { repetitions, intervalDays, easeFactor } = nextSm2Schedule(prev, quality);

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

    const arrayKeys = [
      'completedLessons',
      'theoryReadLessons',
      'needsReviewLessons',
      'completedLabs',
      'completedSimScenarios',
      'cliDrillsDone',
      'troubleshootDone',
      'examHistory',
    ];
    const objectKeys = ['flashcards', 'quizAttempts', 'notes', 'practicalLabSteps', 'subnetStats', 'roadmapPrefs', 'placementResult'];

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

export function downloadProgressBackup(): void {
  const blob = new Blob([exportProgressJson()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ccna-v2-backup-${todayIso()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Asks for confirmation, then imports the backup file. Resolves null if the user cancels. */
export async function importProgressFile(file: File): Promise<{ ok: boolean; error?: string } | null> {
  if (
    !window.confirm(
      'Khôi phục từ file backup sẽ thay thế toàn bộ tiến độ hiện có trên trình duyệt này. Hãy xuất backup trước nếu cần. Tiếp tục?'
    )
  ) {
    return null;
  }
  try {
    return importProgressJson(await file.text());
  } catch {
    return { ok: false, error: 'Không đọc được file backup.' };
  }
}

export function resetProgress(): StudyProgressState {
  const empty = createEmptyProgress();
  saveProgress(empty);
  return empty;
}
