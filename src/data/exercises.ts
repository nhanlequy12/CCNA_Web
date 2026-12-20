export {
  isMultiSelectQuiz,
  getExpectedQuizIds,
  isQuizAnswerCorrect,
  type QuizOptionId,
  type QuizOption,
  type QuizQuestion,
  type OutputColumnLegend,
  type TroubleshootTier,
  type TroubleshootCase,
  type CliDrill,
  type FlashcardItem,
  type ExerciseCounts,
  type LessonExerciseIds,
} from './exerciseTypes';

import type {
  CliDrill,
  ExerciseCounts,
  FlashcardItem,
  LessonExerciseIds,
  QuizQuestion,
  TroubleshootCase,
} from './exerciseTypes';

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

export function getExerciseCountsByObjective(code: string): ExerciseCounts {
  return {
    quizzes: ALL_QUIZZES.filter((q) => q.objectiveCode === code).length,
    troubleshoot: ALL_TROUBLESHOOT.filter((t) => t.objectiveCode === code).length,
    cliDrills: ALL_CLI_DRILLS.filter((d) => d.objectiveCode === code).length,
    flashcards: ALL_FLASHCARDS.filter((f) => f.objectiveCode === code).length,
  };
}

export function getAllExerciseCountsByObjective(): Record<string, ExerciseCounts> {
  const map: Record<string, ExerciseCounts> = {};
  const ensure = (code: string) => {
    if (!map[code]) map[code] = { quizzes: 0, troubleshoot: 0, cliDrills: 0, flashcards: 0 };
    return map[code];
  };
  for (const q of ALL_QUIZZES) ensure(q.objectiveCode).quizzes += 1;
  for (const t of ALL_TROUBLESHOOT) ensure(t.objectiveCode).troubleshoot += 1;
  for (const c of ALL_CLI_DRILLS) ensure(c.objectiveCode).cliDrills += 1;
  for (const f of ALL_FLASHCARDS) ensure(f.objectiveCode).flashcards += 1;
  return map;
}

export function getExerciseIdsByLessonSlug(): Record<string, LessonExerciseIds> {
  const map: Record<string, LessonExerciseIds> = {};
  const ensure = (slug: string) => {
    if (!map[slug]) map[slug] = { quizIds: [], tsIds: [], cliIds: [] };
    return map[slug];
  };
  for (const q of ALL_QUIZZES) ensure(q.lessonSlug).quizIds.push(q.id);
  for (const t of ALL_TROUBLESHOOT) ensure(t.lessonSlug).tsIds.push(t.id);
  for (const c of ALL_CLI_DRILLS) ensure(c.lessonSlug).cliIds.push(c.id);
  return map;
}
