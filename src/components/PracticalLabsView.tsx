import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Code2,
  FlaskConical,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { DOMAINS, type DomainId } from '@/data/blueprint';
import { PRACTICAL_LABS } from '@/data/practicalLabs';
import CiscoCliBlock from './CiscoCliBlock';
import {
  loadProgress,
  togglePracticalLabStep,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-[5px] border border-[var(--hairline)] bg-[var(--control-soft)] px-1.5 py-0.5 font-mono text-[0.88em] text-[var(--accent-blue)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function PracticalLabsView() {
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [expandedCode, setExpandedCode] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState<StudyProgressState | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
    const handler = () => setProgress(loadProgress());
    window.addEventListener('ccna-progress-updated', handler);
    return () => window.removeEventListener('ccna-progress-updated', handler);
  }, []);

  const filteredLabs = useMemo(() => {
    if (domainFilter === 'all') return PRACTICAL_LABS;
    return PRACTICAL_LABS.filter((l) => l.domainId === domainFilter);
  }, [domainFilter]);

  const completedLabsCount = useMemo(() => {
    if (!progress) return 0;
    return PRACTICAL_LABS.filter((lab) => {
      const done = progress.practicalLabSteps?.[lab.id] ?? [];
      return lab.steps.every((s) => done.includes(s.id));
    }).length;
  }, [progress]);

  const handleToggleStep = (labId: string, stepId: string) => {
    const next = togglePracticalLabStep(labId, stepId);
    setProgress(next);
  };

  return (
    <div className="space-y-8">
      {/* Optional callout & filter strip */}
      <div className="rbp-shell">
        <div className="rbp-inner p-5 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                <Sparkles className="h-3 w-3" /> OPTIONAL · KHÔNG BẮT BUỘC
              </span>
              <span className="font-mono text-xs text-muted tabular-nums">
                Đã hoàn thành trọn vẹn: <strong className="text-ink">{completedLabsCount}/{PRACTICAL_LABS.length}</strong> dự án
              </span>
            </div>
            <p className="text-sm text-muted max-w-2xl">
              Các bài lab tổng hợp này mô phỏng công việc thực tế ngoài doanh nghiệp (ghép nhiều mục tiêu cùng lúc). Bạn có thể bỏ qua nếu đang ôn gấp, hoặc làm thêm sau mỗi Domain để tay nghề cấu hình &amp; troubleshoot vững chắc như kỹ sư thật.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1 shrink-0">
            <button
              type="button"
              onClick={() => setDomainFilter('all')}
              className={`rounded-[8px] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                domainFilter === 'all'
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Tất cả ({PRACTICAL_LABS.length})
            </button>
            {DOMAINS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDomainFilter(d.id)}
                className={`rounded-[8px] px-2.5 py-1.5 font-mono text-xs font-medium cursor-pointer transition-colors ${
                  domainFilter === d.id
                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {d.id === 'stage-0' ? 'GĐ 0' : `D${d.code.split('.')[0]}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lab Cards */}
      <div className="space-y-6">
        {filteredLabs.map((lab) => {
          const doneSteps = progress?.practicalLabSteps?.[lab.id] ?? [];
          const doneCount = lab.steps.filter((s) => doneSteps.includes(s.id)).length;
          const allDone = doneCount === lab.steps.length;
          const showCode = Boolean(expandedCode[lab.id]);

          return (
            <article key={lab.id} className="rbp-shell-lg">
              <div className="rbp-inner-lg p-6 sm:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-5">
                  <div className="space-y-2 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-[6px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2 py-0.5 font-mono font-semibold text-[var(--accent-blue)]">
                        {lab.code}
                      </span>
                      <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--control-soft)] px-2 py-0.5 font-mono text-[11px] text-muted">
                        Optional
                      </span>
                      <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--control-soft)] px-2 py-0.5 text-[11px] text-ink">
                        {lab.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
                        <Clock className="h-3 w-3" /> ~{lab.estimatedMinutes} phút
                      </span>
                      <span className="font-mono text-[11px] text-muted">
                        Mục tiêu: {lab.objectiveCodes.join(', ')}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-ink">
                      {renderInlineCode(lab.title)}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted">{renderInlineCode(lab.scenario)}</p>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-[9px] border px-3 py-1 font-mono text-xs font-medium tabular-nums ${
                        allDone
                          ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                          : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                      }`}
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      {doneCount}/{lab.steps.length} bước
                    </span>
                    <div className="flex flex-wrap justify-end gap-1.5 text-[11px] font-mono text-muted">
                      {lab.tools.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5"
                        >
                          <Wrench className="h-2.5 w-2.5" /> {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Topology & Interactive Checklist */}
                <div className="grid gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-4 space-y-2.5">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Sơ đồ &amp; Thiết bị cần dựng
                      </div>
                      <ul className="space-y-2 text-xs leading-relaxed text-ink/90">
                        {lab.topologySummary.map((line, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-blue)]" />
                            <span>{renderInlineCode(line)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-[14px] border border-emerald-500/25 bg-[var(--status-ok-soft)]/50 p-4 space-y-2">
                      <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--status-ok)]">
                        Tiêu chí đạt (Acceptance Criteria)
                      </div>
                      <ul className="space-y-1.5 text-xs leading-relaxed text-ink/90">
                        {lab.acceptanceCriteria.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" />
                            <span>{renderInlineCode(item)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-3">
                    <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      Các bước thực hiện (Bấm đánh dấu để tự lưu tiến độ)
                    </div>
                    <div className="space-y-2">
                      {lab.steps.map((step, idx) => {
                        const checked = doneSteps.includes(step.id);
                        return (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => handleToggleStep(lab.id, step.id)}
                            className={`w-full rounded-[12px] border p-3.5 text-left transition-colors cursor-pointer flex items-start gap-3 ${
                              checked
                                ? 'border-emerald-500/35 bg-[var(--status-ok-soft)]/60'
                                : 'border-[var(--hairline)] bg-[var(--shell-bg)] hover:border-[var(--hairline-strong)]'
                            }`}
                          >
                            {checked ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                            ) : (
                              <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                            )}
                            <div className="space-y-0.5">
                              <div className="text-sm font-medium text-ink">
                                <span className="mr-1.5 font-mono text-xs text-[var(--accent-blue)]">
                                  0{idx + 1}.
                                </span>
                                <span className={checked ? 'line-through opacity-75' : ''}>
                                  {renderInlineCode(step.title)}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-muted">
                                {renderInlineCode(step.detail)}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Collapsible Config/Playbook & Verification Commands */}
                <div className="border-t border-[var(--hairline)] pt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedCode((prev) => ({ ...prev, [lab.id]: !prev[lab.id] }))
                    }
                    className="rbp-btn-secondary h-9 rounded-[10px] px-4 text-xs"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    {showCode ? 'Ẩn cấu hình gợi ý & lệnh verify' : 'Xem cấu hình mẫu & lệnh kiểm chứng'}
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${showCode ? 'rotate-180' : ''}`}
                    />
                  </button>

                  <a
                    href={withBase(`/lessons/${lab.relatedLessonSlug}`)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-blue)] hover:underline"
                  >
                    <Terminal className="h-3.5 w-3.5" /> Mở bài lý thuyết gốc liên quan →
                  </a>
                </div>

                {showCode && (
                  <div className="grid gap-4 lg:grid-cols-2 pt-1">
                    <div className="space-y-1.5">
                      <div className="font-mono text-xs text-muted">
                        {renderInlineCode(lab.starterSnippetLabel)}
                      </div>
                      <CiscoCliBlock code={lab.starterSnippet} />
                    </div>
                    <div className="space-y-1.5">
                      <div className="font-mono text-xs text-muted">Lệnh xác minh (Verification)</div>
                      <CiscoCliBlock code={lab.verificationCommands} />
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
