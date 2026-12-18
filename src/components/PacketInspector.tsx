import React, { useState } from 'react';
import {
  Cable,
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
  onUpdateDevice: (devId: string, updater: (d: SimDevice) => SimDevice) => void;
  cliLogs: Record<string, string[]>;
  cliPrompt?: string;
  cliInput: string;
  setCliInput: (val: string) => void;
  onRunCli: (e: React.FormEvent) => void;
  pingTargetIp: string;
}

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
  cliPrompt,
  cliInput,
  setCliInput,
  onRunCli,
  pingTargetIp,
}: Props) {
  const [expandedCli, setExpandedCli] = useState(false);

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
                            onUpdateDevice(selectedDevice.id, (d) => ({
                              ...d,
                              ports: d.ports.map((x) =>
                                x.id === p.id ? { ...x, ip: e.target.value } : x
                              ),
                            }))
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
                            onUpdateDevice(selectedDevice.id, (d) => ({
                              ...d,
                              ports: d.ports.map((x) =>
                                x.id === p.id ? { ...x, mask: e.target.value } : x
                              ),
                            }))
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
                            onUpdateDevice(selectedDevice.id, (d) => ({
                              ...d,
                              gateway: e.target.value,
                            }))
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
                                  value={p.ip ?? ''}
                                  onChange={(e) =>
                                    onUpdateDevice(selectedDevice.id, (d) => ({
                                      ...d,
                                      ports: d.ports.map((x) =>
                                        x.id === p.id ? { ...x, ip: e.target.value } : x
                                      ),
                                    }))
                                  }
                                  placeholder="IP (vd 192.168.10.1)"
                                  className="h-7 rounded-[7px] border border-[var(--hairline)] bg-[var(--bg)] px-2 font-mono text-[11px] text-ink"
                                />
                                <input
                                  type="text"
                                  value={p.mask ?? '255.255.255.0'}
                                  onChange={(e) =>
                                    onUpdateDevice(selectedDevice.id, (d) => ({
                                      ...d,
                                      ports: d.ports.map((x) =>
                                        x.id === p.id ? { ...x, mask: e.target.value } : x
                                      ),
                                    }))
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
                    <span className="font-mono text-[10px] text-white/60 truncate">
                      {selectedDevice.kind === 'router' || selectedDevice.kind === 'switch'
                        ? `Console — ${selectedDevice.name} (9600 8-N-1)`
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
                    className={`m-0 overflow-auto whitespace-pre p-3 font-mono leading-[1.55] text-[#e6edf3] ${
                      expandedCli ? 'h-[62vh] text-[12px]' : 'h-60 text-[10px]'
                    }`}
                  >
                    <div className="text-white/45">
                      {selectedDevice.kind === 'router' || selectedDevice.kind === 'switch'
                        ? `Cisco IOS Software (${selectedDevice.name}) — gõ ? hoặc help`
                        : 'Microsoft Windows [Version 10.0.19045] — gõ ipconfig, ping, tracert'}
                    </div>
                    {(cliLogs[selectedDevice.id] ?? []).map((line, i) => {
                      const cls = line.startsWith('%LINK-') || line.startsWith('%LINEPROTO-') || line.startsWith('%SYS-')
                        ? 'text-amber-300'
                        : line.startsWith('%')
                          ? 'text-rose-400'
                          : line.startsWith('!')
                            ? 'text-sky-300'
                            : line.startsWith('Reply from')
                              ? 'text-emerald-300'
                              : line.startsWith('Request timed out')
                                ? 'text-rose-400'
                                : /^(?:[A-Za-z0-9._-]+(?:\([^)]+\))?#|[A-Z]:\\[^>]*>)/.test(line)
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
                    <div className="border-t border-[var(--cli-border)] bg-[var(--cli-header)] p-2.5">
                      <form onSubmit={onRunCli} className="flex items-center gap-2">
                        <div className="flex h-8 flex-1 min-w-0 items-center gap-1.5 rounded-[8px] border border-[var(--cli-border)] bg-[var(--cli-bg)] px-2.5">
                          <span className="shrink-0 font-mono text-[11px] font-semibold text-[#93c5fd]">
                            {cliPrompt || (selectedDevice.kind === 'router' || selectedDevice.kind === 'switch' ? `${selectedDevice.name}#` : 'C:\\>')}
                          </span>
                          <input
                            type="text"
                            value={cliInput}
                            onChange={(e) => setCliInput(e.target.value)}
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
                    <form onSubmit={onRunCli} className="flex items-center gap-1.5">
                      <div className="flex h-8 flex-1 min-w-0 items-center gap-1.5 rounded-[8px] border border-[var(--cli-border)] bg-[var(--cli-bg)] px-2.5">
                        <span className="shrink-0 font-mono text-[10px] font-semibold text-[#93c5fd]">
                          {cliPrompt || (selectedDevice.kind === 'router' || selectedDevice.kind === 'switch' ? `${selectedDevice.name}#` : 'C:\\>')}
                        </span>
                        <input
                          type="text"
                          value={cliInput}
                          onChange={(e) => setCliInput(e.target.value)}
                          placeholder={
                            selectedDevice.kind === 'router'
                              ? 'show ip int br'
                              : selectedDevice.kind === 'switch'
                                ? 'show vlan brief'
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
                      {(selectedDevice.kind === 'router'
                        ? ['show ip int br', 'show run', 'int gi0/0', 'no shutdown']
                        : selectedDevice.kind === 'switch'
                          ? ['show vlan brief', 'show int trunk', 'show ip int br', 'int fa0/24']
                          : ['ipconfig', `ping ${pingTargetIp || '192.168.10.1'}`, `tracert ${pingTargetIp || '192.168.10.1'}`]
                      ).map((cmd) => (
                        <button
                          key={cmd}
                          type="button"
                          onClick={() => setCliInput(cmd)}
                          className="rounded-[6px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2 py-0.5 font-mono text-[10px] text-muted hover:text-ink cursor-pointer"
                        >
                          {cmd}
                        </button>
                      ))}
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
