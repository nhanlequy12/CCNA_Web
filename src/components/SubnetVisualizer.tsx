import React, { useId, useMemo, useState } from 'react';
import { AlertCircle, Binary, Network, Shield, SlidersHorizontal } from 'lucide-react';
import { analyzeIpv4Cidr } from '@/lib/ipv4';

export interface SubnetVisualizerProps {
  initialInput?: string;
  compact?: boolean;
}

const PRESET_EXAMPLES = [
  '10.10.20.5/28',
  '192.168.10.65/26',
  '172.16.40.130/25',
  '192.168.1.1 255.255.255.252',
  '10.20.30.40/22',
] as const;

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const;

export default function SubnetVisualizer({
  initialInput = '10.10.20.5/28',
  compact = false,
}: SubnetVisualizerProps) {
  const inputId = useId();
  const sliderId = useId();

  const initialAnalysis = useMemo(() => analyzeIpv4Cidr(initialInput), [initialInput]);
  const [rawInput, setRawInput] = useState(initialInput);
  const [lastValidIp, setLastValidIp] = useState(
    initialAnalysis.valid ? initialAnalysis.ip : '10.10.20.5'
  );
  const [lastValidCidr, setLastValidCidr] = useState(
    initialAnalysis.valid ? initialAnalysis.cidr : 28
  );

  const analysis = useMemo(() => analyzeIpv4Cidr(rawInput), [rawInput]);

  const activeIp = analysis.valid ? analysis.ip : lastValidIp;
  const activeCidr = analysis.valid ? analysis.cidr : lastValidCidr;

  const handleInputChange = (value: string) => {
    setRawInput(value);
    const parsed = analyzeIpv4Cidr(value);
    if (parsed.valid) {
      setLastValidIp(parsed.ip);
      setLastValidCidr(parsed.cidr);
    }
  };

  const handlePresetClick = (preset: string) => {
    handleInputChange(preset);
  };

  const handleSliderChange = (nextCidr: number) => {
    const clamped = Math.max(0, Math.min(32, nextCidr));
    setLastValidCidr(clamped);
    setRawInput(`${activeIp}/${clamped}`);
  };

  const ipOctets = analysis.valid ? analysis.ip.split('.').map(Number) : [];
  const maskOctets = analysis.valid ? analysis.mask.split('.').map(Number) : [];
  const wildcardOctets = analysis.valid ? analysis.wildcard.split('.').map(Number) : [];

  const hostBits = 32 - activeCidr;
  const usableFormula =
    activeCidr === 32
      ? 'Host route (1 IP đơn)'
      : activeCidr === 31
        ? 'RFC 3021 P2P (2 host)'
        : `2^${hostBits} - 2`;

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Interactive Input + Presets + Live CIDR Slider */}
      <div className={compact ? 'rbp-shell' : 'rbp-shell-lg'}>
        <div
          className={`${compact ? 'rbp-inner p-4 space-y-4' : 'rbp-inner-lg p-5 sm:p-7 space-y-5'}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-blue-500/35 bg-[var(--accent-blue-soft)] text-[var(--accent-blue)]">
                <Binary className="h-4 w-4" />
              </span>
              <div>
                <h2 aria-label="Máy tính Subnet 32-bit trực quan" className="text-base sm:text-lg font-semibold tracking-[-0.02em] text-ink">
                  Máy tính Subnet 32-bit trực quan
                </h2>
                {!compact && (
                  <p className="text-xs text-muted">
                    Nhập IP/CIDR hoặc IP + Subnet Mask để tách ranh giới Network / Host theo thời gian thực.
                  </p>
                )}
              </div>
            </div>
            {analysis.valid && (
              <span className="rounded-[8px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-ink">
                /{analysis.cidr} · {analysis.cidr}N / {32 - analysis.cidr}H
              </span>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-end">
            <div className="space-y-1.5">
              <label
                htmlFor={inputId}
                className="block text-xs font-medium text-muted"
              >
                Địa chỉ IPv4/CIDR hoặc IP Subnet Mask
              </label>
              <input
                id={inputId}
                type="text"
                aria-label="Nhập địa chỉ IPv4/CIDR hoặc IP Subnet Mask"
                value={rawInput}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Ví dụ: 10.10.20.5/28 hoặc 192.168.1.1 255.255.255.252"
                autoComplete="off"
                spellCheck={false}
                className="w-full rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--shell-bg)] px-4 py-2.5 font-mono text-sm sm:text-base text-ink placeholder:text-muted"
              />
            </div>

            <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-4 py-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor={sliderId}
                  className="inline-flex items-center gap-1.5 font-medium text-muted"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent-blue)]" />
                  Kéo tiền tố CIDR
                </label>
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--accent-blue)]">
                  /{activeCidr} ({32 - activeCidr} bit host)
                </span>
              </div>
              <input
                id={sliderId}
                type="range"
                min={0}
                max={32}
                step={1}
                value={activeCidr}
                onChange={(e) => handleSliderChange(Number(e.target.value))}
                className="w-full accent-[var(--accent-blue)] cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-muted tabular-nums">
                <span>/0</span>
                <span>/8</span>
                <span>/16</span>
                <span>/24</span>
                <span>/32</span>
              </div>
            </div>
          </div>

          {/* Quick Preset Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-muted mr-1">Mẫu nhanh:</span>
            {PRESET_EXAMPLES.map((preset) => {
              const isActive = rawInput.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  className={`rounded-[8px] px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--fg)] text-[var(--bg)] font-medium'
                      : 'border border-[var(--hairline)] bg-[var(--control-soft)] text-muted hover:text-ink hover:border-[var(--hairline-strong)]'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>

          {!analysis.valid && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[12px] border border-rose-500/35 bg-[var(--status-err-soft)] px-4 py-3 text-xs sm:text-sm text-ink"
            >
              <AlertCircle className="h-4 w-4 shrink-0 text-[var(--status-err)] mt-0.5" />
              <span>{analysis.error}</span>
            </div>
          )}
        </div>
      </div>

      {analysis.valid && (
        <>
          {/* 32-Bit Color-Coded Binary Visualizer */}
          <div className="rbp-shell">
            <div className={`rbp-inner ${compact ? 'p-4 space-y-4' : 'p-5 sm:p-6 space-y-5'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 aria-label={`Bản đồ nhị phân 32-bit tại /${analysis.cidr}`} className="text-sm font-semibold tracking-[-0.015em] text-ink">
                  Bản đồ nhị phân 32-bit (Ranh giới tại /{analysis.cidr})
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono text-muted">
                    <span className="inline-block h-3 w-3 rounded-[4px] border border-blue-500/50 bg-blue-500/20" />
                    Network ({analysis.cidr} bit)
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-muted">
                    <span className="inline-block h-3 w-3 rounded-[4px] border border-amber-500/50 bg-amber-500/18" />
                    Host ({32 - analysis.cidr} bit)
                  </span>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {[0, 1, 2, 3].map((octetIdx) => {
                  const octetNum = octetIdx + 1;
                  const cells = analysis.bits32.slice(octetIdx * 8, octetIdx * 8 + 8);
                  const isInteresting = octetNum === analysis.interestingOctet;
                  const boundaryAtRightEdge =
                    analysis.cidr > 0 &&
                    analysis.cidr < 32 &&
                    analysis.cidr % 8 === 0 &&
                    analysis.cidr / 8 === octetNum;
                  const hasInternalSplit =
                    analysis.cidr > octetIdx * 8 && analysis.cidr < (octetIdx + 1) * 8;

                  return (
                    <div
                      key={octetNum}
                      className={`relative rounded-[14px] border p-3 space-y-2.5 ${
                        isInteresting
                          ? 'border-blue-500/45 bg-[var(--shell-bg)]'
                          : 'border-[var(--hairline)] bg-[var(--shell-bg)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Octet {octetNum}
                        </span>
                        <div className="flex items-center gap-1">
                          {hasInternalSplit && (
                            <span className="rounded-[5px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-blue)]">
                              Cắt /{analysis.cidr}
                            </span>
                          )}
                          {boundaryAtRightEdge && (
                            <span className="rounded-[5px] border border-blue-500/35 bg-[var(--accent-blue-soft)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-blue)]">
                              Hết /{analysis.cidr} |
                            </span>
                          )}
                          {isInteresting && !hasInternalSplit && (
                            <span className="rounded-[5px] border border-amber-500/35 bg-[var(--status-warn-soft)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--status-warn)]">
                              Octet nhảy
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 8 Bit Cells + Internal CIDR Boundary Divider */}
                      <div className="flex items-stretch gap-1">
                        {cells.map((cell, localIdx) => {
                          const showDividerAfter =
                            hasInternalSplit && cell.index === analysis.cidr - 1;
                          return (
                            <React.Fragment key={cell.index}>
                              <div className="flex-1 min-w-0 flex flex-col items-center gap-0.5">
                                {!compact && (
                                  <span className="font-mono text-[9px] leading-none text-muted tabular-nums">
                                    {BIT_WEIGHTS[localIdx]}
                                  </span>
                                )}
                                <div
                                  title={`Bit ${cell.index + 1} (${cell.isNetwork ? 'Network' : 'Host'}) · trọng số ${BIT_WEIGHTS[localIdx]}`}
                                  className={`flex h-7 w-full items-center justify-center rounded-[6px] border font-mono text-xs font-semibold tabular-nums ${
                                    cell.isNetwork
                                      ? 'bg-blue-500/20 border-blue-500/50 text-[var(--accent-blue)]'
                                      : 'bg-amber-500/18 border-amber-500/50 text-[var(--status-warn)]'
                                  }`}
                                >
                                  {cell.bit}
                                </div>
                              </div>
                              {showDividerAfter && (
                                <div
                                  aria-hidden="true"
                                  className="flex flex-col items-center justify-center px-0.5"
                                  title={`Ranh giới /${analysis.cidr}`}
                                >
                                  <span className="h-full w-0.5 rounded-full bg-[var(--fg)] opacity-80" />
                                </div>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>

                      {/* Decimal Octet + Mask Octet + Wildcard Octet */}
                      <div className="grid grid-cols-3 gap-1.5 border-t border-[var(--hairline)] pt-2 font-mono text-[11px] tabular-nums">
                        <div className="rounded-[7px] bg-[var(--bg)] px-2 py-1 text-center border border-[var(--hairline)]">
                          <div className="text-[9px] uppercase text-muted">IP</div>
                          <div className="font-semibold text-ink">{ipOctets[octetIdx]}</div>
                        </div>
                        <div className="rounded-[7px] bg-[var(--bg)] px-2 py-1 text-center border border-[var(--hairline)]">
                          <div className="text-[9px] uppercase text-muted">Mask</div>
                          <div className="font-semibold text-[var(--accent-blue)]">
                            {maskOctets[octetIdx]}
                          </div>
                        </div>
                        <div className="rounded-[7px] bg-[var(--bg)] px-2 py-1 text-center border border-[var(--hairline)]">
                          <div className="text-[9px] uppercase text-muted">Wild</div>
                          <div className="font-semibold text-[var(--status-warn)]">
                            {wildcardOctets[octetIdx]}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Output Grid */}
          <div className="rbp-shell">
            <div className={`rbp-inner ${compact ? 'p-4 space-y-4' : 'p-5 sm:p-6 space-y-5'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 aria-label="Thông số Subnet tính toán trực tiếp" className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <Network className="h-4 w-4 text-[var(--accent-blue)]" />
                  Thông số Subnet tính toán trực tiếp
                </h3>
                <span className="rounded-[7px] border border-[var(--hairline)] bg-[var(--shell-bg)] px-2.5 py-0.5 font-mono text-[11px] text-muted">
                  {analysis.ipType}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: 'Network ID',
                    value: `${analysis.network}/${analysis.cidr}`,
                    sub: 'Địa chỉ mạng (tất cả bit host = 0)',
                    accent: 'text-[var(--accent-blue)]',
                  },
                  {
                    label: 'Broadcast',
                    value: analysis.broadcast,
                    sub: 'Địa chỉ quảng bá (tất cả bit host = 1)',
                    accent: 'text-[var(--status-warn)]',
                  },
                  {
                    label: 'First Usable Host',
                    value: analysis.firstHost,
                    sub: analysis.cidr >= 31 ? 'Điểm-điểm / Host route' : 'Network ID + 1',
                    accent: 'text-ink',
                  },
                  {
                    label: 'Last Usable Host',
                    value: analysis.lastHost,
                    sub: analysis.cidr >= 31 ? 'Điểm-điểm / Host route' : 'Broadcast - 1',
                    accent: 'text-ink',
                  },
                  {
                    label: 'Usable Hosts',
                    value: analysis.usableHosts.toLocaleString('en-US'),
                    sub: `${usableFormula} · Tổng ${analysis.totalAddresses.toLocaleString('en-US')} IP`,
                    accent: 'text-[var(--status-ok)]',
                  },
                  {
                    label: 'Subnet Mask',
                    value: analysis.mask,
                    sub: `Tiền tố /${analysis.cidr}`,
                    accent: 'text-ink',
                  },
                  {
                    label: 'Block Size (Magic Number)',
                    value: String(analysis.blockSize),
                    sub: `Tại Octet ${analysis.interestingOctet} (256 - ${maskOctets[analysis.interestingOctet - 1]})`,
                    accent: 'text-[var(--accent-blue)]',
                  },
                  {
                    label: 'Phân loại IP',
                    value: analysis.ipType.split(' (')[0],
                    sub: analysis.ipType,
                    accent: 'text-ink',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[12px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-3.5 space-y-1"
                  >
                    <div className="text-[11px] font-medium text-muted">{item.label}</div>
                    <div
                      className={`font-mono text-sm sm:text-base font-semibold tracking-[-0.02em] tabular-nums break-all ${item.accent}`}
                    >
                      {item.value}
                    </div>
                    <div className="text-[11px] text-muted leading-snug">{item.sub}</div>
                  </div>
                ))}
              </div>

              {/* Highlighted Wildcard Mask Card with OSPF / ACL Usage Tip */}
              <div className="rounded-[14px] border border-amber-500/35 bg-[var(--status-warn-soft)] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--status-warn)]">
                    <Shield className="h-4 w-4" />
                    Wildcard Mask (OSPF &amp; ACL)
                  </div>
                  <code className="rounded-[8px] border border-amber-500/40 bg-[var(--bg)] px-3 py-1 font-mono text-sm sm:text-base font-semibold tabular-nums text-ink">
                    {analysis.wildcard}
                  </code>
                </div>
                <p className="text-xs text-ink/90 leading-relaxed">
                  Tính nhanh bằng <code className="font-mono font-semibold">255.255.255.255 - {analysis.mask}</code>. Trong IOS, bit <code className="font-mono font-semibold">0</code> = phải khớp chính xác, bit <code className="font-mono font-semibold">1</code> = bỏ qua (don&apos;t care).
                </p>
                <div className="grid gap-2 sm:grid-cols-2 font-mono text-[11px]">
                  <div className="rounded-[9px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-2 text-ink overflow-x-auto">
                    <span className="text-muted">OSPF: </span>
                    <span>
                      network {analysis.network} {analysis.wildcard} area 0
                    </span>
                  </div>
                  <div className="rounded-[9px] border border-[var(--hairline)] bg-[var(--bg)] px-3 py-2 text-ink overflow-x-auto">
                    <span className="text-muted">ACL: </span>
                    <span>
                      permit ip {analysis.network} {analysis.wildcard} any
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
