import React, { useState } from 'react';
import { Check, Copy, Radio, Shield, Terminal, Wrench } from 'lucide-react';
import { withBase } from '@/lib/url';

interface ToolTab {
  id: string;
  name: string;
  subtitle: string;
  cmd: string;
  terminalTitle: string;
  terminalLines: string[];
  color: string;
  icon: typeof Terminal;
}

const TOOL_TABS: ToolTab[] = [
  {
    id: 'pt',
    name: 'Packet Tracer',
    subtitle: 'Lab chính · Simulation',
    cmd: 'show ip interface brief',
    terminalTitle: '~/ccna-lab · R1#',
    terminalLines: [
      'R1# show ip interface brief',
      'GigabitEthernet0/0  192.168.10.1  YES manual up  up',
      'GigabitEthernet0/1  10.0.12.1     YES manual up  up',
    ],
    color: '#F97316',
    icon: Terminal,
  },
  {
    id: 'ws',
    name: 'Wireshark',
    subtitle: 'Bắt gói ARP / DORA',
    cmd: 'dhcp || arp || icmp',
    terminalTitle: '~/wireshark · Display Filter',
    terminalLines: [
      'No.  Src → Dst               Info',
      '1    0.0.0.0 → .255          DHCP Discover',
      '2    192.168.10.1 → .10.21   DHCP Offer',
    ],
    color: '#38BDF8',
    icon: Radio,
  },
  {
    id: 'os',
    name: 'Host CLI (1.6)',
    subtitle: 'Windows · macOS · Linux',
    cmd: 'ip addr && ip route',
    terminalTitle: '~/ubuntu-client · bash',
    terminalLines: [
      '$ ip -br addr show ens33',
      'ens33  UP  192.168.10.25/24',
      'default via 192.168.10.1 dev ens33 proto dhcp',
    ],
    color: '#34D399',
    icon: Shield,
  },
  {
    id: 'ansible',
    name: 'Ansible (5.5)',
    subtitle: 'Tự động hóa Cisco IOS',
    cmd: 'ansible-galaxy collection install cisco.ios',
    terminalTitle: '~/ansible-netops · wsl2',
    terminalLines: [
      '$ ansible-playbook -i inventory.ini backup.yml',
      'PLAY [Backup Cisco IOS Configs] ***********',
      'ok: [R1] => {"changed": false, "ios_version": "15.1"}',
    ],
    color: '#A78BFA',
    icon: Wrench,
  },
];

/**
 * Clean-room recreation of pro.reactbits.dev's "Set it up once, then just ask" 3-column dark bento
 * (step_19_shot_3.png): Left CLI copy stack -> Center curved SVG glowing connector to tool tabs -> Right macOS terminal preview.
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

  // Y coordinates for the 4 connector curves in SVG viewBox 0..200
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
            Mở hướng dẫn cài đặt đầy đủ →
          </a>
        </div>
      </div>

      {/* 3-Column Dark Nested Bento */}
      <div className="rbp-shell-lg">
        <div className="rbp-inner-lg grid divide-y divide-[var(--hairline)] lg:grid-cols-3 lg:divide-x lg:divide-y-0 overflow-hidden">
          {/* Col 1: Stacked Command Copy Pill */}
          <div className="p-6 sm:p-8 flex flex-col justify-center gap-3 min-h-[260px]">
            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--control-soft)] px-4 py-2.5 font-mono text-xs text-muted/50 truncate select-none">
              $ ping 192.168.10.1
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--hairline-strong)] bg-[var(--shell-bg)] px-4 py-3">
              <div className="min-w-0 font-mono text-xs sm:text-[13px] text-ink truncate">
                <span className="mr-2 text-[var(--accent-blue)]">$</span>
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

            <div className="rounded-xl border border-[var(--hairline)] bg-[var(--control-soft)] px-4 py-2.5 font-mono text-xs text-muted/50 truncate select-none">
              $ copy running-config startup-config
            </div>
          </div>

          {/* Col 2: Orbital Node + Curved Glowing SVG Connector -> Tool Selector */}
          <div className="p-6 sm:p-8 flex items-center justify-between gap-2 min-h-[260px]">
            {/* Left Hub Node */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--hairline-strong)] bg-[var(--shell-bg)] text-muted">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4" />
                <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4" transform="rotate(60 12 12)" />
                <ellipse cx="12" cy="12" rx="9.5" ry="4" stroke="currentColor" strokeWidth="1.4" transform="rotate(120 12 12)" />
                <circle cx="12" cy="12" r="2" fill={current.color} />
              </svg>
            </div>

            {/* Curved Connector SVG */}
            <svg
              viewBox="0 0 88 214"
              className="hidden sm:block h-[200px] w-16 shrink-0 overflow-visible"
              aria-hidden="true"
            >
              {yTargets.map((y, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <g key={y}>
                    <path
                      d={`M 0 107 C 36 107, 44 ${y}, 86 ${y}`}
                      fill="none"
                      stroke={isActive ? current.color : 'var(--hairline-strong)'}
                      strokeWidth={isActive ? 1.8 : 1}
                      opacity={isActive ? 1 : 0.7}
                    />
                    <circle
                      cx="86"
                      cy={y}
                      r={isActive ? 3 : 2}
                      fill={isActive ? current.color : 'var(--fg-subtle)'}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Right Interactive Tool Tabs */}
            <div className="flex-1 rounded-[16px] border border-[var(--hairline)] bg-[var(--shell-bg)] p-1.5 space-y-1">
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

          {/* Col 3: macOS Terminal Preview Window */}
          <div className="p-6 sm:p-8 flex items-center justify-center min-h-[260px]">
            <div className="w-full rounded-[16px] border border-[var(--hairline)] bg-[var(--cli-bg)] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--cli-border)] bg-[var(--cli-header)] px-3.5 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="font-mono text-[11px] text-white/45 truncate">
                  {current.terminalTitle}
                </span>
                <span className="w-8" />
              </div>
              <div className="p-4 space-y-1.5 font-mono text-[11.5px] leading-relaxed text-[#e6edf3]">
                {current.terminalLines.map((line, i) => (
                  <div
                    key={i}
                    className={`truncate ${
                      i === 0 ? 'text-[#93c5fd]' : i === 1 ? 'text-[#6ee7b7]' : 'text-white/70'
                    }`}
                  >
                    {line}
                  </div>
                ))}
                <div className="pt-1 flex items-center gap-1 text-white/40">
                  <span>&gt;</span>
                  <span className="inline-block h-3.5 w-1.5 bg-[#93c5fd] animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
