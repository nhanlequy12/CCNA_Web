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

import {
  STAGE0_QUIZZES,
  STAGE0_TROUBLESHOOT,
  STAGE0_CLI_DRILLS,
  STAGE0_FLASHCARDS,
} from './stage0-practice';
import {
  DOMAIN1_QUIZZES,
  DOMAIN1_TROUBLESHOOT,
  DOMAIN1_CLI_DRILLS,
  DOMAIN1_FLASHCARDS,
} from './domain1-practice';
import {
  DOMAIN2_QUIZZES,
  DOMAIN2_TROUBLESHOOT,
  DOMAIN2_CLI_DRILLS,
  DOMAIN2_FLASHCARDS,
} from './domain2-practice';
import {
  DOMAIN3_QUIZZES,
  DOMAIN3_TROUBLESHOOT,
  DOMAIN3_CLI_DRILLS,
  DOMAIN3_FLASHCARDS,
} from './domain3-practice';
import {
  DOMAIN4_QUIZZES,
  DOMAIN4_TROUBLESHOOT,
  DOMAIN4_CLI_DRILLS,
  DOMAIN4_FLASHCARDS,
} from './domain4-practice';
import {
  DOMAIN5_QUIZZES,
  DOMAIN5_TROUBLESHOOT,
  DOMAIN5_CLI_DRILLS,
  DOMAIN5_FLASHCARDS,
} from './domain5-practice';
import { V2_BANK_D1_QUIZZES, V2_BANK_D2_QUIZZES } from './v2-bank-d1-d2';
import {
  V2_BANK_D3_QUIZZES,
  V2_BANK_D4_QUIZZES,
  V2_BANK_D5_QUIZZES,
} from './v2-bank-d3-d5';
import {
  TROUBLESHOOT_ENRICHMENT,
  EXTRA_TROUBLESHOOT_CASES,
  EXTRA_CLI_DRILLS,
  EXTRA_FLASHCARDS,
} from './v2-extra-practice';

export const ALL_QUIZZES: QuizQuestion[] = [
  ...STAGE0_QUIZZES,
  ...DOMAIN1_QUIZZES,
  ...V2_BANK_D1_QUIZZES,
  ...DOMAIN2_QUIZZES,
  ...V2_BANK_D2_QUIZZES,
  ...DOMAIN3_QUIZZES,
  ...V2_BANK_D3_QUIZZES,
  ...DOMAIN4_QUIZZES,
  ...V2_BANK_D4_QUIZZES,
  ...DOMAIN5_QUIZZES,
  ...V2_BANK_D5_QUIZZES,
];

const BASE_TROUBLESHOOT: TroubleshootCase[] = [
  ...STAGE0_TROUBLESHOOT,
  ...DOMAIN1_TROUBLESHOOT,
  ...DOMAIN2_TROUBLESHOOT,
  ...DOMAIN3_TROUBLESHOOT,
  ...DOMAIN4_TROUBLESHOOT,
  ...DOMAIN5_TROUBLESHOOT,
].map((tc) => {
  const extra = TROUBLESHOOT_ENRICHMENT[tc.id];
  return extra ? { ...tc, ...extra } : tc;
});

export const ALL_TROUBLESHOOT: TroubleshootCase[] = [
  ...BASE_TROUBLESHOOT,
  ...EXTRA_TROUBLESHOOT_CASES,
];

export const ALL_CLI_DRILLS: CliDrill[] = [
  ...STAGE0_CLI_DRILLS,
  ...DOMAIN1_CLI_DRILLS,
  ...DOMAIN2_CLI_DRILLS,
  ...DOMAIN3_CLI_DRILLS,
  ...DOMAIN4_CLI_DRILLS,
  ...DOMAIN5_CLI_DRILLS,
  ...EXTRA_CLI_DRILLS,
];

export const ALL_FLASHCARDS: FlashcardItem[] = [
  ...STAGE0_FLASHCARDS,
  ...DOMAIN1_FLASHCARDS,
  ...DOMAIN2_FLASHCARDS,
  ...DOMAIN3_FLASHCARDS,
  ...DOMAIN4_FLASHCARDS,
  ...DOMAIN5_FLASHCARDS,
  ...EXTRA_FLASHCARDS,
];

export function getPracticeForLesson(slug: string) {
  return {
    quizzes: ALL_QUIZZES.filter((q) => q.lessonSlug === slug),
    troubleshoot: ALL_TROUBLESHOOT.filter((t) => t.lessonSlug === slug),
    cliDrills: ALL_CLI_DRILLS.filter((d) => d.lessonSlug === slug),
    flashcards: ALL_FLASHCARDS.filter((f) => f.lessonSlug === slug),
  };
}

export function getExerciseCountsByObjective(code: string) {
  return {
    quizzes: ALL_QUIZZES.filter((q) => q.objectiveCode === code).length,
    troubleshoot: ALL_TROUBLESHOOT.filter((t) => t.objectiveCode === code).length,
    cliDrills: ALL_CLI_DRILLS.filter((d) => d.objectiveCode === code).length,
    flashcards: ALL_FLASHCARDS.filter((f) => f.objectiveCode === code).length,
  };
}
