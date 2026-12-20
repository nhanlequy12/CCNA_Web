import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createEmptyProgress,
  getLessonMastery,
  nextSm2Schedule,
  reviewFlashcard,
  saveProgress,
  SAVE_FAILED_EVENT,
  type FlashcardProgress,
} from '../src/lib/storage.ts';

function mockBrowserStorage(throwOnSet = false) {
  const store = new Map<string, string>();
  const events: string[] = [];
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => {
        if (throwOnSet) throw new Error('QuotaExceededError');
        store.set(k, v);
      },
      removeItem: (k: string) => store.delete(k),
    },
    dispatchEvent: (e: Event) => {
      events.push(e.type);
      return true;
    },
  };
  return { store, events };
}

test('nextSm2Schedule gives the same schedule reviewFlashcard stores', () => {
  mockBrowserStorage(false);
  let prev: FlashcardProgress | undefined;
  for (const quality of [4, 4, 5, 3, 1, 4, 5] as const) {
    const expected = nextSm2Schedule(prev, quality);
    const stored = reviewFlashcard('fc-sm2', quality).flashcards['fc-sm2'];
    assert.equal(stored.repetitions, expected.repetitions);
    assert.equal(stored.intervalDays, expected.intervalDays);
    assert.equal(stored.easeFactor, expected.easeFactor);
    prev = stored;
  }
  assert.equal(nextSm2Schedule(undefined, 5).intervalDays, 4);
});

test('saveProgress failure reports once and never claims the save', () => {
  const { events } = mockBrowserStorage(true);
  assert.doesNotThrow(() => saveProgress(createEmptyProgress()));
  assert.doesNotThrow(() => saveProgress(createEmptyProgress()));
  assert.deepEqual(events, [SAVE_FAILED_EVENT]);
});

test('getLessonMastery uses exercise ids: 1/3 correct is partial, ts-only is in-progress', () => {
  const state = createEmptyProgress();
  state.quizAttempts['q1'] = {
    questionId: 'q1',
    objectiveCode: '1.1',
    correctCount: 1,
    wrongCount: 0,
    lastCorrect: true,
    lastAttemptAt: new Date().toISOString(),
  };
  const ids = { quizIds: ['q1', 'q2', 'q3'], tsIds: ['ts1'], cliIds: [] };

  const withIds = getLessonMastery(state, 'lesson-a', '1.1', ids.quizIds, ids.tsIds, ids.cliIds);
  assert.equal(withIds.practice, 'partial');
  assert.equal(withIds.practiceTotal, 3);
  // Without ids the same state looks like a full pass, which was the cross-page mismatch.
  assert.equal(getLessonMastery(state, 'lesson-a', '1.1').practice, 'pass');

  const tsOnly = createEmptyProgress();
  tsOnly.troubleshootDone = ['ts1'];
  assert.equal(getLessonMastery(tsOnly, 'lesson-a', '1.1', ids.quizIds, ids.tsIds).status, 'in-progress');
  assert.equal(getLessonMastery(tsOnly, 'lesson-a', '1.1').status, 'unstarted');
});
