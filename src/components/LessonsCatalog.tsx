import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Circle, Clock } from 'lucide-react';
import {
  BLUEPRINT_OBJECTIVES,
  DOMAINS,
  isNewV2Objective,
  type DomainId,
} from '@/data/blueprint';
import type { ExerciseCounts, LessonExerciseIds } from '@/data/exerciseTypes';
import {
  createEmptyProgress,
  getLessonMastery,
  loadProgress,
  type LessonStatus,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

type DomainFilter = 'all' | DomainId;

const VALID_DOMAINS = new Set<DomainFilter>([
  'all',
  ...DOMAINS.map((d) => d.id),
]);

const STATUS_META: Record<
  LessonStatus,
  {
    label: string;
    dotClass: string;
    badgeClass: string;
    ctaLabel: string;
  }
> = {
  done: {
    label: 'Đã học',
    dotClass: 'bg-[var(--status-ok)]',
    badgeClass:
      'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]',
    ctaLabel: 'Ôn lại →',
  },
  'in-progress': {
    label: 'Đang học',
    dotClass: 'bg-[var(--accent-blue)]',
    badgeClass:
      'border-blue-500/35 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]',
    ctaLabel: 'Học tiếp →',
  },
  review: {
    label: 'Ôn lại',
    dotClass: 'bg-[var(--status-warn)]',
    badgeClass:
      'border-amber-500/35 bg-[var(--status-warn-soft)] text-[var(--status-warn)]',
    ctaLabel: 'Ôn lại ngay →',
  },
  unstarted: {
    label: 'Chưa học',
    dotClass: 'bg-[var(--fg-subtle)]/50',
    badgeClass: 'border-[var(--hairline)] bg-[var(--control-soft)] text-muted',
    ctaLabel: 'Vào học →',
  },
};

function readDomainFromUrl(): DomainFilter | null {
  if (typeof window === 'undefined') return null;
  const raw = new URLSearchParams(window.location.search).get('domain');
  if (raw && VALID_DOMAINS.has(raw as DomainFilter)) {
    return raw as DomainFilter;
  }
  return null;
}

interface Props {
  countsByObjective: Record<string, ExerciseCounts>;
  lessonExerciseIds: Record<string, LessonExerciseIds>;
}

const ZERO_COUNTS: ExerciseCounts = { quizzes: 0, troubleshoot: 0, cliDrills: 0, flashcards: 0 };

export default function LessonsCatalog({ countsByObjective, lessonExerciseIds }: Props) {
  const [selectedDomain, setSelectedDomain] = useState<DomainFilter>('stage-0');
  const [progress, setProgress] = useState<StudyProgressState>(() =>
    createEmptyProgress()
  );

  useEffect(() => {
    const initial = readDomainFromUrl();
    if (initial) {
      setSelectedDomain(initial);
    }

    const syncProgress = () => setProgress(loadProgress());
    const onPopState = () => {
      const fromUrl = readDomainFromUrl();
      if (fromUrl) setSelectedDomain(fromUrl);
    };

    syncProgress();
    window.addEventListener('ccna-progress-updated', syncProgress);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('ccna-progress-updated', syncProgress);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const handleSelectDomain = (next: DomainFilter) => {
    setSelectedDomain(next);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('domain', next);
        window.history.replaceState(null, '', url.toString());
      } catch {
        // Ignore history errors in restricted environments
      }
    }
  };

  const visibleDomains =
    selectedDomain === 'all'
      ? DOMAINS
      : DOMAINS.filter((d) => d.id === selectedDomain);

  return (
    <div className="space-y-6">
      {/* Compact Domain Filter Pill Bar */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Lọc bài học theo Domain"
      >
        <button
          type="button"
          onClick={() => handleSelectDomain('all')}
          aria-pressed={selectedDomain === 'all'}
          aria-label={`Hiển thị tất cả ${BLUEPRINT_OBJECTIVES.length} bài học`}
          className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
            selectedDomain === 'all'
              ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
              : 'border-[var(--hairline)] bg-[var(--control-soft)] text-ink hover:bg-[var(--control-hover)]'
          }`}
        >
          Tất cả ({BLUEPRINT_OBJECTIVES.length})
        </button>

        {DOMAINS.map((domain) => {
          const items = BLUEPRINT_OBJECTIVES.filter(
            (o) => o.domainId === domain.id
          );
          const doneCount = items.filter(
            (o) =>
              o.lessonSlug && progress.completedLessons.includes(o.lessonSlug)
          ).length;
          const active = selectedDomain === domain.id;
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => handleSelectDomain(domain.id)}
              aria-pressed={active}
              aria-label={`Lọc ${domain.code} ${domain.titleVi} (${doneCount}/${items.length} đã học)`}
              className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
                  : 'border-[var(--hairline)] bg-[var(--control-soft)] text-ink hover:bg-[var(--control-hover)]'
              }`}
            >
              <span className="font-mono">{domain.code}</span>
              <span className="hidden sm:inline">
                · {domain.titleVi.replace('Giai đoạn 0 – ', '')}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                  active
                    ? 'bg-[var(--bg)]/20 text-[var(--bg)]'
                    : 'bg-[var(--bg)] text-muted border border-[var(--hairline)]'
                }`}
              >
                {doneCount}/{items.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtered Domain Sections */}
      <div className="space-y-6">
        {visibleDomains.map((domain) => {
          const items = BLUEPRINT_OBJECTIVES.filter(
            (o) => o.domainId === domain.id
          );
          const doneCount = items.filter(
            (o) =>
              o.lessonSlug && progress.completedLessons.includes(o.lessonSlug)
          ).length;
          return (
            <section key={domain.id} className="rbp-shell-lg">
              <div className="rbp-inner-lg overflow-hidden">
                <div className="border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent-blue)]">
                        {domain.code}
                      </span>
                      <h2 className="text-lg font-semibold tracking-[-0.025em] text-ink">
                        {domain.titleVi}
                      </h2>
                      {domain.weight > 0 && (
                        <span className="font-mono text-xs text-muted">
                          ({domain.weight}% đề thi)
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted max-w-3xl">
                      {domain.description}
                    </p>
                  </div>
                  <span className="rounded-[8px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-1 font-mono text-xs font-medium text-ink tabular-nums">
                    Đã học {doneCount}/{items.length}
                  </span>
                </div>

                <div className="divide-y divide-[var(--hairline)]">
                  {items.map((obj) => {
                    const counts = countsByObjective[obj.code] ?? ZERO_COUNTS;
                    const ids = obj.lessonSlug ? lessonExerciseIds[obj.lessonSlug] : undefined;
                    const mastery = obj.lessonSlug
                      ? getLessonMastery(
                          progress,
                          obj.lessonSlug,
                          obj.code,
                          ids?.quizIds,
                          ids?.tsIds,
                          ids?.cliIds
                        )
                      : null;
                    const status: LessonStatus = mastery?.status ?? 'unstarted';
                    const meta = STATUS_META[status];
                    const isNewV2 = isNewV2Objective(obj.code);

                    return (
                      <div
                        key={obj.code}
                        className="px-6 py-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between hover:bg-[var(--control-soft)] transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {status === 'done' ? (
                              <CheckCircle2
                                className="h-4 w-4 text-[var(--status-ok)] shrink-0"
                                aria-hidden="true"
                              />
                            ) : status === 'review' ? (
                              <AlertTriangle
                                className="h-4 w-4 text-[var(--status-warn)] shrink-0"
                                aria-hidden="true"
                              />
                            ) : status === 'in-progress' ? (
                              <Clock
                                className="h-4 w-4 text-[var(--accent-blue)] shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Circle
                                className="h-4 w-4 text-muted/60 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span className="rounded-[6px] bg-[var(--control-bg)] border border-[var(--hairline)] px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                              {obj.code}
                            </span>
                            {isNewV2 && (
                              <span className="rounded-[6px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-blue)]">
                                Mới v2.0
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                                aria-hidden="true"
                              />
                              {meta.label}
                            </span>
                            {obj.lessonSlug ? (
                              <a
                                href={withBase(`/lessons/${obj.lessonSlug}`)}
                                aria-label={`Mở bài học ${obj.code}: ${obj.lessonTitle}`}
                                className="text-[15px] font-medium text-ink hover:text-[var(--accent-blue)] transition-colors"
                              >
                                {obj.lessonTitle}
                              </a>
                            ) : (
                              <span className="text-[15px] font-medium text-muted">
                                {obj.lessonTitle}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted pl-6">{obj.vi}</p>
                          <div className="flex flex-wrap items-center gap-2 pl-6 pt-0.5 text-[11px] text-muted font-mono">
                            <span>Lab: {obj.labTools.join(' + ')}</span>
                            <span>
                              · {counts.quizzes} trắc nghiệm ·{' '}
                              {counts.troubleshoot} troubleshoot ·{' '}
                              {counts.cliDrills} CLI · {counts.flashcards} thẻ
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 pl-6 sm:pl-0">
                          {obj.lessonSlug && (
                            <a
                              href={withBase(`/lessons/${obj.lessonSlug}`)}
                              aria-label={`${meta.ctaLabel.replace(' →', '')} bài ${obj.code}: ${obj.lessonTitle}`}
                              className={
                                status === 'done'
                                  ? 'rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs'
                                  : status === 'review'
                                    ? 'inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-amber-500/40 bg-[var(--status-warn-soft)] px-4 text-xs font-medium text-[var(--status-warn)] transition-colors hover:opacity-90'
                                    : 'rbp-btn-primary h-9 rounded-[10px] px-4 text-xs'
                              }
                            >
                              {meta.ctaLabel}
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
