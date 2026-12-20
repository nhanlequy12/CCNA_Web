import type { DomainId } from './blueprint';

export type QuizOptionId = 'A' | 'B' | 'C' | 'D' | 'E';

export interface QuizOption {
  id: QuizOptionId;
  text: string;
  explanation: string; // Explains why right OR why wrong
}

export interface QuizQuestion {
  id: string;
  objectiveCode: string;
  domainId: DomainId;
  lessonSlug: string;
  question: string;
  codeSnippet?: string;
  options: QuizOption[];
  correctId: QuizOptionId;
  /** When present (length >= 2), question is Multi-Select (Choose TWO/THREE). */
  correctIds?: QuizOptionId[];
  /** Transparent tag for topics newly added or substantially expanded in CCNA 200-301 v2.0. */
  isNewV2?: boolean;
  sourceNote?: string;
}

export function isMultiSelectQuiz(q: QuizQuestion): boolean {
  return Array.isArray(q.correctIds) && q.correctIds.length >= 2;
}

export function getExpectedQuizIds(q: QuizQuestion): QuizOptionId[] {
  return isMultiSelectQuiz(q) ? [...q.correctIds!].sort() : [q.correctId];
}

export function isQuizAnswerCorrect(
  q: QuizQuestion,
  selected: QuizOptionId | QuizOptionId[] | undefined
): boolean {
  if (!selected) return false;
  if (isMultiSelectQuiz(q)) {
    const arr = Array.isArray(selected) ? [...new Set(selected)].sort() : [selected];
    const expected = getExpectedQuizIds(q);
    return arr.length === expected.length && arr.every((v, i) => v === expected[i]);
  }
  const single = Array.isArray(selected) ? selected[0] : selected;
  return single === q.correctId;
}

export interface OutputColumnLegend {
  column: string;
  meaning: string;
}

export type TroubleshootTier = 1 | 2 | 3 | 4 | 5 | 6;

export interface TroubleshootCase {
  id: string;
  objectiveCode: string;
  domainId: DomainId;
  lessonSlug: string;
  title: string;
  scenario: string;
  commandUsed: string;
  showOutput: string;
  questionPrompt: string;
  hint: string;
  /** Optional 3-tier progressive hints (falls back to [hint]). */
  hints?: string[];
  /** Optional collapsible legend explaining columns/flags in showOutput. */
  columnLegend?: OutputColumnLegend[];
  /** Progressive troubleshooting tier: 1 L1, 2 Host IP, 3 L2 VLAN/STP, 4 Routing, 5 Services/Sec, 6 Multi-fault/NetOps. */
  tier?: TroubleshootTier;
  /** Deep-link target scenario ID in PacketLabSimulator. */
  relatedScenarioId?: string;
  rootCause: string;
  fixCommands: string;
  verificationCommand: string;
}

export interface CliDrill {
  id: string;
  objectiveCode: string;
  domainId: DomainId;
  lessonSlug: string;
  title: string;
  promptMode: string;
  requirements: string[];
  expectedLines: string[];
  acceptableAliases?: Record<string, string[]>;
  explanation: string;
}

export interface FlashcardItem {
  id: string;
  objectiveCode: string;
  domainId: DomainId;
  lessonSlug: string;
  front: string;
  back: string;
  tag: string;
}

export interface ExerciseCounts {
  quizzes: number;
  troubleshoot: number;
  cliDrills: number;
  flashcards: number;
}

export interface LessonExerciseIds {
  quizIds: string[];
  tsIds: string[];
  cliIds: string[];
}
