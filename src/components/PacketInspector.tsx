import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Cable,
  ChevronDown,
  Laptop,
  Maximize2,
  Minimize2,
  Monitor,
  Router as RouterIcon,
  Server,
  Sliders,
  Terminal,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  CABLE_META,
  evaluateLink,
  getHostPrimaryPort,
  type CableType,
  type DeviceKind,
  type LinkEvaluation,
  type SimDevice,
  type SimLink,
} from '@/lib/packetEngine';
import {
  formatIosPrompt,
  getCliCompletions,
  type CliMode,
  type CliSessionState,
} from '@/lib/packetCli';

export function DeviceGlyph({ kind, className = 'h-6 w-6' }: { kind: DeviceKind; className?: string }) {
  switch (kind) {
    case 'pc':
      return <Monitor className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'server':
      return <Server className={className} />;
    case 'router':
      return <RouterIcon className={className} />;
    case 'ap':
      return <Wifi className={className} />;
    case 'switch':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="2" y="6" width="20" height="12" rx="2.5" />
          <path d="M6 10h6m-2-2 2 2-2 2M18 14h-6m2-2-2 2 2 2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

interface CliRefGroup {
  title: string;
  badge: string;
  commands: { cmd: string; desc: string }[];
}

function getCliReferenceGroups(device: SimDevice): CliRefGroup[] {
  if (device.kind === 'pc' || device.kind === 'laptop' || device.kind === 'server') {
    return [
      {
        title: 'Windows Command Prompt',
        badge: 'C:\\>',
        commands: [
          { cmd: 'ipconfig', desc: 'Xem IPv4, Subnet Mask, Default Gateway' },
          { cmd: 'ipconfig /all', desc: 'Xem thông tin card mạng đầy đủ' },
          { cmd: 'arp -a', desc: 'Xem bảng ánh xạ IP → MAC (ARP cache)' },
          { cmd: 'ping <ip>', desc: 'Gửi 4 gói ICMP Echo Request tới đích' },
          { cmd: 'tracert <ip>', desc: 'Dò đường từng chặng Layer 3 tới đích' },
          { cmd: 'cls', desc: 'Xóa sạch màn hình terminal' },
        ],
      },
    ];
  }

  const isSwitch = device.kind === 'switch';
  const isRouter = device.kind === 'router';

  return [
    {
      title: 'User EXEC Mode',
      badge: '>',
      commands: [
        { cmd: 'enable', desc: 'Chuyển sang Privileged EXEC (#)' },
        { cmd: 'show ip interface brief', desc: 'Tóm tắt trạng thái up/down & IP các cổng' },
        { cmd: 'show ip route', desc: 'Xem bảng định tuyến IPv4 (C, L, S, O)' },
        { cmd: 'show arp', desc: 'Xem bảng ánh xạ IP ↔ MAC thực tế' },
        ...(isSwitch
          ? [
              { cmd: 'show mac address-table', desc: 'Xem bảng địa chỉ MAC động theo VLAN' },
              { cmd: 'show vlan brief', desc: 'Xem danh sách VLAN & cổng Access' },
              { cmd: 'show interfaces trunk', desc: 'Xem các cổng Trunk 802.1Q' },
            ]
          : []),
        ...(isRouter ? [{ cmd: 'show standby brief', desc: 'Xem trạng thái HSRP Active / Standby' }] : []),
        { cmd: 'ping <ip>', desc: 'Ping 5 gói ICMP từ thiết bị mạng' },
      ],
    },
    {
      title: 'Privileged EXEC Mode',
      badge: '#',
      commands: [
        { cmd: 'configure terminal', desc: 'Vào chế độ Global Configuration (conf t)' },
        { cmd: 'show running-config', desc: 'Xem toàn bộ cấu hình đang chạy trên RAM' },
        { cmd: 'copy running-config startup-config', desc: 'Lưu cấu hình vào NVRAM (hoặc wr)' },
        { cmd: 'disable', desc: 'Quay về User EXEC (>)' },
      ],
    },
    {
      title: 'Global Config Mode',
      badge: '(config)#',
      commands: [
        { cmd: isSwitch ? 'interface fa0/24' : 'interface gi0/0', desc: 'Vào chế độ cấu hình cổng cụ thể' },
        { cmd: 'hostname <tên>', desc: 'Đổi tên thiết bị (Hostname)' },
        { cmd: 'do show ip interface brief', desc: 'Chạy nhanh lệnh show mà không cần thoát mode' },
        { cmd: 'exit / end', desc: 'Thoát 1 tầng hoặc nhảy thẳng về # (Ctrl+Z)' },
      ],
    },
    {
      title: 'Interface Config Mode',
      badge: '(config-if)#',
      commands: [
        { cmd: 'no shutdown', desc: 'Bật cổng vật lý (administratively up)' },
        { cmd: 'shutdown', desc: 'Tắt cổng hành chính (administratively down)' },
        ...(isRouter ? [{ cmd: 'ip address <ip> <mask>', desc: 'Đặt IPv4 và Subnet Mask cho cổng' }] : []),
        ...(isSwitch
          ? [
              { cmd: 'switchport mode trunk', desc: 'Đặt cổng làm 802.1Q Trunk' },
              { cmd: 'switchport mode access', desc: 'Đặt cổng làm Access' },
              { cmd: 'switchport access vlan <id>', desc: 'Gán Access VLAN (vd: 10, 20, 99)' },
              { cmd: 'switchport port-security', desc: 'Bật Layer-2 Port Security (no để tắt)' },
            ]
          : []),
        { cmd: 'duplex auto | full | half', desc: 'Cấu hình chế độ song công' },
        { cmd: 'exit / end', desc: 'Quay về (config)# hoặc về thẳng # (Ctrl+Z)' },
      ],
    },
  ];
}

interface Props {
  devices: SimDevice[];
  links: SimLink[];
  autoMdix: boolean;
  selectedDevice: SimDevice | null;
  selectedLink: SimLink | null;
  selectedLinkEval: LinkEvaluation | null;
  inspectorTab: 'gui' | 'cli';
  setInspectorTab: (tab: 'gui' | 'cli') => void;
  onRemoveLink: (linkId: string) => void;
  onSwapLinkCable: (linkId: string, cable: CableType) => void;
  onUpdateDevice: (devId: string, updater: (d: SimDevice) => SimDevice, undoGroup?: string) => void;
  cliLogs: Record<string, string[]>;
  cliSession: CliSessionState;
  cliPrompt?: string;
  cliInput: string;
  setCliInput: (val: string) => void;
  onRunCli: (e: React.FormEvent) => void;
  onRunCliDirect: (rawCmd: string) => void;
  onAppendCliLog: (deviceId: string, lines: string[]) => void;
  pingTargetIp: string;
}

const MODE_LABELS: Record<CliMode, string> = {
  user: 'User EXEC (>)',
  priv: 'Privileged EXEC (#)',
  config: 'Global Config',
  'config-if': 'Interface Config',
};

export default function PacketInspector({
  devices,
  links,
  autoMdix,
  selectedDevice,
  selectedLink,
  selectedLinkEval,
  inspectorTab,
  setInspectorTab,
  onRemoveLink,
  onSwapLinkCable,
  onUpdateDevice,
  cliLogs,
  cliSession,
  cliPrompt,
  cliInput,
  setCliInput,
  onRunCli,
  onRunCliDirect,
  onAppendCliLog,
  pingTargetIp,
}: Props) {
  const [expandedCli, setExpandedCli] = useState(false);
  const [showCliRef, setShowCliRef] = useState(false);
  const [cmdHistory, setCmdHistory] = useState<Record<string, string[]>>({});
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [tabCandidates, setTabCandidates] = useState<string[]>([]);
  const cliPreRef = useRef<HTMLPreElement>(null);

  const selectedDeviceId = selectedDevice?.id ?? '';
  const currentLogs = selectedDevice ? cliLogs[selectedDevice.id] ?? [] : [];

  useEffect(() => {
    setHistoryCursor(-1);
    setTabCandidates([]);
  }, [selectedDeviceId]);

  useEffect(() => {
    const el = cliPreRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [currentLogs.length, expandedCli, inspectorTab]);

  const effectivePrompt = useMemo(() => {
    if (!selectedDevice) return '';
    return cliPrompt || formatIosPrompt(selectedDevice, cliSession);
  }, [selectedDevice, cliPrompt, cliSession]);

  const quickCommands = useMemo(() => {
    if (!selectedDevice) return [];
    if (selectedDevice.kind === 'pc' || selectedDevice.kind === 'laptop' || selectedDevice.kind === 'server') {
      return [
        'ipconfig',
        'arp -a',
        `ping ${pingTargetIp || '192.168.10.1'}`,
        `tracert ${pingTargetIp || '192.168.10.1'}`,
      ];
    }

    const isSwitch = selectedDevice.kind === 'switch';
    const dataPorts = selectedDevice.ports.filter((p) => p.media === 'rj45' || p.media === 'sfp');
    const firstPort = dataPorts[0]?.id ?? (isSwitch ? 'fa0/1' : 'gi0/0');
    const lastPort = dataPorts[dataPorts.length - 1]?.id;

    switch (cliSession.mode) {
      case 'user':
        return [
          'enable',
          'show ip int br',
          ...(isSwitch ? ['show mac address-table', 'show vlan brief'] : ['show ip route']),
          'show arp',
        ];
      case 'priv':
        return [
          'conf t',
          'show ip int br',
          ...(isSwitch ? ['show mac address-table', 'show vlan brief'] : ['show ip route']),
          'show arp',
          'show run',
          'disable',
        ];
      case 'config':
        return [
          `interface ${firstPort}`,
          ...(lastPort && lastPort !== firstPort ? [`interface ${lastPort}`] : []),
          'do show ip int br',
          'exit',
          'end',
        ];
      case 'config-if':
        return isSwitch
          ? ['switchport mode trunk', 'switchport access vlan 10', 'switchport port-security', 'duplex auto', 'no shutdown', 'exit', 'end']
          : ['no shutdown', 'shutdown', 'duplex auto', 'do show ip int br', 'exit', 'end'];
    }
  }, [selectedDevice, cliSession.mode, pingTargetIp]);

  const refGroups = useMemo(
    () => (selectedDevice ? getCliReferenceGroups(selectedDevice) : []),
    [selectedDevice]
  );

  const handleCliFormSubmit = (e: React.FormEvent) => {
    const trimmed = cliInput.trim();
    if (selectedDevice && trimmed) {
      setCmdHistory((prev) => {
        const list = prev[selectedDevice.id] ?? [];
        const next = list[list.length - 1] === trimmed ? list : [...list, trimmed].slice(-50);
        return { ...prev, [selectedDevice.id]: next };
      });
    }
    setHistoryCursor(-1);
    setTabCandidates([]);
    onRunCli(e);
  };

  const handleCliKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!selectedDevice) return;

    if (e.key === 'ArrowUp') {
      const hist = cmdHistory[selectedDevice.id] ?? [];
      if (!hist.length) return;
      e.preventDefault();
      const nextIdx = historyCursor === -1 ? hist.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(nextIdx);
      setCliInput(hist[nextIdx]);
      setTabCandidates([]);
      return;
    }

    if (e.key === 'ArrowDown') {
      const hist = cmdHistory[selectedDevice.id] ?? [];
      if (historyCursor === -1) return;
      e.preventDefault();
      if (historyCursor >= hist.length - 1) {
        setHistoryCursor(-1);
        setCliInput('');
      } else {
        const nextIdx = historyCursor + 1;
        setHistoryCursor(nextIdx);
        setCliInput(hist[nextIdx]);
      }
      setTabCandidates([]);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const comp = getCliCompletions(selectedDevice, cliInput, cliSession);
      if (comp.completedInput) {
        setCliInput(comp.completedInput);
      }
      if (comp.matches.length > 1) {
        setTabCandidates(comp.matches.slice(0, 8).map((m) => m.command.trim()));
      } else {
        setTabCandidates([]);
      }
      return;
    }

    if (e.key === '?') {
      e.preventDefault();
      const comp = getCliCompletions(selectedDevice, cliInput, cliSession);
      const helpLines = comp.matches.length
        ? comp.matches.map((m) => `  ${m.command.padEnd(34)} ${m.description}`)
        : ['  % Không tìm thấy lệnh khớp với tiền tố hiện tại ở chế độ này.'];
      onAppendCliLog(selectedDevice.id, [`${effectivePrompt}${cliInput}?`, ...helpLines]);
      return;
    }

    if (
      (e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === 'z' &&
      (selectedDevice.kind === 'router' || selectedDevice.kind === 'switch') &&
      (cliSession.mode === 'config' || cliSession.mode === 'config-if')
    ) {
      e.preventDefault();
      setCliInput('');
      setTabCandidates([]);
      onRunCliDirect('end');
    }
  };

  return (
    <div className="rbp-shell">
      <div className="rbp-inner p-4 sm:p-5 space-y-4">
        {selectedLink && selectedLinkEval ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cable className="h-4 w-4 text-[var(--accent-blue)]" />
                <h3 className="text-sm font-semibold text-ink">Thông tin dây nối</h3>
              </div>
              <button
                type="button"
                onClick={() => onRemoveLink(selectedLink.id)}
                className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-rose-500/35 bg-[var(--status-err-soft)] px-2.5 text-[11px] font-medium text-[var(--status-err)] cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Tháo dây
              </button>
            </div>

            <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3 text-xs space-y-1.5 font-mono">
              <div className="text-ink font-semibold">
                {CABLE_META[selectedLink.cable].label}
              </div>
              <div className="text-muted">
                {devices.find((d) => d.id === selectedLink.fromDeviceId)?.name} ({selectedLink.fromPortId}) ↔{' '}
                {devices.find((d) => d.id === selectedLink.toDeviceId)?.name} ({selectedLink.toPortId})
              </div>
            </div>

            <div
              className={`rounded-[12px] border p-3 text-xs leading-relaxed ${
                selectedLinkEval.status === 'up' || selectedLinkEval.status === 'console-ok'
                  ? 'border-emerald-500/35 bg-[var(--status-ok-soft)] text-ink'
                  : selectedLinkEval.status === 'duplex-warn'
                    ? 'border-amber-500/40 bg-[var(--status-warn-soft)] text-ink'
                    : 'border-rose-500/35 bg-[var(--status-err-soft)] text-ink'
              }`}
            >
              <strong className="block mb-1">
                Trạng thái:{' '}
                {selectedLinkEval.status === 'up'
                  ? 'XANH (up/up)'
                  : selectedLinkEval.status === 'duplex-warn'
                    ? 'VÀNG (DUPLEX MISMATCH)'
                    : selectedLinkEval.status === 'console-ok'
                      ? 'CONSOLE SẴN SÀNG'
                      : 'ĐỎ (DOWN)'}
              </strong>
              {selectedLinkEval.reasonVi}
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-medium text-muted">Đổi nhanh loại cáp đang cắm:</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['straight', 'crossover', 'fiber', 'console'] as CableType[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onSwapLinkCable(selectedLink.id, c)}
                    className={`h-8 rounded-[8px] border px-2 text-[11px] font-medium cursor-pointer ${
                      selectedLink.cable === c
                        ? 'border-[var(--accent-blue)] bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                        : 'border-[var(--hairline)] bg-[var(--shell-bg)] text-ink hover:bg-[var(--control-hover)]'
                    }`}
                  >
                    {CABLE_META[c].shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : selectedDevice ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <DeviceGlyph kind={selectedDevice.kind} className="h-4 w-4 text-[var(--accent-blue)] shrink-0" />
                <h3 className="text-sm font-semibold text-ink truncate">{selectedDevice.name}</h3>
              </div>

              <div className="inline-flex rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setInspectorTab('gui')}
                  className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-1 font-medium cursor-pointer ${
                    inspectorTab === 'gui' ? 'bg-[var(--bg)] text-ink shadow-xs' : 'text-muted'
                  }`}
                >
                  <Sliders className="h-3 w-3" /> Cấu hình
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('cli')}
                  className={`inline-flex items-center gap-1 rounded-[6px] px-2 py-1 font-medium cursor-pointer ${
                    inspectorTab === 'cli' ? 'bg-[var(--bg)] text-ink shadow-xs' : 'text-muted'
                  }`}
                >
                  <Terminal className="h-3 w-3" /> CLI
                </button>
              </div>
            </div>

            {inspectorTab === 'gui' ? (
              <div className="space-y-3.5 text-xs">
                {['pc', 'laptop', 'server'].includes(selectedDevice.kind) && (() => {
                  const p = getHostPrimaryPort(selectedDevice);
                  if (!p) return null;
                  return (
                    <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3 space-y-2.5">
                      <div className="font-semibold text-ink">IPv4 Configuration ({p.name})</div>
                      <div className="space-y-1">
                        <label htmlFor="sim-ipv4-addr" className="text-[11px] text-muted">
                          IPv4 Address
                        </label>
                        <input
                          id="sim-ipv4-addr"
                          type="text"
                          value={p.ip ?? ''}
                          onChange={(e) =>
                            onUpdateDevice(
                              selectedDevice.id,
                              (d) => ({
                                ...d,
                                ports: d.ports.map((x) =>
                                  x.id === p.id ? { ...x, ip: e.target.value } : x
                                ),
                              }),
                              `ip-${selectedDevice.id}`
                            )
                          }
                          placeholder="192.168.10.10"
                          className="h-8 w-full rounded-[8px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 font-mono text-xs text-ink"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="sim-subnet-mask" className="text-[11px] text-muted">
                          Subnet Mask
                        </label>
                        <input
                          id="sim-subnet-mask"
                          type="text"
                          value={p.mask ?? '255.255.255.0'}
                          onChange={(e) =>
                            onUpdateDevice(
                              selectedDevice.id,
                              (d) => ({
                                ...d,
                                ports: d.ports.map((x) =>
                                  x.id === p.id ? { ...x, mask: e.target.value } : x
                                ),
                              }),
                              `mask-${selectedDevice.id}`
                            )
                          }
                          className="h-8 w-full rounded-[8px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 font-mono text-xs text-ink"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="sim-default-gw" className="text-[11px] text-muted">
                          Default Gateway
                        </label>
                        <input
                          id="sim-default-gw"
                          type="text"
                          value={selectedDevice.gateway ?? ''}
                          onChange={(e) =>
                            onUpdateDevice(
                              selectedDevice.id,
                              (d) => ({
                                ...d,
                                gateway: e.target.value,
                              }),
                              `gw-${selectedDevice.id}`
                            )
                          }
                          placeholder="192.168.10.1"
                          className="h-8 w-full rounded-[8px] border border-[var(--hairline)] bg-[var(--bg)] px-2.5 font-mono text-xs text-ink"
                        />
                      </div>
                    </div>
                  );
                })()}

                <div className="space-y-2">
                  <div className="font-semibold text-ink">Bảng cổng vật lý (Ports)</div>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-0.5">
                    {selectedDevice.ports
                      .filter((p) => p.media === 'rj45' || p.media === 'sfp')
                      .map((p) => {
                        const lnk = links.find(
                          (l) =>
                            (l.fromDeviceId === selectedDevice.id && l.fromPortId === p.id) ||
                            (l.toDeviceId === selectedDevice.id && l.toPortId === p.id)
                        );
                        const ev = lnk ? evaluateLink(lnk, devices, autoMdix) : null;
                        return (
                          <div
                            key={p.id}
                            className="rounded-[11px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-2.5 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-mono font-semibold text-ink">
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    !p.adminUp
                                      ? 'bg-rose-500'
                                      : ev?.status === 'up'
                                        ? 'bg-emerald-500'
                                        : ev?.status === 'duplex-warn'
                                          ? 'bg-amber-500'
                                          : 'bg-muted/40'
                                  }`}
                                />
                                {p.name}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateDevice(selectedDevice.id, (d) => ({
                                    ...d,
                                    ports: d.ports.map((x) =>
                                      x.id === p.id ? { ...x, adminUp: !x.adminUp } : x
                                    ),
                                  }))
                                }
                                className={`h-6 rounded-[6px] border px-2 font-mono text-[10px] font-semibold cursor-pointer ${
                                  p.adminUp
                                    ? 'border-emerald-500/40 bg-[var(--status-ok-soft)] text-[var(--status-ok)]'
                                    : 'border-rose-500/40 bg-[var(--status-err-soft)] text-[var(--status-err)]'
                                }`}
                              >
                                {p.adminUp ? 'ON (up)' : 'OFF (shut)'}
                              </button>
                            </div>

                            {selectedDevice.kind === 'router' && (
                              <div className="grid grid-cols-2 gap-1.5">
                                <input
                                  type="text"
                                  aria-label={`Địa chỉ IP cổng ${p.name}`}
                                  value={p.ip ?? ''}
                                  onChange={(e) =>
                                    onUpdateDevice(
                                      selectedDevice.id,
                                      (d) => ({
                                        ...d,
                                        ports: d.ports.map((x) =>
                                          x.id === p.id ? { ...x, ip: e.target.value } : x
                                        ),
                                      }),
                                      `r-ip-${selectedDevice.id}-${p.id}`
                                    )
                                  }
                                  placeholder="IP (vd 192.168.10.1)"
                                  className="h-7 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2 font-mono text-[11px] text-ink"
                                />
                                <input
                                  type="text"
                                  aria-label={`Subnet Mask cổng ${p.name}`}
                                  value={p.mask ?? '255.255.255.0'}
                                  onChange={(e) =>
                                    onUpdateDevice(
                                      selectedDevice.id,
                                      (d) => ({
                                        ...d,
                                        ports: d.ports.map((x) =>
                                          x.id === p.id ? { ...x, mask: e.target.value } : x
                                        ),
                                      }),
                                      `r-mask-${selectedDevice.id}-${p.id}`
                                    )
                                  }
                                  placeholder="255.255.255.0"
                                  className="h-7 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2 font-mono text-[11px] text-ink"
                                />
                              </div>
                            )}

                            {selectedDevice.kind === 'switch' && (
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-1.5">
                                  <select
                                    aria-label={`Chế độ cổng ${p.name}`}
                                    value={p.mode ?? 'access'}
                                    onChange={(e) =>
                                      onUpdateDevice(selectedDevice.id, (d) => ({
                                        ...d,
                                        ports: d.ports.map((x) =>
                                          x.id === p.id
                                            ? { ...x, mode: e.target.value as 'access' | 'trunk' }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="h-7 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2 text-[11px] text-ink"
                                  >
                                    <option value="access">Access</option>
                                    <option value="trunk">Trunk (802.1Q)</option>
                                  </select>
                                  {(p.mode ?? 'access') === 'access' && (
                                    <select
                                      aria-label={`VLAN cổng ${p.name}`}
                                      value={p.vlan ?? 1}
                                      onChange={(e) =>
                                        onUpdateDevice(selectedDevice.id, (d) => ({
                                          ...d,
                                          ports: d.ports.map((x) =>
                                            x.id === p.id ? { ...x, vlan: Number(e.target.value) } : x
                                          ),
                                        }))
                                      }
                                      className="h-7 flex-1 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2 font-mono text-[11px] text-ink"
                                    >
                                      <option value={1}>VLAN 1</option>
                                      <option value={10}>VLAN 10</option>
                                      <option value={20}>VLAN 20</option>
                                      <option value={30}>VLAN 30</option>
                                      <option value={99}>VLAN 99 (Mgmt)</option>
                                    </select>
                                  )}
                                </div>
                                <div className="flex items-center justify-between gap-2 pt-0.5">
                                  <select
                                    aria-label={`Duplex cổng ${p.name}`}
                                    value={p.duplex ?? 'auto'}
                                    onChange={(e) =>
                                      onUpdateDevice(selectedDevice.id, (d) => ({
                                        ...d,
                                        ports: d.ports.map((x) =>
                                          x.id === p.id
                                            ? { ...x, duplex: e.target.value as 'auto' | 'full' | 'half' }
                                            : x
                                        ),
                                      }))
                                    }
                                    className="h-6 rounded-[6px] border border-[var(--hairline)] bg-[var(--bg)] px-1.5 font-mono text-[10px] text-muted"
                                  >
                                    <option value="auto">Duplex: auto</option>
                                    <option value="full">Duplex: full</option>
                                    <option value="half">Duplex: half</option>
                                  </select>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateDevice(selectedDevice.id, (d) => ({
                                        ...d,
                                        ports: d.ports.map((x) =>
                                          x.id === p.id
                                            ? { ...x, portSecurity: !x.portSecurity }
                                            : x
                                        ),
                                      }))
                                    }
                                    className={`h-6 rounded-[6px] border px-2 font-mono text-[10px] font-medium cursor-pointer ${
                                      p.portSecurity
                                        ? 'border-blue-500/40 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]'
                                        : 'border-[var(--hairline)] bg-[var(--bg)] text-muted hover:text-ink'
                                    }`}
                                  >
                                    {p.portSecurity ? 'Port-Sec: ON' : 'Port-Sec: OFF'}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={
                  expandedCli
                    ? 'fixed inset-4 sm:inset-10 z-[110] flex flex-col justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-6 rounded-[20px]'
                    : 'space-y-2.5'
                }
              >
                <div
                  className={`rounded-[12px] border border-[var(--cli-border)] bg-[var(--cli-bg)] overflow-hidden ${
                    expandedCli ? 'mx-auto flex w-full max-w-3xl flex-col shadow-2xl' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--cli-border)] bg-[var(--cli-header)] px-3 py-1.5">
                    <span className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-[#ff5f56]" />
                      <span className="h-2 w-2 rounded-full bg-[#ffbd2e]" />
                      <span className="h-2 w-2 rounded-full bg-[#27c93f]" />
                    </span>
                    <span className="font-mono text-[10px] text-white/65 truncate">
                      {selectedDevice.kind === 'router' || selectedDevice.kind === 'switch'
                        ? `${selectedDevice.name} · ${MODE_LABELS[cliSession.mode]}${cliSession.activePortId ? ` (${cliSession.activePortId})` : ''}`
                        : `Command Prompt — ${selectedDevice.name}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setExpandedCli((v) => !v)}
                      title={expandedCli ? 'Thu gọn cửa sổ terminal' : 'Mở rộng 80 cột'}
                      className="inline-flex h-5 items-center gap-1 rounded bg-white/10 px-1.5 font-mono text-[9.5px] text-white/75 hover:bg-white/20 hover:text-white cursor-pointer shrink-0"
                    >
                      {expandedCli ? <Minimize2 className="h-2.5 w-2.5" /> : <Maximize2 className="h-2.5 w-2.5" />}
                      {expandedCli ? 'Thu gọn' : '80 cột'}
                    </button>
                  </div>
                  <pre
                    ref={cliPreRef}
                    className={`m-0 overflow-auto whitespace-pre p-3 font-mono leading-[1.55] text-[#e6edf3] ${
                      expandedCli ? 'h-[62vh] text-[12px]' : 'h-60 text-[10px]'
                    }`}
                  >
                    <div className="text-white/45">
                      {selectedDevice.kind === 'router' || selectedDevice.kind === 'switch'
                        ? `Cisco IOS Software (${selectedDevice.name}) — Tab tự điền · ? xem lệnh · ↑↓ lịch sử · Ctrl+Z về #`
                        : 'Microsoft Windows [Version 10.0.19045] — gõ ipconfig, arp -a, ping, tracert · Tab / ?'}
                    </div>
                    {currentLogs.map((line, i) => {
                      const cls =
                        line.startsWith('%LINK-') || line.startsWith('%LINEPROTO-') || line.startsWith('%SYS-')
                          ? 'text-amber-300'
                          : line.startsWith('%')
                            ? 'text-rose-400'
                            : line.startsWith('!')
                              ? 'text-sky-300'
                              : line.startsWith('Reply from')
                                ? 'text-emerald-300'
                                : line.startsWith('Request timed out')
                                  ? 'text-rose-400'
                                  : /^(?:[^\s]+(?:\([^)]+\))?[>#]|[A-Z]:\\[^>]*>)/.test(line)
                                    ? 'text-[#93c5fd]'
                                    : 'text-[#e6edf3]';
                      return (
                        <div key={i} className={cls}>
                          {line || ' '}
                        </div>
                      );
                    })}
                  </pre>

                  {expandedCli && (
                    <div className="border-t border-[var(--cli-border)] bg-[var(--cli-header)] p-2.5 space-y-2">
                      {tabCandidates.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono text-sky-300/90">
                          <span className="text-white/45 mr-1">Tab:</span>
                          {tabCandidates.map((cand) => (
                            <button
                              key={cand}
                              type="button"
                              onClick={() => {
                                setCliInput(cand);
                                setTabCandidates([]);
                              }}
                              className="rounded bg-white/10 px-1.5 py-0.5 hover:bg-white/20 cursor-pointer"
                            >
                              {cand}
                            </button>
                          ))}
                        </div>
                      )}
                      <form onSubmit={handleCliFormSubmit} className="flex items-center gap-2">
                        <div className="flex h-8 flex-1 min-w-0 items-center gap-1.5 rounded-[8px] border border-[var(--cli-border)] bg-[var(--cli-bg)] px-2.5">
                          <span className="shrink-0 font-mono text-[11px] font-semibold text-[#93c5fd]">
                            {effectivePrompt}
                          </span>
                          <input
                            type="text"
                            aria-label="Nhập lệnh CLI (cửa sổ mở rộng)"
                            value={cliInput}
                            onChange={(e) => {
                              setCliInput(e.target.value);
                              setTabCandidates([]);
                            }}
                            onKeyDown={handleCliKeyDown}
                            className="h-full w-full min-w-0 bg-transparent font-mono text-xs text-[#e6edf3] focus:outline-none"
                          />
                        </div>
                        <button type="submit" className="rbp-btn-primary h-8 shrink-0 rounded-[8px] px-3 text-xs">
                          Gửi
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                {!expandedCli && (
                  <>
                    {tabCandidates.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-1.5 font-mono text-[10px]">
                        <span className="text-muted mr-1">Gợi ý Tab:</span>
                        {tabCandidates.map((cand) => (
                          <button
                            key={cand}
                            type="button"
                            onClick={() => {
                              setCliInput(cand);
                              setTabCandidates([]);
                            }}
                            className="rounded border border-[var(--hairline)] bg-[var(--bg)] px-1.5 py-0.5 text-[var(--accent-blue)] hover:bg-[var(--accent-blue-soft)] cursor-pointer"
                          >
                            {cand}
                          </button>
                        ))}
                      </div>
                    )}

                    <form onSubmit={handleCliFormSubmit} className="flex items-center gap-1.5">
                      <div className="flex h-8 flex-1 min-w-0 items-center gap-1.5 rounded-[8px] border border-[var(--cli-border)] bg-[var(--cli-bg)] px-2.5">
                        <span className="shrink-0 font-mono text-[10px] font-semibold text-[#93c5fd]">
                          {effectivePrompt}
                        </span>
                        <input
                          type="text"
                          aria-label="Nhập lệnh CLI thiết bị"
                          value={cliInput}
                          onChange={(e) => {
                            setCliInput(e.target.value);
                            setTabCandidates([]);
                          }}
                          onKeyDown={handleCliKeyDown}
                          placeholder={
                            selectedDevice.kind === 'router' || selectedDevice.kind === 'switch'
                              ? cliSession.mode === 'user'
                                ? 'enable hoặc show ip int br'
                                : cliSession.mode === 'priv'
                                  ? 'conf t hoặc show ip route'
                                  : cliSession.mode === 'config'
                                    ? 'interface gi0/0'
                                    : 'no shutdown'
                              : `ping ${pingTargetIp || '192.168.10.12'}`
                          }
                          className="h-full w-full min-w-0 bg-transparent font-mono text-[11px] text-[#e6edf3] placeholder:text-white/30 focus:outline-none"
                        />
                      </div>
                      <button type="submit" className="rbp-btn-primary h-8 shrink-0 rounded-[8px] px-3 text-xs">
                        Gửi
                      </button>
                    </form>

                    <div className="flex flex-wrap gap-1">
                      {quickCommands.map((cmd) => (
                        <button
                          key={cmd}
                          type="button"
                          onClick={() => {
                            setCliInput(cmd);
                            setTabCandidates([]);
                          }}
                          className="rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5 font-mono text-[10px] text-muted hover:text-ink cursor-pointer"
                        >
                          {cmd}
                        </button>
                      ))}
                    </div>

                    {/* Collapsible Supported CLI Commands Drawer */}
                    <div className="rounded-[10px] border border-[var(--hairline)] bg-[var(--shell-bg)] overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={showCliRef}
                        aria-controls="sim-cli-ref-drawer"
                        onClick={() => setShowCliRef((v) => !v)}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[11px] font-semibold text-ink hover:bg-[var(--control-hover)] cursor-pointer transition-colors"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                          Lệnh CLI hỗ trợ
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-muted transition-transform ${showCliRef ? 'rotate-180' : ''}`}
                        />
                      </button>

                      {showCliRef && (
                        <div
                          id="sim-cli-ref-drawer"
                          className="border-t border-[var(--hairline)] bg-[var(--bg)] p-2.5 space-y-2.5 max-h-60 overflow-y-auto text-[10.5px]"
                        >
                          <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-muted">
                            <span className="rounded bg-[var(--shell-bg)] px-1.5 py-0.5 border border-[var(--hairline)]">Tab: tự điền</span>
                            <span className="rounded bg-[var(--shell-bg)] px-1.5 py-0.5 border border-[var(--hairline)]">?: gợi ý</span>
                            <span className="rounded bg-[var(--shell-bg)] px-1.5 py-0.5 border border-[var(--hairline)]">↑/↓: lịch sử</span>
                            <span className="rounded bg-[var(--shell-bg)] px-1.5 py-0.5 border border-[var(--hairline)]">Ctrl+Z: về #</span>
                          </div>
                          {refGroups.map((group) => (
                            <div key={group.title} className="space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold text-ink">
                                <span>{group.title}</span>
                                <span className="rounded bg-[var(--accent-blue-soft)] px-1.5 py-0.2 font-mono text-[9.5px] text-[var(--accent-blue)]">
                                  {group.badge}
                                </span>
                              </div>
                              <div className="space-y-1">
                                {group.commands.map((item) => (
                                  <button
                                    key={`${group.title}-${item.cmd}`}
                                    type="button"
                                    onClick={() => setCliInput(item.cmd.replace(/<[^>]+>/g, '').trim())}
                                    className="flex w-full items-start justify-between gap-2 rounded-[6px] px-1.5 py-1 text-left hover:bg-[var(--shell-bg)] cursor-pointer"
                                  >
                                    <code className="font-mono text-[10px] text-[var(--accent-blue)] shrink-0">
                                      {item.cmd}
                                    </code>
                                    <span className="text-[10px] text-muted text-right leading-snug">
                                      {item.desc}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="py-10 text-center space-y-2">
            <Cable className="mx-auto h-7 w-7 text-muted/60" />
            <p className="text-sm font-medium text-ink">Chưa chọn thiết bị hay dây nối</p>
            <p className="text-xs text-muted">
              Bấm vào bất kỳ thiết bị nào để chỉnh IP, bật/tắt cổng, chia VLAN, hoặc bấm vào sợi cáp để xem chẩn đoán đèn xanh/đỏ.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
