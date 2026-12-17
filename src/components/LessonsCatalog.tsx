import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { BLUEPRINT_OBJECTIVES, DOMAINS, type DomainId } from '@/data/blueprint';
import { getExerciseCountsByObjective } from '@/data/exercises';
import { loadProgress } from '@/lib/storage';
import { withBase } from '@/lib/url';

export default function LessonsCatalog() {
  const [selectedDomain, setSelectedDomain] = useState<'all' | DomainId>('stage-0');
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setCompleted(loadProgress().completedLessons);
    sync();
    window.addEventListener('ccna-progress-updated', sync);
    return () => window.removeEventListener('ccna-progress-updated', sync);
  }, []);

  const visibleDomains =
    selectedDomain === 'all'
      ? DOMAINS
      : DOMAINS.filter((d) => d.id === selectedDomain);

  return (
    <div className="space-y-6">
      {/* Compact Domain Filter Pill Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedDomain('all')}
          className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
            selectedDomain === 'all'
              ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
              : 'border-[var(--hairline)] bg-[var(--control-soft)] text-ink hover:bg-[var(--control-hover)]'
          }`}
        >
          Tất cả ({BLUEPRINT_OBJECTIVES.length})
        </button>

        {DOMAINS.map((domain) => {
          const items = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId === domain.id);
          const doneCount = items.filter(
            (o) => o.lessonSlug && completed.includes(o.lessonSlug)
          ).length;
          const active = selectedDomain === domain.id;
          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => setSelectedDomain(domain.id)}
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
          const items = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId === domain.id);
          const doneCount = items.filter(
            (o) => o.lessonSlug && completed.includes(o.lessonSlug)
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
                        <span className="font-mono text-xs text-muted">({domain.weight}% đề thi)</span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-muted max-w-3xl">{domain.description}</p>
                  </div>
                  <span className="rounded-[8px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-1 font-mono text-xs font-medium text-ink tabular-nums">
                    Đã học {doneCount}/{items.length}
                  </span>
                </div>

                <div className="divide-y divide-[var(--hairline)]">
                  {items.map((obj) => {
                    const counts = getExerciseCountsByObjective(obj.code);
                    const isDone = Boolean(obj.lessonSlug && completed.includes(obj.lessonSlug));
                    return (
                      <div
                        key={obj.code}
                        className="px-6 py-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between hover:bg-[var(--control-soft)] transition-colors"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 text-[var(--status-ok)] shrink-0" />
                            ) : (
                              <Circle className="h-4 w-4 text-muted/60 shrink-0" />
                            )}
                            <span className="rounded-[6px] bg-[var(--control-bg)] border border-[var(--hairline)] px-2 py-0.5 font-mono text-xs font-semibold text-ink">
                              {obj.code}
                            </span>
                            {obj.lessonSlug ? (
                              <a
                                href={withBase(`/lessons/${obj.lessonSlug}`)}
                                className="text-[15px] font-medium text-ink hover:text-[var(--accent-blue)] transition-colors"
                              >
                                {obj.lessonTitle}
                              </a>
                            ) : (
                              <span className="text-[15px] font-medium text-muted">{obj.lessonTitle}</span>
                            )}
                          </div>
                          <p className="text-xs text-muted pl-6">{obj.vi}</p>
                          <div className="flex flex-wrap items-center gap-2 pl-6 pt-0.5 text-[11px] text-muted font-mono">
                            <span>Lab: {obj.labTools.join(' + ')}</span>
                            <span>
                              · {counts.quizzes} trắc nghiệm · {counts.troubleshoot} troubleshoot · {counts.cliDrills} CLI · {counts.flashcards} thẻ
                            </span>
                          </div>
                        </div>

                        <div className="shrink-0 pl-6 sm:pl-0">
                          {obj.lessonSlug && (
                            <a
                              href={withBase(`/lessons/${obj.lessonSlug}`)}
                              className={
                                isDone
                                  ? 'rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs'
                                  : 'rbp-btn-primary h-9 rounded-[10px] px-4 text-xs'
                              }
                            >
                              {isDone ? 'Ôn lại →' : 'Vào học →'}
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
