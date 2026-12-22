import React, { useState } from 'react';
import { Check, Copy, Radio, Shield, Terminal, Wrench } from 'lucide-react';
import { withBase } from '@/lib/url';

interface TerminalLine {
  text: string;
  tone?: 'prompt' | 'header' | 'ok' | 'err' | 'warn' | 'muted' | 'normal';
}

interface WiresharkRow {
  no: string;
  time: string;
  src: string;
  dst: string;
  proto: string;
  len: string;
  info: string;
  tint: string;
}

interface ToolTab {
  id: 'pt' | 'ws' | 'os' | 'ansible';
  name: string;
  subtitle: string;
  promptPrefix: string;
  cmd: string;
  prevPill: string;
  nextPill: string;
  windowTitle: string;
  promptCursor?: string;
  lines?: TerminalLine[];
  wiresharkRows?: WiresharkRow[];
  wiresharkFooter?: string;
  color: string;
  icon: typeof Terminal;
}

const TOOL_TABS: ToolTab[] = [
  {
    id: 'pt',
    name: 'Packet Tracer',
    subtitle: 'Cisco IOS · Console CLI',
    promptPrefix: 'R1#',
    cmd: 'show ip interface brief',
    prevPill: 'R1# show running-config',
    nextPill: 'R1# copy running-config startup-config',
    windowTitle: 'PuTTY — R1 (Serial COM3 · 9600 8-N-1)',
    promptCursor: 'R1#',
    lines: [
      { text: 'R1#show ip interface brief', tone: 'prompt' },
      { text: 'Interface            IP-Address     OK? Method Status                Protocol', tone: 'header' },
      { text: 'GigabitEthernet0/0   192.168.10.1   YES manual up                    up', tone: 'ok' },
      { text: 'GigabitEthernet0/1   10.0.12.1      YES manual up                    up', tone: 'ok' },
      { text: 'GigabitEthernet0/2   unassigned     YES unset  administratively down down', tone: 'err' },
    ],
    color: '#F97316',
    icon: Terminal,
  },
  {
    id: 'ws',
    name: 'Wireshark',
    subtitle: 'Bắt gói ARP / DORA',
    promptPrefix: 'Filter:',
    cmd: 'dhcp || arp || icmp',
    prevPill: 'Filter: arp && eth.dst == ff:ff:ff:ff:ff:ff',
    nextPill: 'Filter: tcp.flags.syn == 1 && tcp.flags.ack == 0',
    windowTitle: 'Wireshark · Capturing from eth0',
    wiresharkRows: [
      {
        no: '1',
        time: '0.000',
        src: '0.0.0.0',
        dst: '255.255.255.255',
        proto: 'DHCP',
        len: '342',
        info: 'DHCP Discover - ID 0x3b8a',
        tint: 'bg-sky-500/12',
      },
      {
        no: '2',
        time: '0.004',
        src: '192.168.10.1',
        dst: '192.168.10.25',
        proto: 'DHCP',
        len: '342',
        info: 'DHCP Offer    - ID 0x3b8a',
        tint: 'bg-emerald-500/10',
      },
      {
        no: '3',
        time: '0.006',
        src: '0.0.0.0',
        dst: '255.255.255.255',
        proto: 'DHCP',
        len: '342',
        info: 'DHCP Request  - ID 0x3b8a',
        tint: 'bg-sky-500/12',
      },
      {
        no: '4',
        time: '0.009',
        src: '192.168.10.1',
        dst: '192.168.10.25',
        proto: 'DHCP',
        len: '342',
        info: 'DHCP ACK      - ID 0x3b8a',
        tint: 'bg-emerald-500/15',
      },
    ],
    wiresharkFooter: 'Frame 1: 342 bytes on wire (2736 bits) · UDP Src: 68, Dst: 67 · Bootstrap Protocol (Discover)',
    color: '#38BDF8',
    icon: Radio,
  },
  {
    id: 'os',
    name: 'Host CLI (1.6)',
    subtitle: 'Windows · macOS · Linux',
    promptPrefix: '$',
    cmd: 'ip -br addr show ens33 && ip route',
    prevPill: 'C:\\Users\\Admin> ipconfig /all',
    nextPill: '$ dig @8.8.8.8 cisco.com A +short',
    windowTitle: 'nhan@ubuntu: ~ — bash',
    promptCursor: 'nhan@ubuntu:~$',
    lines: [
      { text: 'nhan@ubuntu:~$ ip -br addr show ens33 && ip route', tone: 'prompt' },
      { text: 'ens33            UP             192.168.10.25/24 fe80::20c:29ff:fe45:6789/64', tone: 'ok' },
      { text: 'default via 192.168.10.1 dev ens33 proto dhcp metric 100', tone: 'normal' },
      { text: '192.168.10.0/24 dev ens33 proto kernel scope link src 192.168.10.25', tone: 'muted' },
    ],
    color: '#34D399',
    icon: Shield,
  },
  {
    id: 'ansible',
    name: 'Ansible (5.5)',
    subtitle: 'Tự động hóa Cisco IOS',
    promptPrefix: '$',
    cmd: 'ansible-playbook -i inventory.ini backup.yml',
    prevPill: '$ ansible-galaxy collection install cisco.ios',
    nextPill: '$ ansible routers -i inventory.ini -m cisco.ios.ios_facts',
    windowTitle: 'nhan@wsl: ~/netops — bash',
    promptCursor: 'nhan@wsl:~/netops$',
    lines: [
      { text: 'nhan@wsl:~/netops$ ansible-playbook -i inventory.ini backup.yml', tone: 'prompt' },
      { text: 'PLAY [Backup Cisco IOS Configs] ************************************', tone: 'header' },
      { text: 'TASK [cisco.ios.ios_config : Backup running-config] ****************', tone: 'muted' },
      { text: 'ok: [R1]', tone: 'ok' },
      { text: 'PLAY RECAP *********************************************************', tone: 'header' },
      { text: 'R1 : ok=2    changed=0    unreachable=0    failed=0    skipped=0', tone: 'ok' },
    ],
    color: '#A78BFA',
    icon: Wrench,
  },
];

function toneClass(tone?: TerminalLine['tone']): string {
  switch (tone) {
    case 'prompt':
      return 'text-[#93c5fd]';
    case 'header':
      return 'text-white/55';
    case 'ok':
      return 'text-[#6ee7b7]';
    case 'err':
      return 'text-[#fb7185]';
    case 'warn':
      return 'text-[#fbbf24]';
    case 'muted':
      return 'text-white/60';
    default:
      return 'text-[#e6edf3]';
  }
}

/**
 * Interactive 3-column Lab Toolchain Showcase:
 * Left CLI copy stack -> Center glowing SVG connector to tool tabs -> Right real-output terminal / Wireshark capture window.
 */
export default function SetupBento() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const current = TOOL_TABS[activeIdx];

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const yTargets = [32, 82, 132, 182];

  return (
    <section className="space-y-8">
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <h2 className="text-[30px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink">
            Cài đặt một lần,
            <br />
            thực hành trọn khóa
          </h2>
        </div>
        <div className="lg:col-span-6 lg:justify-self-end max-w-md space-y-3">
          <p className="text-[15px] leading-[1.6] text-muted">
            Mỗi bài học gắn trực tiếp với lệnh thật trên <strong className="text-ink font-medium">Packet Tracer</strong>, <strong className="text-ink font-medium">Wireshark</strong>, máy trạm OS và <strong className="text-ink font-medium">Ansible</strong>. Xem hướng dẫn cài &amp; xử lý lỗi chi tiết tại trang Cài đặt Lab.
          </p>
          <a
            href={withBase('/setup')}
            className="rbp-btn-secondary h-9 rounded-[10px] px-3.5 text-xs"
          >
            Mở hướng dẫn tải &amp; cài đặt đầy đủ →
          </a>
        </div>
      </div>

      {/* 3-Column Nested Bento (6-col right terminal so full 80-col Cisco/Wireshark outputs fit cleanly) */}
      <div className="rbp-shell-lg">
        <div className="rbp-inner-lg grid divide-y divide-[var(--hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0 overflow-hidden">
          {/* Col 1: Stacked Command Copy Pill (3 cols) */}
          <div className="lg:col-span-3 p-5 sm:p-6 flex flex-col justify-center gap-3 min-h-[280px] min-w-0">
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--control-soft)] px-4 py-2.5 font-mono text-[11.5px] text-muted truncate select-none">
              {current.prevPill}
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--hairline-strong)] bg-[var(--shell-bg)] px-4 py-3">
              <div className="min-w-0 font-mono text-xs sm:text-[12.5px] text-ink truncate">
                <span className="mr-1.5 font-semibold text-[var(--accent-blue)]">
                  {current.promptPrefix}
                </span>
                {current.cmd}
              </div>
              <button
                type="button"
                onClick={onCopy}
                aria-label="Copy lệnh"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline)] bg-[var(--control-bg)] text-muted hover:text-ink cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[var(--status-ok)]" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>

            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--control-soft)] px-4 py-2.5 font-mono text-[11.5px] text-muted truncate select-none">
              {current.nextPill}
            </div>
          </div>

          {/* Col 2: Orbital Node + Curved Glowing SVG Connector -> Tool Selector (3 cols) */}
          <div className="lg:col-span-3 p-5 sm:p-6 flex items-center justify-between gap-2 min-h-[280px] min-w-0">
            <div className="hidden xl:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--hairline-strong)] bg-[var(--shell-bg)] text-muted">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4" />
                <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4" transform="rotate(60 12 12)" />
                <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4" transform="rotate(120 12 12)" />
                <circle cx="12" cy="12" r="2" fill={current.color} />
              </svg>
            </div>

            <svg
              viewBox="0 0 72 214"
              className="hidden xl:block h-[196px] w-11 shrink-0 overflow-visible"
              aria-hidden="true"
            >
              {yTargets.map((y, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <g key={y}>
                    <path
                      d={`M 0 107 C 28 107, 36 ${y}, 70 ${y}`}
                      fill="none"
                      stroke={isActive ? current.color : 'var(--hairline-strong)'}
                      strokeWidth={isActive ? 1.8 : 1}
                      opacity={isActive ? 1 : 0.7}
                    />
                    <circle
                      cx="70"
                      cy={y}
                      r={isActive ? 3 : 2}
                      fill={isActive ? current.color : 'var(--fg-subtle)'}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="flex-1 min-w-0 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1.5 space-y-1">
              {TOOL_TABS.map((tab, idx) => {
                const Icon = tab.icon;
                const active = idx === activeIdx;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`flex w-full items-center gap-2.5 rounded-[11px] px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--bg)] border border-[var(--hairline-strong)] text-ink'
                        : 'border border-transparent text-muted hover:text-ink'
                    }`}
                  >
                    <Icon
                      className="h-4 w-4 shrink-0"
                      style={{ color: active ? tab.color : undefined }}
                    />
                    <span className="truncate text-xs sm:text-[13px] font-medium">
                      {tab.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Col 3: Authentic Real-Output Terminal / Wireshark Capture Window (6 cols) */}
          <div className="lg:col-span-6 p-4 sm:p-5 flex items-center justify-center min-h-[280px] min-w-0">
            <div className="w-full rounded-[15px] border border-[var(--cli-border)] bg-[var(--cli-bg)] overflow-hidden shadow-lg">
              {/* Authentic Window Titlebar */}
              <div className="flex items-center justify-between gap-2 border-b border-[var(--cli-border)] bg-[var(--cli-header)] px-3.5 py-2">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <span className="font-mono text-[10.5px] text-white/60 truncate">
                  {current.windowTitle}
                </span>
                <span className="w-8 shrink-0" />
              </div>

              {current.id === 'ws' && current.wiresharkRows ? (
                /* Authentic Wireshark Display Filter + Packet List Pane */
                <div className="font-mono text-[9.5px] text-[#e6edf3]">
                  <div className="flex items-center gap-2 border-b border-white/10 bg-emerald-950/55 px-3 py-1.5">
                    <span className="text-[10px] text-emerald-300/80">Display Filter:</span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-200 font-semibold">
                      {current.cmd}
                    </span>
                  </div>
                  <div tabIndex={0} className="overflow-x-auto">
                    <table className="w-full border-collapse text-left whitespace-pre">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.04] text-[9.5px] text-white/55">
                          <th className="px-2 py-1 font-medium">No.</th>
                          <th className="px-1.5 py-1 font-medium">Time</th>
                          <th className="px-1.5 py-1 font-medium">Source</th>
                          <th className="px-1.5 py-1 font-medium">Destination</th>
                          <th className="px-1.5 py-1 font-medium">Proto</th>
                          <th className="px-1.5 py-1 font-medium">Len</th>
                          <th className="px-2 py-1 font-medium">Info</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05]">
                        {current.wiresharkRows.map((row) => (
                          <tr key={row.no} className={row.tint}>
                            <td className="px-2 py-1 text-white/75">{row.no}</td>
                            <td className="px-1.5 py-1 text-white/60">{row.time}</td>
                            <td className="px-1.5 py-1 text-sky-300">{row.src}</td>
                            <td className="px-1.5 py-1 text-emerald-300">{row.dst}</td>
                            <td className="px-1.5 py-1 font-semibold text-amber-300">{row.proto}</td>
                            <td className="px-1.5 py-1 text-white/60">{row.len}</td>
                            <td className="px-2 py-1 text-[#e6edf3]">{row.info}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="border-t border-white/10 bg-white/[0.03] px-3 py-1.5 text-[9.5px] text-white/55 truncate">
                    {current.wiresharkFooter}
                  </div>
                </div>
              ) : (
                /* Authentic Monospace Non-Wrapping Terminal Output */
                <div tabIndex={0} className="overflow-x-auto p-3.5 font-mono text-[10px] leading-[1.6] text-[#e6edf3]">
                  <pre className="m-0 whitespace-pre">
                    {(current.lines ?? []).map((line, i) => (
                      <div key={i} className={toneClass(line.tone)}>
                        {line.text}
                      </div>
                    ))}
                  </pre>
                  {current.promptCursor && (
                    <div className="mt-1 flex items-center gap-1 text-[#93c5fd]">
                      <span>{current.promptCursor}</span>
                      <span className="inline-block h-3.5 w-1.5 bg-[#93c5fd] animate-pulse" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
