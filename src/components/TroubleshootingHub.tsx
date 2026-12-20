import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cable,
  CheckCircle2,
  ChevronDown,
  Eye,
  Flag,
  HelpCircle,
  Layers,
  Lightbulb,
  Wrench,
} from 'lucide-react';
import {
  ALL_TROUBLESHOOT,
  type TroubleshootCase,
  type TroubleshootTier,
} from '@/data/exercises';
import { PACKET_SCENARIOS, type PacketScenario } from '@/data/packetScenarios';
import {
  loadProgress,
  markTroubleshootDone,
  toggleNeedsReview,
  type StudyProgressState,
} from '@/lib/storage';
import { withBase } from '@/lib/url';
import CiscoCliBlock from './CiscoCliBlock';

interface TierDefinition {
  tier: TroubleshootTier;
  shortTitle: string;
  title: string;
  subtitle: string;
  fallbackScenarioIds: string[];
}

const TIER_DEFINITIONS: TierDefinition[] = [
  {
    tier: 1,
    shortTitle: 'L1 · Cáp & RF',
    title: 'L1 — Cáp, Cổng, Duplex & Wi-Fi RF',
    subtitle:
      'Khoanh vùng lỗi tầng vật lý trước tiên: cổng shutdown/notconnect, chọn sai cáp quang SMF/MMF, Duplex Mismatch, quang DOM và nhiễu kênh Wi-Fi.',
    fallbackScenarioIds: ['d1-4-cables', 'd1-duplex-mismatch', 'd1-wifi-ap'],
  },
  {
    tier: 2,
    shortTitle: 'Host IP & DHCP',
    title: 'Host IP, MAC, ARP, IPv6 & DHCPv4',
    subtitle:
      'Kiểm chứng cấu hình trên máy trạm (Windows/Linux/macOS), bảng MAC/ARP, chia subnet VLSM, SLAAC/IPv6 và cấp IP động qua DHCP Relay.',
    fallbackScenarioIds: ['s0-lan-basic', 'd1-vlsm-fix', 'd1-dhcp-relay'],
  },
  {
    tier: 3,
    shortTitle: 'Layer 2 · STP',
    title: 'Layer 2 — VLAN, Trunk, EtherChannel, CDP/LLDP & STP',
    subtitle:
      'Chẩn đoán mất liên thông trên Switch: sai Access VLAN, Native VLAN mismatch, thiếu Allowed VLAN, lỗi bó cáp LACP, PoE power-deny và vòng lặp Rapid PVST+.',
    fallbackScenarioIds: ['d2-vlan-trunk', 'd2-etherchannel', 'd2-stp-ring'],
  },
  {
    tier: 4,
    shortTitle: 'Layer 3 · OSPF',
    title: 'Layer 3 — Routing Table, Static, OSPFv2/v3 & FHRP',
    subtitle:
      'Đọc Longest Prefix Match, phát hiện định tuyến tĩnh thiếu return route hoặc sai AD, sửa láng giềng OSPFv2/v3 kẹt trạng thái và lỗi chuyển dự phòng HSRP/VRRP.',
    fallbackScenarioIds: ['d3-multi-router', 'd3-ospf-triangle', 'd3-hsrp-failover'],
  },
  {
    tier: 5,
    shortTitle: 'Services & Sec',
    title: 'Services & Security — SSH/AAA, SFTP/SCP, NAT, DNS, VPN, ACL & L2 Sec',
    subtitle:
      'Xử lý sự cố dịch vụ và chính sách bảo mật: khóa phiên SSH/AAA, truyền file SCP/SFTP, NAT/PAT không dịch, DNS lỗi bản ghi, IPsec VPN, thứ tự dòng ACL và Port Security/DAI.',
    fallbackScenarioIds: ['d4-nat-pat', 'd4-acl-filter', 'd4-l2-portsec'],
  },
  {
    tier: 6,
    shortTitle: 'Multi-Fault & NetOps',
    title: 'Multi-Fault & NetOps — Lỗi liên tầng, AI/Prompt, IaC, SNMP, Syslog & Ansible',
    subtitle:
      'Bài toán thực chiến kết hợp nhiều tầng lỗi đồng thời cùng vận hành hiện đại: đánh giá Agentic AI, làm sạch Prompt NetOps, SDN/IaC, SNMPv3, Syslog và Ansible.',
    fallbackScenarioIds: ['d5-netops-mgmt', 'd3-ospf-triangle', 'd4-nat-pat'],
  },
];

type RevealMode = 'understood' | 'guided';
type CompletionFilter = 'all' | 'undone';

function resolveCaseTier(tc: TroubleshootCase): TroubleshootTier {
  if (tc.tier && tc.tier >= 1 && tc.tier <= 6) {
    return tc.tier;
  }

  const code = tc.objectiveCode.trim();
  if (code === '0.4' || code === '0.5' || code === '1.1' || code === '1.5') return 1;
  if (
    code === '0.1' ||
    code === '0.2' ||
    code === '0.3' ||
    code === '0.6' ||
    code === '1.2' ||
    code === '1.3' ||
    code === '1.4' ||
    code === '1.6' ||
    code === '1.7'
  ) {
    return 2;
  }

  switch (tc.domainId) {
    case 'stage-0':
      return 1;
    case 'domain-1':
      return 2;
    case 'domain-2':
      return 3;
    case 'domain-3':
      return 4;
    case 'domain-4':
      return 5;
    case 'domain-5':
      return 6;
    default:
      return 6;
  }
}

function renderInlineCode(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  if (parts.length === 1) return text;
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-[5px] border border-[var(--hairline)] bg-[var(--control-soft)] px-1.5 py-0.5 font-mono text-[0.86em] font-medium text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function TroubleshootingHub() {
  const [progress, setProgress] = useState<StudyProgressState | null>(null);
  const [selectedTier, setSelectedTier] = useState<TroubleshootTier | 'all'>('all');
  const [completionFilter, setCompletionFilter] = useState<CompletionFilter>('all');

  const [userGuesses, setUserGuesses] = useState<Record<string, string>>({});
  const [revealedHintCounts, setRevealedHintCounts] = useState<Record<string, number>>({});
  const [revealModes, setRevealModes] = useState<Record<string, RevealMode>>({});

  useEffect(() => {
    const sync = () => setProgress(loadProgress());
    sync();
    window.addEventListener('ccna-progress-updated', sync);
    return () => window.removeEventListener('ccna-progress-updated', sync);
  }, []);

  const scenarioById = useMemo(() => {
    const map = new Map<string, PacketScenario>();
    for (const sc of PACKET_SCENARIOS) {
      map.set(sc.id, sc);
    }
    return map;
  }, []);

  const groupedByTier = useMemo(() => {
    const map = new Map<TroubleshootTier, TroubleshootCase[]>([
      [1, []],
      [2, []],
      [3, []],
      [4, []],
      [5, []],
      [6, []],
    ]);
    for (const tc of ALL_TROUBLESHOOT) {
      const tier = resolveCaseTier(tc);
      map.get(tier)!.push(tc);
    }
    return map;
  }, []);

  const doneSet = useMemo(
    () => new Set(progress?.troubleshootDone ?? []),
    [progress?.troubleshootDone]
  );

  const reviewSet = useMemo(
    () => new Set(progress?.needsReviewLessons ?? []),
    [progress?.needsReviewLessons]
  );

  const totalCases = ALL_TROUBLESHOOT.length;
  const totalDone = useMemo(
    () => ALL_TROUBLESHOOT.filter((tc) => doneSet.has(tc.id)).length,
    [doneSet]
  );
  const overallPercent = totalCases > 0 ? Math.round((totalDone / totalCases) * 100) : 0;

  const visibleTiers = useMemo(() => {
    return TIER_DEFINITIONS.filter(
      (td) => selectedTier === 'all' || td.tier === selectedTier
    ).map((td) => {
      const allTierCases = groupedByTier.get(td.tier) ?? [];
      const tierDoneCount = allTierCases.filter((tc) => doneSet.has(tc.id)).length;
      const filteredCases =
        completionFilter === 'undone'
          ? allTierCases.filter((tc) => !doneSet.has(tc.id))
          : allTierCases;

      const scenarioIds = new Set<string>();
      for (const tc of allTierCases) {
        if (tc.relatedScenarioId && scenarioById.has(tc.relatedScenarioId)) {
          scenarioIds.add(tc.relatedScenarioId);
        }
      }
      for (const fallbackId of td.fallbackScenarioIds) {
        if (scenarioById.has(fallbackId)) {
          scenarioIds.add(fallbackId);
        }
      }
      const bridgeScenarios = Array.from(scenarioIds)
        .map((id) => scenarioById.get(id)!)
        .slice(0, 4);

      return {
        def: td,
        allTierCases,
        filteredCases,
        tierDoneCount,
        bridgeScenarios,
      };
    });
  }, [selectedTier, completionFilter, groupedByTier, doneSet, scenarioById]);

  const handleStepHint = (caseId: string, totalHints: number) => {
    setRevealedHintCounts((prev) => {
      const curr = prev[caseId] ?? 0;
      if (curr >= totalHints) {
        return { ...prev, [caseId]: 0 };
      }
      return { ...prev, [caseId]: curr + 1 };
    });
  };

  const handleMarkUnderstood = (caseId: string) => {
    setRevealModes((prev) => ({ ...prev, [caseId]: 'understood' }));
    const next = markTroubleshootDone(caseId);
    setProgress(next);
  };

  const handleOpenGuidedEscape = (caseId: string) => {
    setRevealModes((prev) => ({ ...prev, [caseId]: 'guided' }));
  };

  const handleFlagLessonReview = (lessonSlug: string) => {
    const next = toggleNeedsReview(lessonSlug, true);
    setProgress(next);
  };

  return (
    <div className="space-y-8">
      {/* Top Progress & Tier Selector Summary Bar */}
      <section aria-label="Tiến độ và chọn tầng chẩn đoán" className="rbp-shell">
        <div className="rbp-inner p-5 sm:p-6 space-y-5">
          {/* Progress Header + Filter Toggle */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2 flex-1 max-w-xl">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-2 font-semibold text-ink">
                  <Wrench className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                  Tiến độ chẩn đoán thực chiến
                </span>
                <span className="font-mono text-xs sm:text-sm font-semibold text-ink tabular-nums">
                  {totalDone} / {totalCases} đã giải ({overallPercent}%)
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-[var(--control-bg)]"
                role="progressbar"
                aria-valuenow={overallPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Tiến độ hoàn thành bài tập tìm lỗi"
              >
                <div
                  className="h-full rounded-full bg-[var(--accent-blue)] transition-[width] duration-300"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
              <p className="text-xs text-muted">
                Đi tuần tự từ Tầng 1 lên Tầng 6 (Bottom-Up). Tự ghi phán đoán trước khi mở gợi ý hoặc đối chiếu đáp án — xem gợi ý không bao giờ bị trừ điểm.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 self-start rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1 md:self-center">
              <button
                type="button"
                aria-pressed={completionFilter === 'all'}
                onClick={() => setCompletionFilter('all')}
                className={`rounded-[10px] px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  completionFilter === 'all'
                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Tất cả ({totalCases})
              </button>
              <button
                type="button"
                aria-pressed={completionFilter === 'undone'}
                onClick={() => setCompletionFilter('undone')}
                className={`rounded-[10px] px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  completionFilter === 'undone'
                    ? 'bg-[var(--fg)] text-[var(--bg)]'
                    : 'text-muted hover:text-ink'
                }`}
              >
                Chưa làm ({Math.max(0, totalCases - totalDone)})
              </button>
            </div>
          </div>

          {/* 6-Tier Selector Pills */}
          <div className="border-t border-[var(--hairline)] pt-4 space-y-2">
            <div className="text-xs font-medium text-muted">Chọn tầng chẩn đoán:</div>
            {/* Segmented tier filter on one row; tier names show on wide screens and in tooltips */}
            <div className="flex max-w-full w-fit items-center gap-0.5 overflow-x-auto rounded-[12px] border border-[var(--hairline)] bg-[var(--control-soft)] p-1 [scrollbar-width:none]">
              <button
                type="button"
                aria-pressed={selectedTier === 'all'}
                onClick={() => setSelectedTier('all')}
                className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[9px] px-3 text-xs font-medium transition-colors cursor-pointer ${
                  selectedTier === 'all' ? 'bg-[var(--bg)] text-ink shadow-sm ring-1 ring-[var(--hairline)]' : 'text-muted hover:text-ink'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tất cả</span>
                <span className="font-mono text-[10px] text-muted tabular-nums">
                  {totalDone}/{totalCases}
                </span>
              </button>

              {TIER_DEFINITIONS.map((td) => {
                const cases = groupedByTier.get(td.tier) ?? [];
                const doneInTier = cases.filter((tc) => doneSet.has(tc.id)).length;
                const isTierComplete = cases.length > 0 && doneInTier === cases.length;
                const active = selectedTier === td.tier;

                return (
                  <button
                    key={td.tier}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Tầng ${td.tier}: ${td.shortTitle} (${doneInTier}/${cases.length})`}
                    title={`Tầng ${td.tier}: ${td.shortTitle}`}
                    onClick={() => setSelectedTier(td.tier)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[9px] px-3 text-xs font-medium transition-colors cursor-pointer ${
                      active ? 'bg-[var(--bg)] text-ink shadow-sm ring-1 ring-[var(--hairline)]' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {isTierComplete && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--status-ok)]" aria-hidden="true" />
                    )}
                    <span className="font-semibold">Tầng {td.tier}</span>
                    <span className="hidden xl:inline">· {td.shortTitle}</span>
                    <span className="font-mono text-[10px] text-muted tabular-nums">
                      {doneInTier}/{cases.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Tier Sections */}
      <div className="space-y-12">
        {visibleTiers.map(({ def, allTierCases, filteredCases, tierDoneCount, bridgeScenarios }) => (
          <section
            key={def.tier}
            id={`tier-${def.tier}`}
            aria-labelledby={`tier-heading-${def.tier}`}
            className="space-y-5 scroll-mt-28"
          >
            {/* Tier Banner */}
            <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-3.5 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-[7px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent-blue)]">
                    Tầng {def.tier} / 6
                  </span>
                  <span className="font-mono text-xs text-muted tabular-nums">
                    Hoàn thành {tierDoneCount}/{allTierCases.length} tình huống
                  </span>
                </div>
                <h2
                  id={`tier-heading-${def.tier}`}
                  className="text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-ink"
                >
                  Tầng {def.tier}: {def.title}
                </h2>
                <p className="text-xs sm:text-sm text-muted max-w-3xl leading-relaxed">
                  {def.subtitle}
                </p>
              </div>
            </div>

            {/* Empty Filter State Inside Tier */}
            {filteredCases.length === 0 ? (
              <div className="rbp-shell">
                <div className="rbp-inner p-6 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2.5 text-[var(--status-ok)] font-medium">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>
                      {allTierCases.length === 0
                        ? `Tầng ${def.tier} hiện chưa có tình huống nào.`
                        : `Bạn đã hoàn thành toàn bộ ${allTierCases.length} tình huống của Tầng ${def.tier}!`}
                    </span>
                  </div>
                  {completionFilter === 'undone' && allTierCases.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCompletionFilter('all')}
                      className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
                    >
                      Xem lại cả các bài đã làm
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredCases.map((tc) => {
                  const isDone = doneSet.has(tc.id);
                  const isFlaggedReview = reviewSet.has(tc.lessonSlug);
                  const hints = tc.hints && tc.hints.length > 0 ? tc.hints : [tc.hint];
                  const revealedHints = revealedHintCounts[tc.id] ?? 0;
                  const revealMode = revealModes[tc.id];
                  const isRevealed = Boolean(revealMode);
                  const relatedScenario = tc.relatedScenarioId
                    ? scenarioById.get(tc.relatedScenarioId)
                    : undefined;
                  const textareaId = `ts-analysis-${tc.id}`;

                  return (
                    <article key={tc.id} className="rbp-shell">
                      <div className="rbp-inner p-5 sm:p-6 space-y-5">
                        {/* Card Top Badges */}
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-[6px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                              Tầng {def.tier}
                            </span>
                            <span className="rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                              Mục tiêu {tc.objectiveCode}
                            </span>
                            <a
                              href={withBase(`/lessons/${tc.lessonSlug}`)}
                              aria-label={`Xem bài lý thuyết mục tiêu ${tc.objectiveCode}: ${tc.title}`}
                              className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 py-0.5 text-xs font-medium text-muted transition-colors hover:border-[var(--accent-blue)]/50 hover:text-[var(--accent-blue)]"
                            >
                              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                              Xem bài lý thuyết
                            </a>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {isFlaggedReview && (
                              <span className="inline-flex items-center gap-1 rounded-[7px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-warn)]">
                                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                                Đã gắn cờ Ôn lại
                              </span>
                            )}
                            {isDone && (
                              <span className="inline-flex items-center gap-1 rounded-[7px] border border-emerald-500/35 bg-[var(--status-ok-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-ok)]">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Đã giải
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Title & Scenario */}
                        <div className="space-y-1.5">
                          <h3 className="text-base sm:text-lg font-semibold tracking-[-0.02em] text-ink">
                            {tc.title}
                          </h3>
                          <p className="text-sm text-muted leading-relaxed">
                            {renderInlineCode(tc.scenario)}
                          </p>
                        </div>

                        {/* CLI Output Block */}
                        <CiscoCliBlock
                          code={tc.showOutput}
                          label={tc.commandUsed}
                          isOutput
                        />

                        {/* Collapsible Column Legend (<details> without headings or links inside for 0 Audit warnings) */}
                        {tc.columnLegend && tc.columnLegend.length > 0 && (
                          <details className="group rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] overflow-hidden">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-xs sm:text-sm font-medium text-ink select-none hover:bg-[var(--control-soft)] [&::-webkit-details-marker]:hidden">
                              <span className="inline-flex items-center gap-2">
                                <HelpCircle
                                  className="h-4 w-4 text-[var(--accent-blue)]"
                                  aria-hidden="true"
                                />
                                <span>
                                  Chú thích cột output ({tc.columnLegend.length} cột/cờ)
                                </span>
                              </span>
                              <ChevronDown
                                className="h-4 w-4 text-muted transition-transform duration-200 group-open:rotate-180"
                                aria-hidden="true"
                              />
                            </summary>
                            <div className="border-t border-[var(--hairline)] bg-[var(--bg)] overflow-x-auto">
                              <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                                <thead>
                                  <tr className="border-b border-[var(--hairline)] bg-[var(--control-soft)] text-[11px] font-semibold uppercase tracking-wider text-muted">
                                    <th scope="col" className="px-4 py-2 w-[34%] sm:w-[28%]">
                                      Cột / Cờ
                                    </th>
                                    <th scope="col" className="px-4 py-2">
                                      Ý nghĩa thực tế
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[var(--hairline)]">
                                  {tc.columnLegend.map((item, legendIdx) => (
                                    <tr key={legendIdx}>
                                      <td className="px-4 py-2.5 align-top font-mono text-[12px] font-medium text-ink">
                                        {item.column}
                                      </td>
                                      <td className="px-4 py-2.5 align-top text-muted leading-relaxed">
                                        {renderInlineCode(item.meaning)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </details>
                        )}

                        {/* Question Prompt + Active Thinking Self-Analysis Textarea */}
                        <div className="space-y-2.5">
                          <p className="text-sm font-medium text-ink leading-relaxed">
                            {renderInlineCode(tc.questionPrompt)}
                          </p>
                          <div className="space-y-1.5">
                            <label
                              htmlFor={textareaId}
                              className="block text-xs font-medium text-muted"
                            >
                              Phán đoán nguyên nhân &amp; lệnh sửa của bạn
                            </label>
                            <textarea
                              id={textareaId}
                              rows={3}
                              value={userGuesses[tc.id] ?? ''}
                              onChange={(e) =>
                                setUserGuesses((prev) => ({
                                  ...prev,
                                  [tc.id]: e.target.value,
                                }))
                              }
                              placeholder="Tự viết ngắn gọn: (1) Bạn thấy dấu hiệu bất thường ở dòng nào? (2) Nguyên nhân gốc rễ là gì? (3) Bạn sẽ gõ lệnh gì để sửa và kiểm tra lại?"
                              className="w-full rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-3.5 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-[var(--accent-blue)] focus:bg-[var(--bg)]"
                            />
                          </div>
                        </div>

                        {/* Progressive Hints + Dual Reveal Controls */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => handleStepHint(tc.id, hints.length)}
                            className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
                          >
                            <Lightbulb
                              className="h-3.5 w-3.5 text-[var(--status-warn)]"
                              aria-hidden="true"
                            />
                            {revealedHints < hints.length
                              ? `Gợi ý tầng ${revealedHints + 1}/${hints.length}`
                              : `Ẩn gợi ý (${hints.length}/${hints.length})`}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMarkUnderstood(tc.id)}
                            className="rbp-btn-primary h-9 rounded-[10px] px-4 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Đối chiếu đáp án &amp; Đánh dấu đã hiểu
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenGuidedEscape(tc.id)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)] px-3.5 text-xs font-medium text-muted transition-colors hover:border-[var(--hairline-strong)] hover:text-ink cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Tôi chưa biết làm — xem hướng dẫn giải
                          </button>
                        </div>

                        {/* Progressive Hints Stack (Zero Score Penalty) */}
                        {revealedHints > 0 && (
                          <div className="space-y-2">
                            {hints.slice(0, revealedHints).map((hintText, hIdx) => (
                              <div
                                key={hIdx}
                                className="rounded-[12px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-4 py-3 text-xs sm:text-[13px] leading-relaxed text-ink"
                              >
                                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                                  <strong className="font-semibold text-[var(--status-warn)]">
                                    Gợi ý tầng {hIdx + 1}/{hints.length}
                                  </strong>
                                  <span className="font-mono text-[10.5px] text-muted">
                                    Không trừ điểm
                                  </span>
                                </div>
                                <p>{renderInlineCode(hintText)}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Revealed Solution & Fix Commands */}
                        {isRevealed && (
                          <div
                            className={`space-y-4 rounded-[16px] border p-4 sm:p-5 text-sm ${
                              revealMode === 'understood'
                                ? 'border-emerald-500/35 bg-[var(--status-ok-soft)]'
                                : 'border-blue-500/35 bg-[var(--accent-blue-soft)]'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                                  revealMode === 'understood'
                                    ? 'text-[var(--status-ok)]'
                                    : 'text-[var(--accent-blue)]'
                                }`}
                              >
                                {revealMode === 'understood' ? (
                                  <>
                                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                    Đã đối chiếu đáp án &amp; đánh dấu hoàn thành
                                  </>
                                ) : (
                                  <>
                                    <Eye className="h-4 w-4" aria-hidden="true" />
                                    Hướng dẫn giải chi tiết (chưa đánh dấu hoàn thành)
                                  </>
                                )}
                              </span>

                              {relatedScenario && (
                                <a
                                  href={withBase(`/labs?scenario=${relatedScenario.id}#simulator`)}
                                  aria-label={`Thực hành mô phỏng ${relatedScenario.title}`}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-blue)] hover:underline"
                                >
                                  <Cable className="h-3.5 w-3.5" aria-hidden="true" />
                                  Mở Lab mô phỏng liên quan
                                </a>
                              )}
                            </div>

                            <div className="space-y-1">
                              <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                                Nguyên nhân gốc rễ
                              </div>
                              <p className="leading-relaxed text-ink">
                                {renderInlineCode(tc.rootCause)}
                              </p>
                            </div>

                            <div className="space-y-1.5">
                              <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                                Lệnh khắc phục / Phương án xử lý chuẩn
                              </div>
                              <CiscoCliBlock
                                code={tc.fixCommands}
                                label="Lệnh khắc phục chuẩn Cisco IOS"
                              />
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-semibold text-ink">Lệnh kiểm tra lại:</span>
                              <code className="rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 font-mono text-ink">
                                {tc.verificationCommand}
                              </code>
                            </div>

                            {/* Soft Escape Hatch Actions when opened via "Tôi chưa biết làm" */}
                            {revealMode === 'guided' && (
                              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3.5">
                                <p className="text-xs text-muted">
                                  Đọc xong hướng dẫn rồi? Bạn có thể gắn cờ ôn lại bài lý thuyết hoặc đánh dấu hoàn thành khi đã tự tin.
                                </p>
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleFlagLessonReview(tc.lessonSlug)}
                                    className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] border px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                                      isFlaggedReview
                                        ? 'border-amber-500/45 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                                        : 'border-[var(--hairline-strong)] bg-[var(--bg)] text-ink hover:border-amber-500/50'
                                    }`}
                                  >
                                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                                    {isFlaggedReview
                                      ? 'Đã gắn cờ Ôn lại cho bài học này'
                                      : 'Gắn cờ Ôn lại cho bài học này'}
                                  </button>

                                  {!isDone && (
                                    <button
                                      type="button"
                                      onClick={() => handleMarkUnderstood(tc.id)}
                                      className="rbp-btn-primary h-9 rounded-[10px] px-3.5 text-xs"
                                    >
                                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      Đánh dấu đã hiểu
                                    </button>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* End-of-Tier Interactive Packet Lab Bridge Card */}
            {bridgeScenarios.length > 0 && (
              <div className="rbp-shell">
                <div className="rbp-inner p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-blue-500/30 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]">
                        <Cable className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm sm:text-[15px] font-semibold text-ink">
                          Cầu nối Thực hành Tầng {def.tier} — Packet Lab Simulator
                        </h3>
                        <p className="text-xs text-muted">
                          Áp dụng ngay tư duy chẩn đoán Tầng {def.tier} bằng cách tự đấu dây, kiểm tra đèn cổng và chạy Ping mô phỏng:
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {bridgeScenarios.map((sc) => (
                      <a
                        key={sc.id}
                        href={withBase(`/labs?scenario=${sc.id}#simulator`)}
                        aria-label={`Mở kịch bản Lab ${sc.title}`}
                        className="group flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3.5 transition-colors hover:border-[var(--accent-blue)]/50 hover:bg-[var(--bg)]"
                      >
                        <div className="space-y-1">
                          <span className="inline-block rounded-[5px] border border-[var(--hairline)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--accent-blue)]">
                            {sc.badge}
                          </span>
                          <div className="text-xs sm:text-[13px] font-semibold text-ink leading-snug group-hover:text-[var(--accent-blue)] transition-colors">
                            {sc.title}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-muted group-hover:text-ink">
                          Mở kịch bản mô phỏng
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
