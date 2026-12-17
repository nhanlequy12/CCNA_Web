import type { DomainId } from './blueprint';

export interface QuizOption {
  id: 'A' | 'B' | 'C' | 'D';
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
  correctId: 'A' | 'B' | 'C' | 'D';
  sourceNote?: string;
}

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

export const ALL_QUIZZES: QuizQuestion[] = [
  ...STAGE0_QUIZZES,
  ...DOMAIN1_QUIZZES,
  ...DOMAIN2_QUIZZES,
  ...DOMAIN3_QUIZZES,
  ...DOMAIN4_QUIZZES,
  ...DOMAIN5_QUIZZES,
];

export const ALL_TROUBLESHOOT: TroubleshootCase[] = [
  ...STAGE0_TROUBLESHOOT,
  ...DOMAIN1_TROUBLESHOOT,
  ...DOMAIN2_TROUBLESHOOT,
  ...DOMAIN3_TROUBLESHOOT,
  ...DOMAIN4_TROUBLESHOOT,
  ...DOMAIN5_TROUBLESHOOT,
];

export const ALL_CLI_DRILLS: CliDrill[] = [
  ...STAGE0_CLI_DRILLS,
  ...DOMAIN1_CLI_DRILLS,
  ...DOMAIN2_CLI_DRILLS,
  ...DOMAIN3_CLI_DRILLS,
  ...DOMAIN4_CLI_DRILLS,
  ...DOMAIN5_CLI_DRILLS,
];

export const ALL_FLASHCARDS: FlashcardItem[] = [
  ...STAGE0_FLASHCARDS,
  ...DOMAIN1_FLASHCARDS,
  ...DOMAIN2_FLASHCARDS,
  ...DOMAIN3_FLASHCARDS,
  ...DOMAIN4_FLASHCARDS,
  ...DOMAIN5_FLASHCARDS,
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
