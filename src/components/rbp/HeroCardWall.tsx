import React from 'react';

const WALL_TILES = [
  { tag: 'IOS CLI', title: 'show ip int brief', mono: 'Gi0/0  192.168.10.1  up/up', accent: '#3B82F6' },
  { tag: 'DOMAIN 1.1', title: 'Duplex & CRC', mono: 'Full-duplex, 1000Mb/s · 0 CRC', accent: '#66C9FF' },
  { tag: 'SUBNET', title: 'VLSM /25 · /26', mono: '192.168.50.0/25 → .128/26', accent: '#93C5FD' },
  { tag: 'IPV6', title: 'Modified EUI-64', mono: '2001:db8:1::20c:29ff:fe45:6789', accent: '#38BDF8' },
  { tag: 'WIRESHARK', title: 'DHCPv4 DORA', mono: 'Discover → Offer → Req → ACK', accent: '#34D399' },
  { tag: 'WI-FI 1.5', title: '2.4 GHz 1 · 6 · 11', mono: 'WPA3-SAE · PMF 802.11w', accent: '#60A5FA' },
  { tag: 'OSI L2', title: 'Ethernet II Frame', mono: 'Dst MAC · Src MAC · 0x0800 · FCS', accent: '#A78BFA' },
  { tag: 'RELAY 1.7', title: 'ip helper-address', mono: 'giaddr = 192.168.10.1 → .99.10', accent: '#3B82F6' },
  { tag: 'CLIENT 1.6', title: 'Win / macOS / Linux', mono: 'ip addr · ip route · dig · tracert', accent: '#66C9FF' },
  { tag: 'STAGE 0', title: 'Binary & Hex', mono: '11100000 = 224 · 0xAC = 172', accent: '#93C5FD' },
  { tag: 'FIBER DOM', title: 'Optical dBm', mono: 'Tx -4.8 dBm · Rx -11.2 dBm', accent: '#34D399' },
  { tag: 'SM-2 DECK', title: 'Spaced Repetition', mono: 'Again · Hard · Good · Easy', accent: '#F59E0B' },
];

/**
 * Tilted dimmed mosaic wall behind the Hero matching pro.reactbits.dev's
 * "Featured library previews" atmospheric backdrop fading seamlessly into #0A0A0A.
 */
export default function HeroCardWall() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div
        className="absolute inset-x-[-8%] -top-10 -bottom-16 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 opacity-[0.22] dark:opacity-[0.28]"
        style={{
          transform: 'perspective(1200px) rotateX(14deg) rotateZ(-4deg) scale(1.06)',
          maskImage:
            'radial-gradient(ellipse 72% 62% at 50% 45%, transparent 18%, rgba(0,0,0,0.45) 56%, rgba(0,0,0,0.92) 86%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 62% at 50% 45%, transparent 18%, rgba(0,0,0,0.45) 56%, rgba(0,0,0,0.92) 86%, transparent 100%)',
        }}
      >
        {WALL_TILES.map((tile, idx) => (
          <div
            key={idx}
            className="rounded-[20px] p-1.5 bg-[var(--shell-bg)] border border-[var(--hairline)]"
          >
            <div className="h-36 rounded-[14px] bg-[var(--bg)] border border-[var(--hairline)] p-4 flex flex-col justify-between overflow-hidden relative">
              <div
                className="absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl opacity-30"
                style={{ backgroundColor: tile.accent }}
              />
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-muted">
                  {tile.tag}
                </span>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tile.accent }} />
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight text-ink">{tile.title}</div>
                <div className="mt-1 truncate font-mono text-[11px] text-muted">{tile.mono}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Seamless edge fade into #0A0A0A / #FFFFFF */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, var(--bg) 0%, transparent 18%, transparent 72%, var(--bg) 100%)',
        }}
      />
    </div>
  );
}
