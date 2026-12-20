import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FlaskConical,
} from 'lucide-react';
import {
  BLUEPRINT_OBJECTIVES,
  DOMAINS,
  OFFICIAL_BLUEPRINT_META,
  isNewV2Objective,
  type CoverageStatus,
  type DomainId,
} from '@/data/blueprint';
import type { ExerciseCounts, LessonExerciseIds } from '@/data/exerciseTypes';
import { PACKET_SCENARIOS } from '@/data/packetScenarios';
import { PRACTICAL_LABS } from '@/data/practicalLabs';
import { getLessonMastery, loadProgress, type StudyProgressState } from '@/lib/storage';
import { withBase } from '@/lib/url';

interface Props {
  countsByObjective: Record<string, ExerciseCounts>;
  lessonExerciseIds: Record<string, LessonExerciseIds>;
}

const ZERO_COUNTS: ExerciseCounts = { quizzes: 0, troubleshoot: 0, cliDrills: 0, flashcards: 0 };

export default function BlueprintMapView({ countsByObjective, lessonExerciseIds }: Props) {
  const [domainFilter, setDomainFilter] = useState<DomainId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<CoverageStatus | 'all'>('all');
  const [progress, setProgress] = useState<StudyProgressState | null>(null);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const filtered = useMemo(() => {
    return BLUEPRINT_OBJECTIVES.filter((obj) => {
      if (domainFilter !== 'all' && obj.domainId !== domainFilter) return false;
      if (statusFilter !== 'all' && obj.status !== statusFilter) return false;
      return true;
    });
  }, [domainFilter, statusFilter]);

  const summary = useMemo(() => {
    const official = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId !== 'stage-0');
    const stage0 = BLUEPRINT_OBJECTIVES.filter((o) => o.domainId === 'stage-0');
    return {
      stage0Done: stage0.filter((o) => o.status === 'done').length,
      stage0Total: stage0.length,
      officialDone: official.filter((o) => o.status === 'done').length,
      officialTotal: official.length,
    };
  }, []);

  const renderStatus = (status: CoverageStatus, lessonSlug: string | null, objectiveCode: string) => {
    const ids = lessonSlug ? lessonExerciseIds[lessonSlug] : undefined;
    const mastery =
      lessonSlug && progress
        ? getLessonMastery(progress, lessonSlug, objectiveCode, ids?.quizIds, ids?.tsIds, ids?.cliIds)
        : null;
    const masteryLabel =
      mastery?.status === 'done'
        ? { text: 'Bạn đã học xong', cls: 'text-[var(--status-ok)]' }
        : mastery?.status === 'review'
          ? { text: 'Cần ôn lại', cls: 'text-[var(--status-warn)]' }
          : mastery?.status === 'in-progress'
            ? { text: 'Đang học dở', cls: 'text-[var(--accent-blue)]' }
            : null;
    if (status === 'done') {
      return (
        <div className="flex flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-[7px] border border-emerald-500/25 bg-[var(--status-ok-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-ok)]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Đã biên soạn
          </span>
          {masteryLabel && (
            <span className={`text-[11px] font-medium ${masteryLabel.cls}`}>{masteryLabel.text}</span>
          )}
        </div>
      );
    }
    if (status === 'needs-check') {
      return (
        <span className="inline-flex w-fit items-center gap-1 rounded-[7px] border border-amber-500/25 bg-[var(--status-warn-soft)] px-2 py-0.5 text-xs font-medium text-[var(--status-warn)]">
          <AlertTriangle className="h-3.5 w-3.5" /> Cần kiểm tra
        </span>
      );
    }
    return (
      <span className="inline-flex w-fit items-center gap-1 rounded-[7px] border border-[var(--hairline)] bg-[var(--control-soft)] px-2 py-0.5 text-xs font-medium text-muted">
        <Clock className="h-3.5 w-3.5" /> Chờ Bước 3
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Official Blueprint Meta Strip */}
      <div className="rbp-shell">
        <div className="rbp-inner p-5 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="rounded-[6px] border border-blue-500/40 bg-blue-500/10 px-2 py-0.5 font-semibold text-[var(--accent-blue)]">
                {OFFICIAL_BLUEPRINT_META.examCode} {OFFICIAL_BLUEPRINT_META.version}
              </span>
              <span className="text-muted">Áp dụng {OFFICIAL_BLUEPRINT_META.effectiveDate}</span>
              <span className="text-muted">· {OFFICIAL_BLUEPRINT_META.durationMinutes} phút</span>
            </div>
            <p className="text-sm text-muted">
              Độ phủ giáo trình: <strong className="text-ink tabular-nums">{summary.stage0Done}/{summary.stage0Total}</strong> bài Giai đoạn 0 và{' '}
              <strong className="text-ink tabular-nums">{summary.officialDone}/{summary.officialTotal}</strong> mục tiêu đề thi chính thức (đủ 100% cả 5 Domain · {PACKET_SCENARIOS.length} lab đấu dây trực quan · {PRACTICAL_LABS.length} dự án thực chiến Optional).
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={OFFICIAL_BLUEPRINT_META.officialPdfUrl}
              target="_blank"
              rel="noreferrer"
              className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs"
            >
              PDF chính thức Cisco <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={OFFICIAL_BLUEPRINT_META.officialPageUrl}
              target="_blank"
              rel="noreferrer"
              className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
            >
              Cisco Learning Network <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Segmented Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`rounded-[9px] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              domainFilter === 'all'
                ? 'bg-[var(--fg)] text-[var(--bg)]'
                : 'text-muted hover:text-ink'
            }`}
          >
            Tất cả ({BLUEPRINT_OBJECTIVES.length})
          </button>
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDomainFilter(d.id)}
              className={`rounded-[9px] px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                domainFilter === d.id
                  ? 'bg-[var(--fg)] text-[var(--bg)]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {d.code} {d.weight > 0 ? `(${d.weight}%)` : '(GĐ 0)'}
            </button>
          ))}
        </div>

        {(['done', 'planned', 'needs-check'] as const).filter((st) =>
          BLUEPRINT_OBJECTIVES.some((o) => o.status === st)
        ).length > 1 && (
          <div className="inline-flex items-center gap-1 rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1">
            {(['all', 'done', 'planned', 'needs-check'] as const)
              .filter((st) => st === 'all' || BLUEPRINT_OBJECTIVES.some((o) => o.status === st))
              .map((st) => {
                const labels: Record<typeof st, string> = {
                  all: 'Mọi trạng thái',
                  done: 'Đã biên soạn',
                  planned: 'Chưa biên soạn',
                  'needs-check': 'Cần kiểm tra',
                };
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-[9px] px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      statusFilter === st
                        ? 'bg-[var(--control-hover)] text-ink'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {labels[st]}
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {/* Coverage Matrix Table inside React Bits Pro Shell */}
      <div className="rbp-shell-lg">
        <div className="rbp-inner-lg overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--shell-bg)] text-xs font-medium text-muted">
                <th className="px-4 py-3.5 w-20">Mã</th>
                <th className="px-4 py-3.5 min-w-[280px]">Mục tiêu chính thức (Cisco v2.0) &amp; Nghĩa tiếng Việt</th>
                <th className="px-4 py-3.5 min-w-[200px]">Bài học</th>
                <th className="px-4 py-3.5 min-w-[180px]">Lab thực hành</th>
                <th className="px-4 py-3.5 w-40">Bài tập / Thẻ</th>
                <th className="px-4 py-3.5 w-36">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--hairline)]">
              {filtered.map((obj) => {
                const counts = countsByObjective[obj.code] ?? ZERO_COUNTS;
                const domain = DOMAINS.find((d) => d.id === obj.domainId)!;
                return (
                  <tr key={obj.code} className="hover:bg-[var(--control-soft)] transition-colors">
                    <td className="px-4 py-4 align-top">
                      <span className="inline-block rounded-[6px] border border-blue-500/30 bg-[var(--accent-blue-soft)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent-blue)]">
                        {obj.code}
                      </span>
                      {isNewV2Objective(obj.code) && (
                        <div className="mt-1.5">
                          <span className="inline-block rounded-[5px] border border-emerald-500/30 bg-[var(--status-ok-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--status-ok)]">
                            Mới v2.0
                          </span>
                        </div>
                      )}
                      <div className="mt-1.5 font-mono text-[11px] text-muted">
                        {domain.weight > 0 ? `D${domain.code[0]} · ${domain.weight}%` : 'GĐ 0'}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <p className="font-medium text-ink">{obj.vi}</p>
                      <p className="mt-1 text-xs text-muted">{obj.en}</p>
                      {obj.subItems && obj.subItems.length > 0 && (
                        <ul className="mt-2.5 space-y-1 border-t border-[var(--hairline)] pt-2.5 text-xs text-muted">
                          {obj.subItems.map((sub) => (
                            <li key={sub.code} className="flex gap-1.5">
                              <span className="font-mono font-semibold text-ink shrink-0">
                                {sub.code}
                              </span>
                              <span>
                                {sub.vi} <span className="opacity-70">({sub.en})</span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>

                    <td className="px-4 py-4 align-top">
                      {obj.lessonSlug ? (
                        <a
                          href={withBase(`/lessons/${obj.lessonSlug}`)}
                          className="font-medium text-ink underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-[var(--accent-blue)] hover:decoration-[var(--accent-blue)] transition-colors"
                        >
                          {obj.lessonTitle}
                        </a>
                      ) : (
                        <span className="text-muted">{obj.lessonTitle}</span>
                      )}
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="flex flex-wrap gap-1">
                        {obj.labTools.map((tool) => (
                          <span
                            key={tool}
                            className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline)] bg-[var(--control-soft)] px-1.5 py-0.5 text-[11px] font-medium text-ink"
                          >
                            <FlaskConical className="h-3 w-3 text-[var(--accent-blue)]" />
                            {tool}
                          </span>
                        ))}
                      </div>
                      <p className="mt-1.5 text-xs text-muted">{obj.labSummary}</p>
                    </td>

                    <td className="px-4 py-4 align-top font-mono text-xs tabular-nums">
                      {obj.status === 'done' ? (
                        // Compact 2x2 grid of counts; the full words are in each cell's tooltip
                        <div className="grid w-max grid-cols-2 gap-x-3 gap-y-0.5 text-ink">
                          <span title="Câu trắc nghiệm">{counts.quizzes} <span className="text-muted">TN</span></span>
                          <span title="Tình huống troubleshoot">{counts.troubleshoot} <span className="text-muted">TS</span></span>
                          <span title="Bài điền lệnh CLI">{counts.cliDrills} <span className="text-muted">CLI</span></span>
                          <span title="Flashcard">{counts.flashcards} <span className="text-muted">Thẻ</span></span>
                        </div>
                      ) : (
                        <span className="text-muted">Chưa tạo (Bước 3)</span>
                      )}
                    </td>

                    <td className="px-4 py-4 align-top">
                      {renderStatus(obj.status, obj.lessonSlug, obj.code)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
