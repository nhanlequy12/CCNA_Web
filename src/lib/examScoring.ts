import { isQuizAnswerCorrect, type QuizOptionId, type QuizQuestion } from '../data/exerciseTypes.ts';
import type { QuizAttempt } from './storage.ts';

export interface ExamScore {
  correct: number;
  scorePercent: number;
  byDomain: Record<string, { correct: number; total: number }>;
  quizAttempts: Record<string, QuizAttempt>;
}

/** Score a finished exam and fold answered questions into the quiz-attempt history. */
export function scoreExam(
  questions: QuizQuestion[],
  answers: Record<string, QuizOptionId[]>,
  prevAttempts: Record<string, QuizAttempt>,
  nowIso: string
): ExamScore {
  const byDomain: Record<string, { correct: number; total: number }> = {};
  const quizAttempts = { ...prevAttempts };
  let correct = 0;

  questions.forEach((q) => {
    if (!byDomain[q.domainId]) byDomain[q.domainId] = { correct: 0, total: 0 };
    byDomain[q.domainId].total += 1;
    const selected = answers[q.id];
    const isRight = isQuizAnswerCorrect(q, selected);
    if (isRight) {
      correct += 1;
      byDomain[q.domainId].correct += 1;
    }
    if (selected && selected.length > 0) {
      const prev = quizAttempts[q.id];
      quizAttempts[q.id] = {
        questionId: q.id,
        objectiveCode: q.objectiveCode,
        correctCount: (prev?.correctCount ?? 0) + (isRight ? 1 : 0),
        wrongCount: (prev?.wrongCount ?? 0) + (isRight ? 0 : 1),
        lastCorrect: isRight,
        lastAttemptAt: nowIso,
      };
    }
  });

  const scorePercent = questions.length === 0 ? 0 : Math.round((correct / questions.length) * 100);
  return { correct, scorePercent, byDomain, quizAttempts };
}

/** Wall-clock countdown: seconds left until `deadlineMs`, never negative. */
export function secondsUntil(deadlineMs: number, nowMs: number): number {
  return Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
}
