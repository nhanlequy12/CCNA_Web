import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Info,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
} from 'lucide-react';
import {
  getPacketFlowByLessonSlug,
  type FlowLink,
  type FlowNode,
  type FlowNodeKind,
  type HeaderFieldKey,
  type PacketBadgeTone,
  type PacketFlowScenario,
  type StateTable,
} from '@/data/packetFlows';

export interface PacketFlowPlayerProps {
  lessonSlug: string;
}

type SpeedOption = 0.5 | 1 | 1.5 | 2;
const SPEED_OPTIONS: SpeedOption[] = [0.5, 1, 1.5, 2];

const NODE_W = 116;
const NODE_H = 58;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function interpolatePolyline(
  points: { x: number; y: number }[],
  t: number
): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  const clamped = Math.max(0, Math.min(1, t));
  const segLengths: number[] = [];
  let totalLen = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    totalLen += len;
  }

  if (totalLen === 0) return points[points.length - 1];

  const targetDist = clamped * totalLen;
  let acc = 0;

  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (acc + segLen >= targetDist || i === segLengths.length - 1) {
      const localT = segLen > 0 ? (targetDist - acc) / segLen : 1;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      };
    }
    acc += segLen;
  }

  return points[points.length - 1];
}

function getToneAccent(tone: PacketBadgeTone): {
  color: string;
  soft: string;
  badgeClass: string;
  bannerClass: string;
} {
  switch (tone) {
    case 'ok':
      return {
        color: 'var(--status-ok)',
        soft: 'var(--status-ok-soft)',
        badgeClass: 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-[var(--status-ok)]',
        bannerClass: 'border-emerald-500/30 bg-[var(--status-ok-soft)]',
      };
    case 'warn':
      return {
        color: 'var(--status-warn)',
        soft: 'var(--status-warn-soft)',
        badgeClass: 'border-amber-500/35 bg-[var(--status-warn-soft)] text-[var(--status-warn)]',
        bannerClass: 'border-amber-500/30 bg-[var(--status-warn-soft)]',
      };
    case 'err':
      return {
        color: 'var(--status-err)',
        soft: 'var(--status-err-soft)',
        badgeClass: 'border-rose-500/35 bg-[var(--status-err-soft)] text-[var(--status-err)]',
        bannerClass: 'border-rose-500/30 bg-[var(--status-err-soft)]',
      };
    case 'blue':
    default:
      return {
        color: 'var(--accent-blue)',
        soft: 'var(--accent-blue-soft)',
        badgeClass: 'border-blue-500/30 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]',
        bannerClass: 'border-blue-500/25 bg-[var(--accent-blue-soft)]',
      };
  }
}

function SvgDeviceGlyph({ kind, x, y }: { kind: FlowNodeKind; x: number; y: number }) {
  switch (kind) {
    case 'pc':
      return (
        <g transform={`translate(${x}, ${y})`} stroke="currentColor" strokeWidth="1.5" fill="none">
          <rect x="-7" y="-5.5" width="14" height="9" rx="1.5" />
          <line x1="-3.5" y1="6" x2="3.5" y2="6" strokeLinecap="round" />
          <line x1="0" y1="3.5" x2="0" y2="6" />
        </g>
      );
    case 'switch':
      return (
        <g transform={`translate(${x}, ${y})`} stroke="currentColor" strokeWidth="1.45" fill="none">
          <rect x="-7.5" y="-5" width="15" height="10" rx="2" />
          <path d="M-4.5 -1.5h5.5m-1.5-1.5 1.5 1.5-1.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4.5 1.8h-5.5m1.5-1.5-1.5 1.5 1.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case 'router':
      return (
        <g transform={`translate(${x}, ${y})`} stroke="currentColor" strokeWidth="1.45" fill="none">
          <circle cx="0" cy="0" r="6.8" />
          <path d="M-3.5 0h7M0 -3.5v7" strokeLinecap="round" />
        </g>
      );
    case 'server':
      return (
        <g transform={`translate(${x}, ${y})`} stroke="currentColor" strokeWidth="1.45" fill="none">
          <rect x="-6.5" y="-6" width="13" height="5" rx="1.2" />
          <rect x="-6.5" y="1" width="13" height="5" rx="1.2" />
          <circle cx="-3.5" cy="-3.5" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="-3.5" cy="3.5" r="0.8" fill="currentColor" stroke="none" />
        </g>
      );
    case 'cloud':
      return (
        <g transform={`translate(${x}, ${y})`} stroke="currentColor" strokeWidth="1.45" fill="none">
          <path
            d="M-5 4.2h9.5a3 3 0 0 0 .4-5.97A4.2 4.2 0 0 0-3-2.5a3.4 3.4 0 0 0-2 6.7Z"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

function HeaderFieldCell({
  label,
  value,
  changed,
}: {
  label: string;
  value: string;
  changed: boolean;
}) {
  return (
    <div
      className={`rounded-[10px] border px-2.5 py-2 transition-colors duration-200 ${
        changed
          ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)]'
          : 'border-[var(--hairline)] bg-[var(--control-soft)]'
      }`}
    >
      <div className="flex items-center justify-between gap-1.5">
        <span className="text-[10px] font-medium uppercase tracking-wider text-muted">
          {label}
        </span>
        {changed && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-[var(--accent-blue)] px-1.5 py-0.2 text-[9px] font-semibold text-white dark:text-slate-950">
            Đổi
          </span>
        )}
      </div>
      <div className="mt-0.5 font-mono text-[11.5px] font-semibold text-ink break-all leading-snug">
        {value}
      </div>
    </div>
  );
}

function DeviceStateTableCard({ table }: { table: StateTable }) {
  return (
    <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--control-soft)] overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex shrink-0 items-center rounded-md border border-[var(--hairline)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-blue)]">
            {table.device}
          </span>
          <span className="truncate text-xs font-semibold text-ink">{table.title}</span>
        </div>
      </div>

      {table.rows.length === 0 ? (
        <div className="px-3 py-3 text-xs italic text-muted">
          {table.emptyMessage ?? 'Chưa có dữ liệu.'}
        </div>
      ) : (
        <div tabIndex={0} className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[var(--hairline)] bg-[var(--bg)]/60">
                {table.columns.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="px-2.5 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-wider text-muted whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => {
                const rowTone =
                  row.highlight === 'new'
                    ? 'bg-[var(--status-ok-soft)]'
                    : row.highlight === 'matched'
                      ? 'bg-[var(--accent-blue-soft)]'
                      : row.highlight === 'updated'
                        ? 'bg-[var(--status-warn-soft)]'
                        : row.highlight === 'dim'
                          ? 'opacity-55'
                          : '';

                return (
                  <tr
                    key={row.id}
                    className={`border-b border-[var(--hairline)] last:border-b-0 transition-colors duration-200 ${rowTone}`}
                  >
                    {row.cells.map((cell, idx) => (
                      <td
                        key={`${row.id}-${idx}`}
                        className="px-2.5 py-1.5 font-mono text-[11px] text-ink whitespace-nowrap"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <span>{cell}</span>
                          {idx === row.cells.length - 1 && row.highlight === 'new' && (
                            <span className="rounded bg-emerald-500/10 px-1 py-0.5 font-sans text-[9px] font-semibold text-[var(--status-ok)]">
                              Mới
                            </span>
                          )}
                          {idx === row.cells.length - 1 && row.highlight === 'matched' && (
                            <span className="rounded bg-blue-500/10 px-1 py-0.5 font-sans text-[9px] font-semibold text-[var(--accent-blue)]">
                              Khớp
                            </span>
                          )}
                          {idx === row.cells.length - 1 && row.highlight === 'updated' && (
                            <span className="rounded bg-amber-500/20 px-1 py-0.5 font-sans text-[9px] font-semibold text-[var(--status-warn)]">
                              Lưu ý
                            </span>
                          )}
                        </span>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function PacketFlowPlayer({ lessonSlug }: PacketFlowPlayerProps) {
  const scenario = useMemo(() => getPacketFlowByLessonSlug(lessonSlug), [lessonSlug]);
  if (!scenario) return null;
  return <PacketFlowPlayerInner key={scenario.lessonSlug} scenario={scenario} />;
}

function PacketFlowPlayerInner({ scenario }: { scenario: PacketFlowScenario }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<SpeedOption>(1);
  const [progress, setProgress] = useState(1);
  const [replayNonce, setReplayNonce] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Observe prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Animate packet along the active hop & drive autoplay progression
  useEffect(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    const totalSteps = scenario.steps.length;
    const transitMs = Math.round(1350 / speed);
    const holdMs = Math.round(1150 / speed);

    if (reducedMotion) {
      setProgress(1);
      if (isPlaying) {
        if (stepIndex < totalSteps - 1) {
          advanceTimerRef.current = setTimeout(() => {
            setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
          }, transitMs + holdMs);
        } else {
          advanceTimerRef.current = setTimeout(() => {
            setIsPlaying(false);
          }, holdMs);
        }
      }
      return () => {
        if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      };
    }

    let rafId = 0;
    const startTime = performance.now();
    setProgress(0);

    const frame = (now: number) => {
      const raw = Math.max(0, Math.min(1, (now - startTime) / transitMs));
      setProgress(easeInOutCubic(raw));

      if (raw < 1) {
        rafId = requestAnimationFrame(frame);
      } else if (isPlaying) {
        if (stepIndex < totalSteps - 1) {
          advanceTimerRef.current = setTimeout(() => {
            setStepIndex((i) => Math.min(totalSteps - 1, i + 1));
          }, holdMs);
        } else {
          advanceTimerRef.current = setTimeout(() => {
            setIsPlaying(false);
          }, holdMs);
        }
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, [scenario, stepIndex, isPlaying, speed, replayNonce, reducedMotion]);

  const activeStep = scenario.steps[stepIndex] ?? scenario.steps[0];
  const nodeMap = useMemo(() => {
    const map = new Map<string, FlowNode>();
    for (const node of scenario.nodes) map.set(node.id, node);
    return map;
  }, [scenario.nodes]);

  const toneMeta = getToneAccent(activeStep.tone);
  const changedSet = useMemo(() => new Set<HeaderFieldKey>(activeStep.changedFields), [activeStep]);

  const isInNodeStep = activeStep.fromNode === activeStep.toNode;

  // Build animated packet trajectories (supports multi-hop viaNodes and simultaneous broadcast extraToNodes)
  const packetTrajectories = useMemo(() => {
    const startNode = nodeMap.get(activeStep.fromNode);
    if (!startNode) return [];

    if (isInNodeStep) {
      return [{ id: 'self', points: [{ x: startNode.x, y: startNode.y }], label: activeStep.packetLabel }];
    }

    const targets = [activeStep.toNode, ...(activeStep.extraToNodes ?? [])];
    return targets
      .map((targetId, idx) => {
        const endNode = nodeMap.get(targetId);
        if (!endNode) return null;
        const pts: { x: number; y: number }[] = [{ x: startNode.x, y: startNode.y }];
        if (idx === 0 && activeStep.viaNodes) {
          for (const viaId of activeStep.viaNodes) {
            const via = nodeMap.get(viaId);
            if (via) pts.push({ x: via.x, y: via.y });
          }
        }
        pts.push({ x: endNode.x, y: endNode.y });
        return {
          id: `${activeStep.fromNode}-${targetId}`,
          points: pts,
          label: idx === 0 ? activeStep.packetLabel : 'Broadcast Copy',
        };
      })
      .filter((t): t is { id: string; points: { x: number; y: number }[]; label: string } => t !== null);
  }, [activeStep, isInNodeStep, nodeMap]);

  // Determine which physical links are currently active
  const activeLinkPairs = useMemo(() => {
    const pairs = new Set<string>();
    const addPair = (a: string, b: string) => {
      pairs.add(`${a}|${b}`);
      pairs.add(`${b}|${a}`);
    };
    const chain = [activeStep.fromNode, ...(activeStep.viaNodes ?? []), activeStep.toNode];
    for (let i = 0; i < chain.length - 1; i++) {
      addPair(chain[i], chain[i + 1]);
    }
    if (activeStep.extraToNodes) {
      for (const extra of activeStep.extraToNodes) {
        addPair(activeStep.fromNode, extra);
      }
    }
    return pairs;
  }, [activeStep]);

  const isLinkActive = (link: FlowLink) => activeLinkPairs.has(`${link.from}|${link.to}`);

  const handleTogglePlay = () => {
    if (!isPlaying && stepIndex === scenario.steps.length - 1) {
      setStepIndex(0);
      setReplayNonce((n) => n + 1);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((prev) => !prev);
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setStepIndex((i) => Math.min(scenario.steps.length - 1, i + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
    setReplayNonce((n) => n + 1);
  };

  const handleJumpStep = (idx: number) => {
    setIsPlaying(false);
    setStepIndex(idx);
    setReplayNonce((n) => n + 1);
  };

  return (
    <section
      className="my-7 not-prose"
      aria-label={`Mô phỏng luồng gói tin: ${scenario.title}`}
    >
      <div className="rbp-shell">
        <div className="rbp-inner p-4 sm:p-5 space-y-4">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-blue)]">
                  <Activity className="h-3 w-3" aria-hidden="true" />
                  CCNA {scenario.objectiveCode} · Mô phỏng gói tin
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${toneMeta.badgeClass}`}
                >
                  {activeStep.badge}
                </span>
              </div>
              <h3 aria-label={scenario.title} className="text-base sm:text-[17px] font-semibold tracking-tight text-ink">
                {scenario.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-muted leading-relaxed max-w-3xl">
                {scenario.subtitle}
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--shell-bg)] px-3 py-1.5 font-mono text-xs font-semibold text-ink tabular-nums">
              <span>Bước</span>
              <span className="text-[var(--accent-blue)]">{stepIndex + 1}</span>
              <span className="text-muted">/ {scenario.steps.length}</span>
            </div>
          </div>

          {/* Interactive SVG Topology Stage */}
          <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-2 sm:p-3 overflow-hidden">
            <svg
              viewBox="0 0 720 190"
              className="w-full h-auto block select-none"
              role="img"
              aria-label={`Sơ đồ mạng ${scenario.title}, đang ở bước ${stepIndex + 1}: ${activeStep.title}`}
            >
              <defs>
                <pattern
                  id={`pf-grid-${scenario.lessonSlug}`}
                  width="20"
                  height="20"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="1.5" cy="1.5" r="0.9" fill="var(--hairline)" />
                </pattern>
                <filter id={`pf-glow-${scenario.lessonSlug}`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Blueprint Dot Grid */}
              <rect
                x="0"
                y="0"
                width="720"
                height="190"
                rx="10"
                fill={`url(#pf-grid-${scenario.lessonSlug})`}
              />

              {/* Links */}
              {scenario.links.map((link) => {
                const a = nodeMap.get(link.from);
                const b = nodeMap.get(link.to);
                if (!a || !b) return null;

                const active = isLinkActive(link);
                const midX = (a.x + b.x) / 2;
                const midY = (a.y + b.y) / 2;
                const isTrunk = link.kind === 'trunk';

                // Compute unit vector for clean port label offset
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const len = Math.hypot(dx, dy) || 1;
                const ux = dx / len;
                const uy = dy / len;

                // Keep port labels near node edges, pushed slightly above the line
                const fromPortX = a.x + ux * (NODE_W * 0.5 + 18);
                const fromPortY = a.y + uy * 22 - 8;
                const toPortX = b.x - ux * (NODE_W * 0.5 + 18);
                const toPortY = b.y - uy * 22 - 8;

                return (
                  <g key={link.id}>
                    <line
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={active ? toneMeta.color : 'var(--hairline-strong)'}
                      strokeWidth={active ? 2.8 : isTrunk ? 2.2 : 1.7}
                      strokeDasharray={isTrunk ? '6 4' : link.kind === 'wan' ? '3 3' : undefined}
                      strokeLinecap="round"
                      opacity={active ? 1 : 0.72}
                    />

                    {/* Subtle dual line for 802.1Q Trunk */}
                    {isTrunk && (
                      <line
                        x1={a.x}
                        y1={a.y + 4}
                        x2={b.x}
                        y2={b.y + 4}
                        stroke={active ? toneMeta.color : 'var(--hairline-strong)'}
                        strokeWidth="1"
                        strokeDasharray="6 4"
                        opacity={active ? 0.65 : 0.45}
                      />
                    )}

                    {/* Port Labels */}
                    {link.fromPort && (
                      <text
                        x={fromPortX}
                        y={fromPortY}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontFamily="var(--font-mono)"
                        fill="var(--fg-muted)"
                      >
                        {link.fromPort}
                      </text>
                    )}
                    {link.toPort && (
                      <text
                        x={toPortX}
                        y={toPortY}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontFamily="var(--font-mono)"
                        fill="var(--fg-muted)"
                      >
                        {link.toPort}
                      </text>
                    )}

                    {/* Optional Center Link Label */}
                    {link.label && (
                      <g transform={`translate(${midX}, ${midY + 15})`}>
                        <rect
                          x={-Math.max(26, link.label.length * 3.1 + 8)}
                          y="-8"
                          width={Math.max(52, link.label.length * 6.2 + 16)}
                          height="15"
                          rx="7.5"
                          fill="var(--bg)"
                          stroke={active ? toneMeta.color : 'var(--hairline)'}
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="2.5"
                          textAnchor="middle"
                          fontSize="8.2"
                          fontWeight="600"
                          fontFamily="var(--font-mono)"
                          fill={active ? toneMeta.color : 'var(--fg-muted)'}
                        >
                          {link.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Device Nodes */}
              {scenario.nodes.map((node) => {
                const isSource = activeStep.fromNode === node.id;
                const isTarget =
                  activeStep.toNode === node.id ||
                  (activeStep.extraToNodes?.includes(node.id) ?? false);
                const isVia = activeStep.viaNodes?.includes(node.id) ?? false;
                const isActive = isSource || isTarget || isVia;

                return (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    {/* In-node processing ring (e.g., LPM / Recursive Lookup on Router) */}
                    {isInNodeStep && isSource && (
                      <rect
                        x={-NODE_W / 2 - 5}
                        y={-NODE_H / 2 - 5}
                        width={NODE_W + 10}
                        height={NODE_H + 10}
                        rx="15"
                        fill="none"
                        stroke={toneMeta.color}
                        strokeWidth="2"
                        strokeDasharray="5 4"
                        opacity={reducedMotion ? 0.8 : 0.35 + Math.sin(progress * Math.PI) * 0.65}
                      />
                    )}

                    {/* Node Card */}
                    <rect
                      x={-NODE_W / 2}
                      y={-NODE_H / 2}
                      width={NODE_W}
                      height={NODE_H}
                      rx="12"
                      fill="var(--bg)"
                      stroke={isActive ? toneMeta.color : 'var(--hairline-strong)'}
                      strokeWidth={isActive ? 1.8 : 1.1}
                    />

                    {/* Subtle top accent bar on active node */}
                    {isActive && (
                      <rect
                        x={-NODE_W / 2 + 10}
                        y={-NODE_H / 2}
                        width={NODE_W - 20}
                        height="2.5"
                        rx="1.25"
                        fill={toneMeta.color}
                      />
                    )}

                    {/* Icon + Label Row */}
                    <g color={isActive ? toneMeta.color : 'var(--fg)'}>
                      <SvgDeviceGlyph kind={node.kind} x={-NODE_W / 2 + 16} y={-11} />
                    </g>
                    <text
                      x={-NODE_W / 2 + 28}
                      y={-7.5}
                      fontSize="10.5"
                      fontWeight="700"
                      fontFamily="var(--font-sans)"
                      fill="var(--fg)"
                    >
                      {node.label}
                    </text>

                    {/* IP / Role Line */}
                    {node.ip && (
                      <text
                        x="0"
                        y="7.5"
                        textAnchor="middle"
                        fontSize="8.6"
                        fontWeight="600"
                        fontFamily="var(--font-mono)"
                        fill={isActive ? toneMeta.color : 'var(--fg-muted)'}
                      >
                        {node.ip}
                      </text>
                    )}

                    {/* Sublabel / MAC Line */}
                    {node.sublabel && (
                      <text
                        x="0"
                        y="20"
                        textAnchor="middle"
                        fontSize="7.8"
                        fontFamily="var(--font-mono)"
                        fill="var(--fg-subtle)"
                      >
                        {node.sublabel}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Animated Traveling Packet Dot(s) & Floating Pill */}
              {packetTrajectories.map((traj, idx) => {
                const pos = isInNodeStep
                  ? { x: traj.points[0].x, y: traj.points[0].y - NODE_H / 2 - 14 }
                  : interpolatePolyline(traj.points, progress);

                const pillWidth = Math.max(76, traj.label.length * 5.4 + 16);
                const pillY = isInNodeStep ? 0 : pos.y < 52 ? 17 : -18;

                return (
                  <g key={traj.id} transform={`translate(${pos.x}, ${pos.y})`}>
                    {!isInNodeStep && (
                      <>
                        {/* Outer Glow */}
                        <circle
                          cx="0"
                          cy="0"
                          r="10"
                          fill={toneMeta.color}
                          opacity="0.24"
                          filter={`url(#pf-glow-${scenario.lessonSlug})`}
                        />
                        {/* Solid Packet Core */}
                        <circle
                          cx="0"
                          cy="0"
                          r="5.2"
                          fill={toneMeta.color}
                          stroke="var(--bg)"
                          strokeWidth="1.8"
                        />
                      </>
                    )}

                    {/* Compact Floating Packet Pill */}
                    {(idx === 0 || !isInNodeStep) && (
                      <g transform={`translate(0, ${pillY})`}>
                        <rect
                          x={-pillWidth / 2}
                          y="-9.5"
                          width={pillWidth}
                          height="18"
                          rx="9"
                          fill="var(--cli-bg)"
                          stroke={toneMeta.color}
                          strokeWidth="1.2"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fontSize="8.3"
                          fontWeight="600"
                          fontFamily="var(--font-mono)"
                          fill="#f8fafc"
                        >
                          {traj.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Controls Bar + Step Dots */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="rbp-btn-primary h-8 rounded-[10px] px-3 text-xs"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {stepIndex === scenario.steps.length - 1 ? 'Phát lại' : 'Phát'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrev}
                disabled={stepIndex === 0}
                className="rbp-btn-secondary h-8 rounded-[10px] px-2.5 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Bước trước
              </button>

              <button
                type="button"
                onClick={handleNext}
                disabled={stepIndex === scenario.steps.length - 1}
                className="rbp-btn-secondary h-8 rounded-[10px] px-2.5 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Bước tiếp
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="rbp-btn-secondary h-8 rounded-[10px] px-2.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Làm lại
              </button>
            </div>

            {/* Speed Selector */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-muted">Tốc độ:</span>
              <div
                className="inline-flex items-center rounded-[10px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-0.5"
                role="group"
                aria-label="Tốc độ phát mô phỏng"
              >
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSpeed(opt)}
                    aria-pressed={speed === opt}
                    className={`h-7 rounded-[8px] px-2 font-mono text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${
                      speed === opt
                        ? 'bg-[var(--bg)] text-[var(--accent-blue)] shadow-xs'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {opt}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Clickable Hop Timeline Pills */}
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Chọn bước mô phỏng">
            {scenario.steps.map((s, idx) => {
              const isCurrent = idx === stepIndex;
              const isPast = idx < stepIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => handleJumpStep(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)] text-ink font-semibold'
                      : isPast
                        ? 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink hover:border-[var(--hairline-strong)]'
                        : 'border-[var(--hairline)] bg-transparent text-muted hover:text-ink hover:bg-[var(--control-soft)]'
                  }`}
                >
                  <span className="font-mono text-[10px] tabular-nums">
                    {idx + 1}.
                  </span>
                  <span>{s.badge}</span>
                </button>
              );
            })}
          </div>

          {/* Active Hop Explanation Banner */}
          <div
            className={`rounded-[14px] border p-3.5 space-y-2 ${toneMeta.bannerClass}`}
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-ink">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--bg)] border border-[var(--hairline)] font-mono text-[10px] font-bold text-[var(--accent-blue)] tabular-nums">
                  {stepIndex + 1}
                </span>
                <span>{activeStep.title}</span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
                <span>{nodeMap.get(activeStep.fromNode)?.label}</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                <span>
                  {nodeMap.get(activeStep.toNode)?.label}
                  {activeStep.extraToNodes && activeStep.extraToNodes.length > 0
                    ? ` + ${activeStep.extraToNodes
                        .map((id) => nodeMap.get(id)?.label)
                        .filter(Boolean)
                        .join(', ')}`
                    : ''}
                </span>
              </span>
            </div>

            <p className="text-xs sm:text-[13px] leading-relaxed text-ink/90">
              {activeStep.explanationVi}
            </p>

            {activeStep.examTipVi && (
              <div className="flex items-start gap-2 rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)]/80 px-2.5 py-2 text-[11.5px] leading-relaxed text-ink">
                <Sparkles
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-semibold">Điểm thi CCNA:</strong> {activeStep.examTipVi}
                </span>
              </div>
            )}
          </div>

          {/* Two-Column Live Telemetry Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {/* Column 1: Packet Header Inspector */}
            <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg)] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                  <h4 aria-label="Phần đầu gói tin (Packet Header)" className="text-xs sm:text-[13px] font-semibold text-ink">
                    Phần đầu gói tin (Packet Header)
                  </h4>
                </div>
                <span className="text-[10.5px] text-muted">
                  Ô xanh = đổi tại bước này
                </span>
              </div>

              {/* Layer 2 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                  <span>Layer 2 · Ethernet Frame</span>
                  {activeStep.headers.l2.etherType && (
                    <span className="font-mono normal-case text-[10.5px]">
                      {activeStep.headers.l2.etherType}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <HeaderFieldCell
                    label="Src MAC"
                    value={activeStep.headers.l2.srcMac}
                    changed={changedSet.has('l2.srcMac')}
                  />
                  <HeaderFieldCell
                    label="Dst MAC"
                    value={activeStep.headers.l2.dstMac}
                    changed={changedSet.has('l2.dstMac')}
                  />
                </div>
                {activeStep.headers.l2.vlanTag && (
                  <HeaderFieldCell
                    label="802.1Q VLAN Tag"
                    value={activeStep.headers.l2.vlanTag}
                    changed={changedSet.has('l2.vlanTag')}
                  />
                )}
              </div>

              {/* Layer 3 */}
              <div className="space-y-1.5">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                  Layer 3 · IPv4 Packet
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <HeaderFieldCell
                    label="Src IP"
                    value={activeStep.headers.l3.srcIp}
                    changed={changedSet.has('l3.srcIp')}
                  />
                  <HeaderFieldCell
                    label="Dst IP"
                    value={activeStep.headers.l3.dstIp}
                    changed={changedSet.has('l3.dstIp')}
                  />
                  <HeaderFieldCell
                    label="TTL"
                    value={activeStep.headers.l3.ttl}
                    changed={changedSet.has('l3.ttl')}
                  />
                </div>
              </div>

              {/* Layer 4 */}
              <div className="space-y-1.5">
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                  Layer 4 · Protocol & Ports
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <HeaderFieldCell
                    label="Protocol"
                    value={activeStep.headers.l4.protocol}
                    changed={changedSet.has('l4.protocol')}
                  />
                  {activeStep.headers.l4.srcPort || activeStep.headers.l4.dstPort ? (
                    <HeaderFieldCell
                      label="Src Port → Dst Port"
                      value={`${activeStep.headers.l4.srcPort ?? '—'} → ${activeStep.headers.l4.dstPort ?? '—'}`}
                      changed={changedSet.has('l4.srcPort') || changedSet.has('l4.dstPort')}
                    />
                  ) : (
                    <HeaderFieldCell
                      label="Chi tiết"
                      value={activeStep.headers.l4.info ?? '—'}
                      changed={false}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Column 2: Live Device State Tables */}
            <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg)] p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Table2 className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                  <h4 aria-label="Bảng trạng thái thiết bị" className="text-xs sm:text-[13px] font-semibold text-ink">
                    Bảng trạng thái thiết bị
                  </h4>
                </div>
                <span className="font-mono text-[10.5px] text-muted tabular-nums">
                  {activeStep.tables.length} bảng trực tiếp
                </span>
              </div>

              <div className="space-y-2.5">
                {activeStep.tables.map((table) => (
                  <DeviceStateTableCard key={`${activeStep.id}-${table.id}`} table={table} />
                ))}
              </div>

              <div className="flex items-start gap-2 rounded-[10px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-2 text-[11px] text-muted">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]" aria-hidden="true" />
                <span>{scenario.legendNote}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default PacketFlowPlayer;
