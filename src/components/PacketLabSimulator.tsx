import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  HelpCircle,
  MousePointer2,
  Play,
  Plus,
  RotateCcw,
  Scissors,
  X,
  XCircle,
} from 'lucide-react';
import {
  CABLE_META,
  createDefaultPorts,
  evaluateLink,
  getHostPrimaryPort,
  simulatePing,
  type CableType,
  type DeviceKind,
  type PingResult,
  type SimDevice,
  type SimLink,
} from '@/lib/packetEngine';
import { executeDeviceCli } from '@/lib/packetCli';
import { PACKET_SCENARIOS, type PacketScenario } from '@/data/packetScenarios';
import type { DomainId } from '@/data/blueprint';
import PacketInspector, { DeviceGlyph } from './PacketInspector';

type ToolMode = 'select' | CableType | 'delete';
type ScenarioFilter = 'all' | DomainId | 'sandbox';

const CANVAS_W = 820;
const CANVAS_H = 420;

function cloneScenario(s: PacketScenario) {
  return {
    devices: s.devices.map((d) => ({
      ...d,
      ports: d.ports.map((p) => ({ ...p })),
    })),
    links: s.links.map((l) => ({ ...l })),
    autoMdix: s.autoMdixDefault,
  };
}

function quadPoint(
  ax: number,
  ay: number,
  cx: number,
  cy: number,
  bx: number,
  by: number,
  t: number
) {
  const u = 1 - t;
  return {
    x: u * u * ax + 2 * u * t * cx + t * t * bx,
    y: u * u * ay + 2 * u * t * cy + t * t * by,
  };
}

export default function PacketLabSimulator() {
  const [domainFilter, setDomainFilter] = useState<ScenarioFilter>('all');
  const [scenarioId, setScenarioId] = useState<string>(PACKET_SCENARIOS[0].id);
  const scenario = useMemo(
    () => PACKET_SCENARIOS.find((s) => s.id === scenarioId) ?? PACKET_SCENARIOS[0],
    [scenarioId]
  );

  const filteredScenarios = useMemo(
    () =>
      domainFilter === 'all'
        ? PACKET_SCENARIOS
        : PACKET_SCENARIOS.filter((s) => s.domainId === domainFilter),
    [domainFilter]
  );

  const [devices, setDevices] = useState<SimDevice[]>(() => cloneScenario(PACKET_SCENARIOS[0]).devices);
  const [links, setLinks] = useState<SimLink[]>(() => cloneScenario(PACKET_SCENARIOS[0]).links);
  const [autoMdix, setAutoMdix] = useState<boolean>(PACKET_SCENARIOS[0].autoMdixDefault);

  const [tool, setTool] = useState<ToolMode>('straight');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'gui' | 'cli'>('gui');
  const [showHint, setShowHint] = useState(false);

  const [portPickerDeviceId, setPortPickerDeviceId] = useState<string | null>(null);
  const [pendingWire, setPendingWire] = useState<{
    fromDeviceId: string;
    fromPortId: string;
    cable: CableType;
  } | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [pingFromId, setPingFromId] = useState<string>(PACKET_SCENARIOS[0].defaultPing?.fromDeviceId ?? '');
  const [pingTargetIp, setPingTargetIp] = useState<string>(PACKET_SCENARIOS[0].defaultPing?.targetIp ?? '');
  const [pingResult, setPingResult] = useState<PingResult | null>(null);
  const [packetAnim, setPacketAnim] = useState<{
    hops: { x: number; y: number }[];
    ok: boolean;
    progress: number;
  } | null>(null);

  const [cliLogs, setCliLogs] = useState<Record<string, string[]>>({});
  const [cliInput, setCliInput] = useState('');
  const [cliPortCtx, setCliPortCtx] = useState<Record<string, string | null>>({});
  const [justLinkedId, setJustLinkedId] = useState<string | null>(null);
  const snapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerPortSnap = (linkId: string) => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    setJustLinkedId(linkId);
    snapTimerRef.current = setTimeout(() => setJustLinkedId(null), 580);
  };

  useEffect(() => {
    return () => {
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    };
  }, []);

  const clearPingOverlay = () => {
    setPingResult(null);
    setPacketAnim(null);
  };

  const loadScenario = (nextId: string) => {
    const found = PACKET_SCENARIOS.find((s) => s.id === nextId) ?? PACKET_SCENARIOS[0];
    const cloned = cloneScenario(found);
    setScenarioId(found.id);
    setDevices(cloned.devices);
    setLinks(cloned.links);
    setAutoMdix(cloned.autoMdix);
    setSelectedDeviceId(cloned.devices[0]?.id ?? null);
    setSelectedLinkId(null);
    setPortPickerDeviceId(null);
    setPendingWire(null);
    clearPingOverlay();
    setShowHint(false);
    setCliLogs({});
    setCliPortCtx({});
    setPingFromId(
      found.defaultPing?.fromDeviceId ??
        cloned.devices.find((d) => ['pc', 'laptop', 'server'].includes(d.kind))?.id ??
        ''
    );
    setPingTargetIp(found.defaultPing?.targetIp ?? '');
    setTool(found.id === 'sandbox' ? 'select' : 'straight');
  };

  useEffect(() => {
    if (!packetAnim || packetAnim.hops.length < 2) return;
    let raf = 0;
    let clearTimer: ReturnType<typeof setTimeout> | null = null;
    const totalSegments = packetAnim.hops.length - 1;
    const durationMs = Math.max(950, totalSegments * 620);
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / durationMs));
      setPacketAnim((prev) => (prev ? { ...prev, progress: p } : null));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        clearTimer = setTimeout(() => setPacketAnim(null), 700);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, [packetAnim?.hops]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const el = canvasRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;
    return {
      x: Math.max(46, Math.min(CANVAS_W - 46, Math.round(x))),
      y: Math.max(42, Math.min(CANVAS_H - 48, Math.round(y))),
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pos = toCanvasCoords(e.clientX, e.clientY);
    if (pendingWire) setCursorPos(pos);
    if (draggingId) {
      setDevices((prev) =>
        prev.map((d) => (d.id === draggingId ? { ...d, x: pos.x, y: pos.y } : d))
      );
    }
  };

  const handleCanvasPointerUp = () => {
    if (draggingId) setDraggingId(null);
  };

  const isPortOccupied = (deviceId: string, portId: string) =>
    links.some(
      (l) =>
        (l.fromDeviceId === deviceId && l.fromPortId === portId) ||
        (l.toDeviceId === deviceId && l.toPortId === portId)
    );

  const handleDeviceClick = (dev: SimDevice, e: React.MouseEvent) => {
    e.stopPropagation();

    if (tool === 'delete') {
      setDevices((prev) => prev.filter((d) => d.id !== dev.id));
      setLinks((prev) => prev.filter((l) => l.fromDeviceId !== dev.id && l.toDeviceId !== dev.id));
      if (selectedDeviceId === dev.id) setSelectedDeviceId(null);
      if (pingFromId === dev.id) setPingFromId('');
      setCliLogs((prev) => {
        const next = { ...prev };
        delete next[dev.id];
        return next;
      });
      setCliPortCtx((prev) => {
        const next = { ...prev };
        delete next[dev.id];
        return next;
      });
      setPortPickerDeviceId(null);
      setPendingWire(null);
      clearPingOverlay();
      return;
    }

    if (tool === 'select') {
      setSelectedDeviceId(dev.id);
      setSelectedLinkId(null);
      setPortPickerDeviceId(null);
      return;
    }

    if (pendingWire && pendingWire.fromDeviceId === dev.id) {
      setPendingWire(null);
      setPortPickerDeviceId(null);
      return;
    }
    setSelectedDeviceId(dev.id);
    setSelectedLinkId(null);
    setPortPickerDeviceId(dev.id);
  };

  const handlePickPort = (deviceId: string, portId: string) => {
    if (isPortOccupied(deviceId, portId)) return;
    const activeCable: CableType =
      tool === 'straight' || tool === 'crossover' || tool === 'fiber' || tool === 'console'
        ? tool
        : 'straight';

    if (!pendingWire) {
      setPendingWire({ fromDeviceId: deviceId, fromPortId: portId, cable: activeCable });
      setPortPickerDeviceId(null);
      return;
    }

    if (pendingWire.fromDeviceId === deviceId) {
      setPendingWire(null);
      setPortPickerDeviceId(null);
      return;
    }

    const newLink: SimLink = {
      id: `lnk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      cable: pendingWire.cable,
      fromDeviceId: pendingWire.fromDeviceId,
      fromPortId: pendingWire.fromPortId,
      toDeviceId: deviceId,
      toPortId: portId,
    };
    setLinks((prev) => [...prev, newLink]);
    setSelectedLinkId(newLink.id);
    setSelectedDeviceId(null);
    setPendingWire(null);
    setPortPickerDeviceId(null);
    clearPingOverlay();
    triggerPortSnap(newLink.id);
  };

  const handleRemoveLink = (linkId: string) => {
    setLinks((prev) => prev.filter((l) => l.id !== linkId));
    if (selectedLinkId === linkId) setSelectedLinkId(null);
    clearPingOverlay();
  };

  const handleSwapLinkCable = (linkId: string, cable: CableType) => {
    setLinks((prev) => prev.map((l) => (l.id === linkId ? { ...l, cable } : l)));
    clearPingOverlay();
    triggerPortSnap(linkId);
  };

  const handleLinkClick = (linkId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tool === 'delete') {
      handleRemoveLink(linkId);
      return;
    }
    setSelectedLinkId(linkId);
    setSelectedDeviceId(null);
    setPortPickerDeviceId(null);
  };

  const addDevice = (kind: DeviceKind) => {
    const labelMap: Record<DeviceKind, string> = {
      pc: 'PC',
      laptop: 'Laptop',
      server: 'Server',
      switch: 'SW',
      router: 'R',
      ap: 'AP',
    };
    const count = devices.filter((d) => d.kind === kind).length + 1;
    const id = `${kind}-${Date.now().toString(36)}`;
    const offset = (devices.length % 5) * 32;
    const newDev: SimDevice = {
      id,
      name: `${labelMap[kind]}-${count}`,
      kind,
      x: Math.min(CANVAS_W - 90, 140 + offset * 2),
      y: Math.min(CANVAS_H - 80, 120 + (devices.length % 3) * 95),
      gateway: '',
      ports: createDefaultPorts(kind),
    };
    setDevices((prev) => [...prev, newDev]);
    setSelectedDeviceId(id);
    setSelectedLinkId(null);
    setTool('select');
  };

  const runPingAnimation = (res: PingResult) => {
    setPingResult(res);
    const coords = res.hops
      .map((id) => devices.find((d) => d.id === id))
      .filter(Boolean)
      .map((d) => ({ x: d!.x, y: d!.y }));
    if (coords.length >= 2) {
      const animPath = res.ok ? [...coords, ...coords.slice(0, -1).reverse()] : coords;
      setPacketAnim({ hops: animPath, ok: res.ok, progress: 0 });
    }
  };

  const handleRunPing = () => {
    const res = simulatePing(pingFromId, pingTargetIp, devices, links, autoMdix);
    runPingAnimation(res);
  };

  const updateDevice = (devId: string, updater: (d: SimDevice) => SimDevice) => {
    setDevices((prev) => prev.map((d) => (d.id === devId ? updater(d) : d)));
    clearPingOverlay();
  };

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId) ?? null;
  const selectedLink = links.find((l) => l.id === selectedLinkId) ?? null;
  const selectedLinkEval = selectedLink ? evaluateLink(selectedLink, devices, autoMdix) : null;

  const handleRunCli = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDevice || !cliInput.trim()) return;
    const raw = cliInput.trim();
    setCliInput('');

    if (raw.toLowerCase() === 'clear' || raw.toLowerCase() === 'cls') {
      setCliLogs((prev) => ({ ...prev, [selectedDevice.id]: [] }));
      return;
    }

    const curPort = cliPortCtx[selectedDevice.id] ?? null;
    const shortHost = selectedDevice.name.split(/\s+/)[0];
    const promptPrefix =
      selectedDevice.kind === 'router' || selectedDevice.kind === 'switch'
        ? `${shortHost}${curPort ? '(config-if)' : ''}#`
        : 'C:\\Users\\Admin>';

    const res = executeDeviceCli(raw, selectedDevice, devices, links, autoMdix, curPort);
    if (res.nextDevices) {
      setDevices(res.nextDevices);
      clearPingOverlay();
    }
    if (res.nextContextPortId !== undefined) {
      setCliPortCtx((prev) => ({ ...prev, [selectedDevice.id]: res.nextContextPortId! }));
    }
    if (res.pingTriggered) {
      runPingAnimation(res.pingTriggered);
    }

    setCliLogs((prev) => ({
      ...prev,
      [selectedDevice.id]: [...(prev[selectedDevice.id] ?? []), `${promptPrefix}${raw}`, ...res.output],
    }));
  };

  const hostDevices = devices.filter((d) => ['pc', 'laptop', 'server'].includes(d.kind));
  const ipChoices = useMemo(() => {
    const list: { label: string; ip: string }[] = [];
    devices.forEach((d) => {
      d.ports.forEach((p) => {
        if (p.ip && p.ip.trim()) list.push({ label: `${d.name} (${p.ip})`, ip: p.ip.trim() });
      });
    });
    return list;
  }, [devices]);

  const goalStates = useMemo(
    () =>
      scenario.goals.map((g) => ({
        ...g,
        passed: g.check(devices, links, autoMdix),
      })),
    [scenario, devices, links, autoMdix]
  );

  const allGoalsPassed = goalStates.length > 0 && goalStates.every((g) => g.passed);

  // Group parallel links between the same pair of devices so multi-cable bundles (EtherChannel) never overlap
  const parallelGroupMap = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const lnk of links) {
      const key =
        lnk.fromDeviceId < lnk.toDeviceId
          ? `${lnk.fromDeviceId}:${lnk.toDeviceId}`
          : `${lnk.toDeviceId}:${lnk.fromDeviceId}`;
      map.set(key, [...(map.get(key) ?? []), lnk.id]);
    }
    return map;
  }, [links]);

  const packetDot = useMemo(() => {
    if (!packetAnim || packetAnim.hops.length < 2) return null;
    const segs = packetAnim.hops.length - 1;
    const clampedProgress = Math.max(0, Math.min(1, packetAnim.progress));
    const scaled = clampedProgress * segs;
    const idx = Math.max(0, Math.min(segs - 1, Math.floor(scaled)));
    const localT = scaled - idx;
    const a = packetAnim.hops[idx];
    const b = packetAnim.hops[idx + 1];
    if (!a || !b) return null;
    return {
      x: a.x + (b.x - a.x) * localT,
      y: a.y + (b.y - a.y) * localT,
      ok: packetAnim.ok,
    };
  }, [packetAnim]);

  const activeCableDesc =
    tool === 'straight' || tool === 'crossover' || tool === 'fiber' || tool === 'console'
      ? CABLE_META[tool].desc
      : tool === 'delete'
        ? 'Bấm vào dây cáp hoặc thiết bị để tháo / xóa khỏi sơ đồ.'
        : 'Kéo thả thiết bị để sắp xếp sơ đồ, hoặc bấm vào thiết bị / dây mạng để cấu hình cổng, IP, VLAN, CLI.';

  return (
    <div id="simulator" className="space-y-5">
      {/* 1. Domain Filter + Scenario Selector Bar */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Tất cả (${PACKET_SCENARIOS.length})` },
              { id: 'stage-0', label: 'GĐ 0' },
              { id: 'domain-1', label: 'Domain 1' },
              { id: 'domain-2', label: 'Domain 2' },
              { id: 'domain-3', label: 'Domain 3' },
              { id: 'domain-4', label: 'Domain 4' },
              { id: 'domain-5', label: 'Domain 5' },
              { id: 'sandbox', label: 'Tự do' },
            ] as { id: ScenarioFilter; label: string }[]
          ).map((f) => {
            const active = domainFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setDomainFilter(f.id);
                  const first =
                    f.id === 'all'
                      ? PACKET_SCENARIOS[0]
                      : PACKET_SCENARIOS.find((s) => s.domainId === f.id);
                  if (first && first.id !== scenarioId && f.id !== 'all') {
                    loadScenario(first.id);
                  }
                }}
                className={`h-8 rounded-[8px] border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-blue)]/50 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                    : 'border-[var(--hairline)] bg-[var(--control-soft)] text-muted hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filteredScenarios.map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => loadScenario(sc.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-[9px] border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
                    : 'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:bg-[var(--control-hover)]'
                }`}
              >
                <span className="font-mono text-[11px]">{sc.badge}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scenario Brief + Auto-Verified Goals */}
      <div className="rbp-shell">
        <div className="rbp-inner p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-semibold tracking-[-0.02em] text-ink">
                  {scenario.title}
                </h2>
                {allGoalsPassed && (
                  <span className="ccna-badge-pop inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-[var(--status-ok-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-ok)]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Hoàn thành kịch bản!
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-muted">{scenario.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="rbp-btn-secondary h-8 rounded-[9px] px-3 text-xs"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                {showHint ? 'Ẩn gợi ý' : 'Gợi ý cách nối'}
              </button>
              <button
                type="button"
                onClick={() => loadScenario(scenarioId)}
                className="rbp-btn-secondary h-8 rounded-[9px] px-3 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Đặt lại
              </button>
            </div>
          </div>

          {showHint && (
            <div className="rounded-[12px] border border-blue-500/30 bg-[var(--accent-blue-soft)] px-3.5 py-2.5 text-xs text-ink">
              <strong className="text-[var(--accent-blue)]">Hướng dẫn nhanh: </strong>
              {scenario.hint}
            </div>
          )}

          {goalStates.length > 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {goalStates.map((g) => (
                <div
                  key={g.id}
                  className={`flex items-center gap-2 rounded-[10px] border px-3 py-2 text-xs transition-colors ${
                    g.passed
                      ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-ink'
                      : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-muted'
                  }`}
                >
                  {g.passed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-ok)]" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted/60" />
                  )}
                  <span>{g.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Main Interactive Packet Tracer Workspace (Canvas + Inspector) */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px] xl:items-start">
        <div className="rbp-shell-lg min-w-0">
          <div className="rbp-inner-lg overflow-hidden">
            {/* Cable & Tool Toolbar */}
            <div className="border-b border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTool('select');
                      setPendingWire(null);
                      setPortPickerDeviceId(null);
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      tool === 'select'
                        ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
                        : 'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:bg-[var(--control-hover)]'
                    }`}
                  >
                    <MousePointer2 className="h-3.5 w-3.5" /> Chọn / Kéo
                  </button>

                  {(['straight', 'crossover', 'fiber', 'console'] as CableType[]).map((c) => {
                    const meta = CABLE_META[c];
                    const active = tool === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setTool(c);
                          setPendingWire(null);
                          setPortPickerDeviceId(null);
                        }}
                        title={meta.desc}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                            : 'border-[var(--hairline)] bg-[var(--bg)] text-ink hover:bg-[var(--control-hover)]'
                        }`}
                      >
                        <span
                          className="inline-block h-0.5 w-4 rounded-full"
                          style={{
                            backgroundColor: meta.dashed ? 'transparent' : meta.color,
                            borderTop: meta.dashed ? `2px dashed ${meta.color}` : 'none',
                          }}
                        />
                        <span>{meta.shortLabel}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setTool('delete');
                      setPendingWire(null);
                      setPortPickerDeviceId(null);
                    }}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-[8px] border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      tool === 'delete'
                        ? 'border-rose-500/50 bg-[var(--status-err-soft)] text-[var(--status-err)]'
                        : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                    }`}
                  >
                    <Scissors className="h-3.5 w-3.5" /> Tháo / Xóa
                  </button>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoMdix}
                    onChange={(e) => {
                      setAutoMdix(e.target.checked);
                      clearPingOverlay();
                    }}
                    className="h-3.5 w-3.5 accent-[var(--accent-blue)] cursor-pointer"
                  />
                  <span>Auto-MDIX</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                <span>
                  {pendingWire ? (
                    <strong className="text-[var(--accent-blue)]">
                      Đang kéo {CABLE_META[pendingWire.cable].shortLabel} từ{' '}
                      {devices.find((d) => d.id === pendingWire.fromDeviceId)?.name} ({pendingWire.fromPortId}) → bấm vào thiết bị đích để cắm đầu còn lại!
                    </strong>
                  ) : (
                    activeCableDesc
                  )}
                </span>
                {pendingWire && (
                  <button
                    type="button"
                    onClick={() => setPendingWire(null)}
                    className="text-xs font-medium text-[var(--status-err)] hover:underline cursor-pointer"
                  >
                    Hủy nối dây
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Dot-Grid Topology Canvas */}
            <div
              ref={canvasRef}
              data-cursor-passthrough="true"
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onClick={() => {
                setPortPickerDeviceId(null);
                if (tool === 'select') setSelectedLinkId(null);
              }}
              className="relative w-full aspect-[820/420] min-h-[340px] select-none overflow-hidden bg-[var(--bg)]"
              style={{
                backgroundImage: 'radial-gradient(var(--hairline-strong) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            >
              <svg viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`} className="absolute inset-0 h-full w-full">
                {links.map((lnk) => {
                  const devA = devices.find((d) => d.id === lnk.fromDeviceId);
                  const devB = devices.find((d) => d.id === lnk.toDeviceId);
                  if (!devA || !devB) return null;
                  const ev = evaluateLink(lnk, devices, autoMdix);
                  const meta = CABLE_META[lnk.cable];
                  const isSelected = selectedLinkId === lnk.id;
                  const isPingHighlighted = pingResult?.linkIds.includes(lnk.id);

                  const pairKey =
                    lnk.fromDeviceId < lnk.toDeviceId
                      ? `${lnk.fromDeviceId}:${lnk.toDeviceId}`
                      : `${lnk.toDeviceId}:${lnk.fromDeviceId}`;
                  const siblings = parallelGroupMap.get(pairKey) ?? [lnk.id];
                  const idxInPair = siblings.indexOf(lnk.id);

                  const dx = devB.x - devA.x;
                  const dy = devB.y - devA.y;
                  const dist = Math.hypot(dx, dy) || 1;
                  const nx = -dy / dist;
                  const ny = dx / dist;
                  const midX = (devA.x + devB.x) / 2;
                  const midY = (devA.y + devB.y) / 2;

                  // Separate parallel cables (EtherChannel) symmetrically along normal vector
                  let cx = midX;
                  let cy = midY;
                  if (siblings.length > 1) {
                    const spread = (idxInPair - (siblings.length - 1) / 2) * 44;
                    cx = midX + nx * spread;
                    cy = midY + ny * spread;
                  } else if (lnk.cable === 'console') {
                    cy = midY - 38;
                  }

                  const isCurved = cx !== midX || cy !== midY;
                  const pathD = isCurved
                    ? `M ${devA.x} ${devA.y} Q ${cx} ${cy} ${devB.x} ${devB.y}`
                    : `M ${devA.x} ${devA.y} L ${devB.x} ${devB.y}`;

                  const ledA = isCurved
                    ? quadPoint(devA.x, devA.y, cx, cy, devB.x, devB.y, 0.24)
                    : { x: devA.x + dx * 0.22, y: devA.y + dy * 0.22 };
                  const ledB = isCurved
                    ? quadPoint(devA.x, devA.y, cx, cy, devB.x, devB.y, 0.76)
                    : { x: devA.x + dx * 0.78, y: devA.y + dy * 0.78 };

                  const labelOffsetY = siblings.length > 1 && idxInPair > 0 ? 15 : -9;

                  const ledColor =
                    ev.status === 'up'
                      ? '#10b981'
                      : ev.status === 'duplex-warn'
                        ? '#f59e0b'
                        : ev.status === 'console-ok'
                          ? '#38bdf8'
                          : '#ef4444';

                  const strokeColor =
                    ev.status === 'cable-error'
                      ? '#ef4444'
                      : ev.status === 'duplex-warn'
                        ? '#f59e0b'
                        : isPingHighlighted
                          ? pingResult?.ok
                            ? '#10b981'
                            : '#ef4444'
                          : meta.color;

                  return (
                    <g key={lnk.id} onClick={(e) => handleLinkClick(lnk.id, e)} className="cursor-pointer">
                      <path d={pathD} fill="none" stroke="transparent" strokeWidth="18" />
                      <path
                        d={pathD}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={isSelected || isPingHighlighted ? 4 : 2.6}
                        strokeDasharray={meta.dashed ? '7 5' : undefined}
                        strokeLinecap="round"
                      />
                      {ev.status === 'up' && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={lnk.cable === 'fiber' ? '#22d3ee' : '#34d399'}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          className="ccna-cable-pulse"
                          opacity="0.88"
                        />
                      )}
                      {ev.status === 'duplex-warn' && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          className="ccna-cable-pulse--warn"
                          opacity="0.95"
                        />
                      )}
                      {justLinkedId === lnk.id && (
                        <>
                          <circle cx={ledA.x} cy={ledA.y} r="7" fill="none" stroke={ledColor} strokeWidth="2" className="ccna-port-snap-ring" />
                          <circle cx={ledB.x} cy={ledB.y} r="7" fill="none" stroke={ledColor} strokeWidth="2" className="ccna-port-snap-ring" />
                        </>
                      )}
                      <circle cx={ledA.x} cy={ledA.y} r="5.5" fill={ledColor} stroke="var(--bg)" strokeWidth="1.5" />
                      <circle cx={ledB.x} cy={ledB.y} r="5.5" fill={ledColor} stroke="var(--bg)" strokeWidth="1.5" />
                      <text
                        x={ledA.x}
                        y={ledA.y + labelOffsetY}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                        fill="var(--fg-muted)"
                      >
                        {lnk.fromPortId}
                      </text>
                      <text
                        x={ledB.x}
                        y={ledB.y + labelOffsetY}
                        textAnchor="middle"
                        fontSize="9.5"
                        fontFamily="JetBrains Mono, monospace"
                        fill="var(--fg-muted)"
                      >
                        {lnk.toPortId}
                      </text>
                    </g>
                  );
                })}

                {pendingWire && cursorPos && (() => {
                  const src = devices.find((d) => d.id === pendingWire.fromDeviceId);
                  if (!src) return null;
                  return (
                    <line
                      x1={src.x}
                      y1={src.y}
                      x2={cursorPos.x}
                      y2={cursorPos.y}
                      stroke={CABLE_META[pendingWire.cable].color}
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                      opacity="0.85"
                    />
                  );
                })()}

                {packetDot && (
                  <g>
                    <circle
                      cx={packetDot.x}
                      cy={packetDot.y}
                      r="12"
                      fill={packetDot.ok ? '#10b981' : '#ef4444'}
                      opacity="0.24"
                    />
                    <circle
                      cx={packetDot.x}
                      cy={packetDot.y}
                      r="6.5"
                      fill={packetDot.ok ? '#10b981' : '#ef4444'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                )}
              </svg>

              {/* Interactive HTML Device Nodes */}
              {devices.map((dev) => {
                const isSelected = selectedDeviceId === dev.id;
                const isSourceWiring = pendingWire?.fromDeviceId === dev.id;
                const primaryPort = getHostPrimaryPort(dev);
                const routerIps =
                  dev.kind === 'router'
                    ? dev.ports
                        .filter((p) => p.ip)
                        .map((p) => `${p.id}: ${p.ip}`)
                        .slice(0, 2)
                    : [];

                const badgeBg =
                  dev.kind === 'router'
                    ? 'border-blue-500/40 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                    : dev.kind === 'switch'
                      ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                      : dev.kind === 'server'
                        ? 'border-amber-500/40 bg-[var(--status-warn-soft)] text-[var(--status-warn)]'
                        : 'border-[var(--hairline-strong)] bg-[var(--shell-bg)] text-ink';

                return (
                  <div
                    key={dev.id}
                    style={{
                      left: `${(dev.x / CANVAS_W) * 100}%`,
                      top: `${(dev.y / CANVAS_H) * 100}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                  >
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        if (tool === 'select') {
                          e.stopPropagation();
                          setDraggingId(dev.id);
                        }
                      }}
                      onClick={(e) => handleDeviceClick(dev, e)}
                      className={`group flex flex-col items-center gap-1 rounded-[14px] p-1.5 transition-transform cursor-pointer ${
                        isSelected || isSourceWiring
                          ? 'ring-2 ring-[var(--accent-blue)] bg-[var(--bg)]/90 shadow-md scale-[1.03]'
                          : 'hover:scale-[1.03]'
                      }`}
                    >
                      <div className={`flex h-12 w-12 items-center justify-center rounded-[12px] border shadow-xs ${badgeBg}`}>
                        <DeviceGlyph kind={dev.kind} className="h-6 w-6" />
                      </div>
                      <span className="rounded-md bg-[var(--bg)]/92 px-1.5 py-0.5 text-[11px] font-semibold text-ink whitespace-nowrap border border-[var(--hairline)]">
                        {dev.name}
                      </span>
                      {primaryPort?.ip && dev.kind !== 'router' && (
                        <span className="rounded bg-[var(--shell-bg)] px-1.5 py-0.5 font-mono text-[9.5px] text-muted whitespace-nowrap">
                          {primaryPort.ip}
                        </span>
                      )}
                      {routerIps.length > 0 && (
                        <span className="rounded bg-[var(--shell-bg)] px-1.5 py-0.5 font-mono text-[9px] text-muted whitespace-nowrap">
                          {routerIps.join(' · ')}
                        </span>
                      )}
                    </button>

                    {portPickerDeviceId === dev.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute left-1/2 top-full z-40 mt-1.5 w-52 -translate-x-1/2 rounded-[14px] border border-[var(--hairline-strong)] bg-[var(--bg)] p-2 shadow-xl space-y-1"
                      >
                        <div className="flex items-center justify-between px-1.5 pb-1 border-b border-[var(--hairline)]">
                          <span className="text-[11px] font-semibold text-ink">
                            Chọn cổng trên {dev.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => setPortPickerDeviceId(null)}
                            className="text-muted hover:text-ink cursor-pointer"
                            aria-label="Đóng chọn cổng"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {dev.ports.map((p) => {
                          const busy = isPortOccupied(dev.id, p.id);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              disabled={busy}
                              onClick={() => handlePickPort(dev.id, p.id)}
                              className={`w-full flex items-center justify-between rounded-[8px] px-2 py-1.5 text-left font-mono text-[11px] transition-colors ${
                                busy
                                  ? 'opacity-45 cursor-not-allowed text-muted'
                                  : 'hover:bg-[var(--accent-blue-soft)] hover:text-[var(--accent-blue)] text-ink cursor-pointer'
                              }`}
                            >
                              <span className="flex items-center gap-1.5">
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    busy
                                      ? 'bg-muted'
                                      : !p.adminUp
                                        ? 'bg-rose-500'
                                        : p.media === 'sfp'
                                          ? 'bg-cyan-400'
                                          : p.media === 'console' || p.media === 'rs232'
                                            ? 'bg-sky-400'
                                            : 'bg-emerald-500'
                                  }`}
                                />
                                {p.name}
                              </span>
                              <span className="text-[10px] text-muted">
                                {busy ? 'Đã cắm' : !p.adminUp ? 'shut' : p.mode === 'trunk' ? 'Trunk' : p.vlan ? `V${p.vlan}` : p.media.toUpperCase()}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pointer-events-none absolute bottom-2.5 left-3 flex flex-wrap items-center gap-3 rounded-lg border border-[var(--hairline)] bg-[var(--bg)]/88 px-2.5 py-1 text-[10px] text-muted backdrop-blur-sm">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> Link UP
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> Duplex Mismatch
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-rose-500" /> Lỗi cáp / Shutdown
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-sky-400" /> Console CLI
                </span>
              </div>
            </div>

            {/* Bottom Device Dock + Quick Ping Bar */}
            <div className="border-t border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-3 space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted mr-1">
                  Thêm thiết bị:
                </span>
                {(
                  [
                    { kind: 'pc', label: 'PC' },
                    { kind: 'laptop', label: 'Laptop' },
                    { kind: 'server', label: 'Server' },
                    { kind: 'switch', label: 'Switch' },
                    { kind: 'router', label: 'Router' },
                    { kind: 'ap', label: 'AP Wi-Fi' },
                  ] as { kind: DeviceKind; label: string }[]
                ).map((item) => (
                  <button
                    key={item.kind}
                    type="button"
                    onClick={() => addDevice(item.kind)}
                    className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2 text-[11px] font-medium text-ink transition-colors hover:border-[var(--hairline-strong)] hover:bg-[var(--control-hover)] cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-[var(--accent-blue)]" />
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)] p-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink shrink-0">
                  <Play className="h-3.5 w-3.5 text-[var(--accent-blue)]" /> Ping thử:
                </span>
                <select
                  aria-label="Chọn máy nguồn ping"
                  value={pingFromId}
                  onChange={(e) => setPingFromId(e.target.value)}
                  className="h-8 rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 text-xs text-ink"
                >
                  <option value="">-- Chọn máy nguồn --</option>
                  {hostDevices.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({getHostPrimaryPort(h)?.ip || 'chưa IP'})
                    </option>
                  ))}
                </select>
                <span className="text-xs text-muted">→</span>
                <input
                  type="text"
                  value={pingTargetIp}
                  onChange={(e) => setPingTargetIp(e.target.value)}
                  list="sim-ip-targets"
                  aria-label="Địa chỉ IP đích để Ping"
                  aria-controls="sim-ip-targets"
                  aria-expanded={false}
                  placeholder="Nhập IP đích (vd 192.168.10.12)"
                  className="h-8 min-w-[165px] flex-1 rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 font-mono text-xs text-ink"
                />
                <datalist id="sim-ip-targets">
                  {ipChoices.map((c, idx) => (
                    <option key={idx} value={c.ip}>
                      {c.label}
                    </option>
                  ))}
                </datalist>
                <button
                  type="button"
                  onClick={handleRunPing}
                  className="rbp-btn-primary h-8 rounded-[8px] px-3.5 text-xs"
                >
                  Chạy Ping
                </button>
              </div>

              {pingResult && (
                <div
                  className={`rounded-[12px] border p-3 text-xs space-y-1.5 ${
                    pingResult.ok
                      ? 'border-emerald-500/35 bg-[var(--status-ok-soft)]'
                      : 'border-rose-500/35 bg-[var(--status-err-soft)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold text-ink">
                    <span className="inline-flex items-center gap-1.5">
                      {pingResult.ok ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--status-ok)]" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[var(--status-err)]" />
                      )}
                      {pingResult.summary}
                    </span>
                    <button
                      type="button"
                      onClick={clearPingOverlay}
                      className="text-muted hover:text-ink cursor-pointer"
                      aria-label="Đóng kết quả ping"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <ol className="space-y-1 pl-1 font-mono text-[11px] text-ink/90">
                    {pingResult.trace.map((t) => (
                      <li key={t.step} className="flex items-start gap-1.5">
                        <span className="font-semibold text-[var(--accent-blue)]">[{t.step}]</span>
                        <span>
                          <strong>{t.device}:</strong> {t.message}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Split Inspector Component */}
        <PacketInspector
          devices={devices}
          links={links}
          autoMdix={autoMdix}
          selectedDevice={selectedDevice}
          selectedLink={selectedLink}
          selectedLinkEval={selectedLinkEval}
          inspectorTab={inspectorTab}
          setInspectorTab={setInspectorTab}
          onRemoveLink={handleRemoveLink}
          onSwapLinkCable={handleSwapLinkCable}
          onUpdateDevice={updateDevice}
          cliLogs={cliLogs}
          cliPrompt={
            selectedDevice
              ? selectedDevice.kind === 'router' || selectedDevice.kind === 'switch'
                ? `${selectedDevice.name.split(/\s+/)[0]}${cliPortCtx[selectedDevice.id] ? '(config-if)' : ''}#`
                : 'C:\\Users\\Admin>'
              : undefined
          }
          cliInput={cliInput}
          setCliInput={setCliInput}
          onRunCli={handleRunCli}
          pingTargetIp={pingTargetIp}
        />
      </div>
    </div>
  );
}
