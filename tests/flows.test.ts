import assert from 'node:assert/strict';
import test from 'node:test';

import { BLUEPRINT_OBJECTIVES, type DomainId } from '../src/data/blueprint.ts';
import type { QuizOptionId, QuizQuestion } from '../src/data/exerciseTypes.ts';
import { scoreExam, secondsUntil } from '../src/lib/examScoring.ts';
import { evaluatePlacement } from '../src/lib/placement.ts';
import {
  ROADMAP_MAX_WEEKS,
  ROADMAP_MIN_WEEKS,
  buildWeeklySchedule,
  computeExamDateStats,
} from '../src/lib/roadmapSchedule.ts';
import type { RoadmapPrefs } from '../src/lib/storage.ts';

function quiz(id: string, domainId: DomainId, correctId: QuizOptionId, correctIds?: QuizOptionId[]): QuizQuestion {
  return { id, objectiveCode: '1.1', domainId, lessonSlug: 'x', question: id, options: [], correctId, correctIds };
}

test('scoreExam: multi-select, byDomain totals and attempt history', () => {
  const qs = [
    quiz('q1', 'domain-1', 'A'),
    quiz('q2', 'domain-1', 'A', ['A', 'C']),
    quiz('q3', 'domain-2', 'B'),
    quiz('q4', 'domain-2', 'D'),
  ];
  const prev = {
    q3: { questionId: 'q3', objectiveCode: '1.1', correctCount: 2, wrongCount: 0, lastCorrect: true, lastAttemptAt: 'old' },
  };
  const r = scoreExam(qs, { q1: ['A'], q2: ['C', 'A'], q3: ['A'] }, prev, 'now');
  assert.equal(r.correct, 2);
  assert.equal(r.scorePercent, 50);
  assert.deepEqual(r.byDomain, { 'domain-1': { correct: 2, total: 2 }, 'domain-2': { correct: 0, total: 2 } });
  assert.deepEqual(r.quizAttempts.q3, { ...prev.q3, wrongCount: 1, lastCorrect: false, lastAttemptAt: 'now' });
  assert.equal(r.quizAttempts.q4, undefined); // unanswered: no attempt recorded
  assert.equal(scoreExam(qs, { q2: ['A'] }, {}, 'now').correct, 0); // partial multi-select is wrong
});

test('secondsUntil follows the wall clock, not ticks', () => {
  const deadline = 1_000_000 + 7200 * 1000;
  assert.equal(secondsUntil(deadline, 1_000_000), 7200);
  assert.equal(secondsUntil(deadline, 1_000_000 + 3600 * 1000 + 1), 3600); // e.g. after an hour asleep
  assert.equal(secondsUntil(deadline, deadline + 5000), 0);
});

test('computeExamDateStats: past date -> minimum weeks, ~5 weeks out -> 5', () => {
  const past = computeExamDateStats('2026-12-01', '2026-12-20')!;
  assert.equal(past.valid, false);
  assert.equal(past.clampedWeeks, ROADMAP_MIN_WEEKS);
  const soon = computeExamDateStats('2027-01-24', '2026-12-20')!;
  assert.equal(soon.daysLeft, 35);
  assert.equal(soon.clampedWeeks, 5);
  assert.equal(computeExamDateStats('2028-12-20', '2026-12-20')!.clampedWeeks, ROADMAP_MAX_WEEKS);
  assert.equal(computeExamDateStats(undefined, '2026-12-20'), null);
});

test('buildWeeklySchedule places every lesson exactly once at min and max weeks', () => {
  const official = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId !== 'stage-0').map((o) => o.code);
  const all = BLUEPRINT_OBJECTIVES.map((o) => o.code);
  const levels: [RoadmapPrefs['level'], string[]][] = [
    ['beginner', all],
    ['intermediate', official],
    ['review', official],
  ];
  for (const weeks of [ROADMAP_MIN_WEEKS, ROADMAP_MAX_WEEKS]) {
    for (const [level, expected] of levels) {
      const plan = buildWeeklySchedule({ weeks, hoursPerWeek: 10, level }, new Set(['domain-3']), new Map());
      assert.equal(plan.length, weeks, `${level}@${weeks}`);
      const placed = plan.filter((w) => !w.isReviewWeek).flatMap((w) => w.lessons.map((l) => l.objective.code));
      assert.deepEqual([...placed].sort(), [...expected].sort(), `${level}@${weeks}`);
    }
  }
});

test('evaluatePlacement: weak domain -> recommended start + level', () => {
  const qs: QuizQuestion[] = [];
  const answers: Record<string, QuizOptionId> = {};
  const quota: [DomainId, number, boolean][] = [
    ['stage-0', 4, true],
    ['domain-1', 4, true],
    ['domain-2', 3, true],
    ['domain-3', 3, false],
    ['domain-4', 3, true],
    ['domain-5', 3, true],
  ];
  for (const [domainId, count, right] of quota) {
    for (let i = 0; i < count; i++) {
      const q = quiz(`${domainId}-${i}`, domainId, 'A');
      qs.push(q);
      answers[q.id] = right ? 'A' : 'B';
    }
  }
  const strong = evaluatePlacement(qs, answers, '2026-12-20');
  assert.equal(strong.date, '2026-12-20');
  assert.equal(strong.scorePercent, 85);
  assert.equal(strong.recommendedLevel, 'review');
  assert.deepEqual(strong.weakDomains, ['domain-3']);
  assert.equal(strong.recommendedStartSlug, '3-1-doc-bang-dinh-tuyen-longest-prefix-ad-metric');

  answers['stage-0-0'] = 'B';
  answers['stage-0-1'] = 'B';
  const weakBasics = evaluatePlacement(qs, answers, '2026-12-20');
  assert.equal(weakBasics.recommendedLevel, 'beginner');
  assert.equal(weakBasics.recommendedStartSlug, '0-1-he-nhi-phan-thap-luc-phan');
});
