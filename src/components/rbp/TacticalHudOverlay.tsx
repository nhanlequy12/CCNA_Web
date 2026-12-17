import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Cable,
  Check,
  Copy,
  FileCheck2,
  Layers,
  Moon,
  Search,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';
import { GLOSSARY } from '@/data/glossary';
import { getSavedTheme, resolveIsDark, setThemeWithWave, THEME_EVENT } from '@/lib/theme';
import { withBase } from '@/lib/url';

interface SelectionHudState {
  text: string;
  x: number;
  y: number;
  flipBelow: boolean;
  bytes: number;
  badge: string;
  headline: string;
  subline?: string;
}

interface RadialWheelState {
  x: number;
  y: number;
  hasSelection: boolean;
  selectedText: string;
  scrolled: boolean;
}

const WELL_KNOWN_PORTS: Record<number, string> = {
  20: 'FTP-Data',
  21: 'FTP',
  22: 'SSH',
  23: 'Telnet',
  25: 'SMTP',
  53: 'DNS',
  67: 'DHCP Srv',
  68: 'DHCP Cli',
  69: 'TFTP',
  80: 'HTTP',
  110: 'POP3',
  123: 'NTP',
  143: 'IMAP',
  161: 'SNMP',
  162: 'SNMP Trap',
  179: 'BGP',
  443: 'HTTPS',
  514: 'Syslog',
  520: 'RIP',
  3389: 'RDP',
};

function normalizeTerm(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function isEditableOrPassthrough(el: Element | null): boolean {
  if (!el) return false;
  if (el.closest('[data-cursor-passthrough="true"]')) return true;
  if (el.closest('[data-tactical-hud="true"]')) return true;
  if (el.closest('input, textarea, select, [contenteditable="true"]')) return true;
  return false;
}

function emitFxPulse(x: number, y: number, label: string, kind: 'ok' | 'info' | 'storm' = 'ok') {
  window.dispatchEvent(
    new CustomEvent('ccna-fx-pulse', {
      detail: { x, y, label, kind },
    })
  );
}

function analyzeSelection(rawText: string): {
  badge: string;
  headline: string;
  subline?: string;
} {
  const clean = rawText.trim().replace(/^["'`([{\s]+|["'`)\]},.;:!?\s]+$/g, '');

  // 1. IPv4 or IPv4/CIDR
  const ipv4Match = clean.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/);
  if (ipv4Match) {
    const octets = [1, 2, 3, 4].map((i) => Number(ipv4Match[i]));
    const prefix = ipv4Match[5] !== undefined ? Number(ipv4Match[5]) : null;
    if (octets.every((o) => o >= 0 && o <= 255) && (prefix === null || (prefix >= 0 && prefix <= 32))) {
      const bin = octets.map((o) => o.toString(2).padStart(8, '0')).join('.');
      let scope = 'Public IPv4';
      if (octets[0] === 10 || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) || (octets[0] === 192 && octets[1] === 168)) {
        scope = 'Private RFC 1918';
      } else if (octets[0] === 127) {
        scope = 'Loopback';
      } else if (octets[0] === 169 && octets[1] === 254) {
        scope = 'APIPA Link-Local';
      } else if (octets[0] >= 224 && octets[0] <= 239) {
        scope = 'Multicast (Class D)';
      }
      return {
        badge: prefix !== null ? `IPv4 /${prefix}` : 'IPv4 X-RAY',
        headline: scope,
        subline: bin,
      };
    }
  }

  // 2. Binary 4..16 bits
  if (/^[01]{4,16}$/.test(clean)) {
    const dec = parseInt(clean, 2);
    return {
      badge: 'BIN → DEC',
      headline: `${clean}₂ = ${dec}₁₀ · 0x${dec.toString(16).toUpperCase()}`,
    };
  }

  // 3. Hex literal 0x..
  if (/^0x[0-9a-f]{1,4}$/i.test(clean)) {
    const dec = parseInt(clean, 16);
    const bits = dec <= 255 ? 8 : 16;
    return {
      badge: 'HEX → BIN',
      headline: `${clean.toUpperCase()} = ${dec}₁₀`,
      subline: `${dec.toString(2).padStart(bits, '0')}₂`,
    };
  }

  // 4. Decimal 0..65535 (with well-known CCNA port recognition)
  if (/^\d{1,5}$/.test(clean)) {
    const dec = Number(clean);
    if (dec >= 0 && dec <= 65535) {
      const bits = dec <= 255 ? 8 : 16;
      const portName = WELL_KNOWN_PORTS[dec];
      return {
        badge: portName ? `PORT · ${portName}` : 'DEC → BIN',
        headline: `${dec}₁₀ = ${dec.toString(2).padStart(bits, '0')}₂ · 0x${dec.toString(16).toUpperCase().padStart(2, '0')}`,
      };
    }
  }

  // 5. Instant CCNA Glossary match (acronyms & terms)
  if (clean.length >= 2 && clean.length <= 40) {
    const needle = normalizeTerm(clean);
    const hit = GLOSSARY.find((entry) => {
      const full = normalizeTerm(entry.term);
      const shortTerm = full.split('(')[0].trim();
      return (
        shortTerm === needle ||
        full === needle ||
        shortTerm.split(/[\s/&]+/).includes(needle) ||
        (needle.length >= 4 && full.includes(needle))
      );
    });
    if (hit) {
      return {
        badge: `CCNA · ${hit.objectiveCode}`,
        headline: hit.term.split('(')[0].trim(),
        subline: hit.viMeaning,
      };
    }
  }

  const bytes = new TextEncoder().encode(rawText.trim()).length;
  return {
    badge: `FRAME · ${bytes}B`,
    headline: rawText.trim().length > 34 ? `${rawText.trim().slice(0, 34)}…` : rawText.trim(),
  };
}

/**
 * Interactive Tactical HUD Overlay:
 * 1) Text Selection (`bôi đen`) CCNA X-Ray Pill — decodes IPv4/Binary/Hex/Ports & looks up CCNA Glossary inline
 * 2) Right-Click (`chuột phải`) Cisco Tactical Radial Command Wheel — 6 orbital actions with live SVG radar sector
 *    (Shift + Right-Click always preserves the native browser context menu)
 */
export default function TacticalHudOverlay() {
  const [selectionHud, setSelectionHud] = useState<SelectionHudState | null>(null);
  const [copiedSel, setCopiedSel] = useState(false);
  const [wheel, setWheel] = useState<RadialWheelState | null>(null);
  const [activeWedge, setActiveWedge] = useState<number | null>(null);
  const [isDark, setIsDark] = useState(false);
  const wheelRef = useRef<RadialWheelState | null>(null);
  wheelRef.current = wheel;

  useEffect(() => {
    const syncTheme = () => setIsDark(resolveIsDark(getSavedTheme()));
    syncTheme();
    window.addEventListener(THEME_EVENT, syncTheme);
    return () => window.removeEventListener(THEME_EVENT, syncTheme);
  }, []);

  // Text selection listener (bôi đen -> X-Ray Pill)
  useEffect(() => {
    const updateSelectionHud = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        setSelectionHud(null);
        return;
      }
      const text = sel.toString().trim();
      if (text.length < 2 || text.length > 220) {
        setSelectionHud(null);
        return;
      }
      const anchorEl =
        sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
      if (isEditableOrPassthrough(anchorEl ?? null)) {
        setSelectionHud(null);
        return;
      }

      const rect = sel.getRangeAt(0).getBoundingClientRect();
      if (rect.width < 8 || rect.height < 6) {
        setSelectionHud(null);
        return;
      }

      const centerX = Math.max(175, Math.min(window.innerWidth - 175, rect.left + rect.width / 2));
      const flipBelow = rect.top < 165;
      const y = flipBelow ? rect.bottom + 12 : rect.top - 12;
      const bytes = new TextEncoder().encode(text).length;
      const info = analyzeSelection(text);

      setCopiedSel(false);
      setSelectionHud({
        text,
        x: centerX,
        y,
        flipBelow,
        bytes,
        badge: info.badge,
        headline: info.headline,
        subline: info.subline,
      });
    };

    let timer = 0;
    const scheduleCheck = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(updateSelectionHud, 18);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-tactical-hud="true"]')) return;
      if (e.button === 0) {
        setSelectionHud(null);
      }
    };

    const onScrollOrKey = (e: Event) => {
      if (e.type === 'keydown' && (e as KeyboardEvent).key === 'Escape') {
        setSelectionHud(null);
        setWheel(null);
        return;
      }
      if (e.type === 'scroll') {
        setSelectionHud(null);
        setWheel(null);
      }
    };

    document.addEventListener('mouseup', scheduleCheck);
    document.addEventListener('keyup', scheduleCheck);
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('scroll', onScrollOrKey, { passive: true });
    window.addEventListener('keydown', onScrollOrKey);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mouseup', scheduleCheck);
      document.removeEventListener('keyup', scheduleCheck);
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('scroll', onScrollOrKey);
      window.removeEventListener('keydown', onScrollOrKey);
    };
  }, []);

  // Right-click Radial Command Wheel listener (desktop fine pointer only; Shift+RightClick keeps native menu)
  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fineMq.matches) return;

    const onContextMenu = (e: MouseEvent) => {
      if (e.shiftKey) return; // Escape hatch for native browser menu
      if (e.target instanceof Element && isEditableOrPassthrough(e.target)) return;

      e.preventDefault();
      const pad = 128;
      const cx = Math.max(pad, Math.min(window.innerWidth - pad, e.clientX));
      const cy = Math.max(pad, Math.min(window.innerHeight - pad, e.clientY));
      const selText = window.getSelection()?.toString().trim() ?? '';

      setSelectionHud(null);
      setActiveWedge(null);
      setWheel({
        x: cx,
        y: cy,
        hasSelection: selText.length >= 1,
        selectedText: selText,
        scrolled: window.scrollY > 180,
      });
      emitFxPulse(cx, cy, 'CMD · WHEEL', 'info');
    };

    const onPointerMove = (e: PointerEvent) => {
      const cur = wheelRef.current;
      if (!cur) return;
      const dx = e.clientX - cur.x;
      const dy = e.clientY - cur.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 24 || dist > 165) {
        setActiveWedge(null);
        return;
      }
      // Angle with 0deg at top (12 o'clock), clockwise 0..360
      const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
      const idx = Math.floor(((deg + 30) % 360) / 60);
      setActiveWedge(idx);
    };

    const onGlobalPointerDown = (e: PointerEvent) => {
      if (!wheelRef.current) return;
      if (e.button === 2) return;
      if (e.target instanceof Element && e.target.closest('[data-radial-wheel="true"]')) return;
      setWheel(null);
      setActiveWedge(null);
    };

    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onGlobalPointerDown);

    return () => {
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onGlobalPointerDown);
    };
  }, []);

  const wheelItems = useMemo(() => {
    if (!wheel) return [];
    return [
      {
        id: 'search',
        label: 'Tìm nhanh',
        short: 'Ctrl+K',
        icon: Search,
        run: () => {
          window.dispatchEvent(
            new CustomEvent('ccna-open-search', {
              detail: { query: wheel.hasSelection ? wheel.selectedText.slice(0, 40) : '' },
            })
          );
        },
      },
      {
        id: 'theme',
        label: isDark ? 'Chế độ Sáng' : 'Chế độ Tối',
        short: 'Theme',
        icon: isDark ? Sun : Moon,
        run: () => {
          const nextDark = setThemeWithWave(isDark ? 'light' : 'dark', {
            x: wheel.x,
            y: wheel.y,
          });
          setIsDark(nextDark);
        },
      },
      {
        id: 'labs',
        label: 'Đấu dây Lab',
        short: 'RJ45',
        icon: Cable,
        run: () => {
          window.location.href = withBase('/labs');
        },
      },
      {
        id: 'top-or-exam',
        label: wheel.scrolled ? 'Lên đầu trang' : 'Thi thử 120p',
        short: wheel.scrolled ? 'TOP' : 'EXAM',
        icon: wheel.scrolled ? ArrowUp : FileCheck2,
        run: () => {
          if (wheel.scrolled) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            window.location.href = withBase('/exam');
          }
        },
      },
      {
        id: 'subnetting',
        label: 'Subnetting',
        short: 'CIDR',
        icon: Target,
        run: () => {
          window.location.href = withBase('/subnetting');
        },
      },
      {
        id: 'copy-or-fc',
        label: wheel.hasSelection ? 'Copy vùng chọn' : 'Flashcard',
        short: wheel.hasSelection ? 'COPY' : 'SM-2',
        icon: wheel.hasSelection ? Copy : Layers,
        run: () => {
          if (wheel.hasSelection) {
            navigator.clipboard?.writeText(wheel.selectedText).catch(() => {});
          } else {
            window.location.href = withBase('/flashcards');
          }
        },
      },
    ];
  }, [wheel, isDark]);

  const handleCopySelection = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!selectionHud) return;
    const rect = e.currentTarget.getBoundingClientRect();
    navigator.clipboard?.writeText(selectionHud.text).catch(() => {});
    setCopiedSel(true);
    emitFxPulse(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      `COPIED · ${selectionHud.bytes}B`,
      'ok'
    );
    window.setTimeout(() => {
      setSelectionHud(null);
      setCopiedSel(false);
    }, 620);
  };

  const handleSearchSelection = () => {
    if (!selectionHud) return;
    const q = selectionHud.text.slice(0, 48);
    setSelectionHud(null);
    window.dispatchEvent(new CustomEvent('ccna-open-search', { detail: { query: q } }));
  };

  const executeWheelItem = (idx: number, e?: React.MouseEvent) => {
    const item = wheelItems[idx];
    if (!item || !wheel) return;
    const bx = e ? e.clientX : wheel.x;
    const by = e ? e.clientY : wheel.y;
    emitFxPulse(bx, by, `EXEC · ${item.short}`, 'ok');
    setWheel(null);
    setActiveWedge(null);
    item.run();
  };

  return (
    <>
      {/* 1. Text-Selection (`bôi đen`) CCNA X-Ray Pill */}
      {selectionHud && (
        <div
          data-tactical-hud="true"
          data-selection-hud="true"
          className="ccna-sel-hud"
          style={{
            left: `${selectionHud.x}px`,
            top: `${selectionHud.y}px`,
            transform: selectionHud.flipBelow
              ? 'translate(-50%, 0)'
              : 'translate(-50%, -100%)',
          }}
        >
          <div className="ccna-sel-hud__inner">
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-sky-400/35 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-600 dark:text-sky-300">
                <Sparkles className="h-2.5 w-2.5" />
                {selectionHud.badge}
              </span>
              <div className="min-w-0 space-y-0.5">
                <div className="truncate font-mono text-[11px] font-semibold text-ink">
                  {selectionHud.headline}
                </div>
                {selectionHud.subline && (
                  <div className="max-w-[270px] truncate text-[11px] text-muted">
                    {selectionHud.subline}
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 border-l border-[var(--hairline)] pl-2">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleCopySelection}
                className="inline-flex h-7 items-center gap-1 rounded-[7px] bg-[var(--control-bg)] px-2 text-[11px] font-medium text-ink transition-colors hover:bg-[var(--control-hover)] cursor-pointer"
              >
                {copiedSel ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--status-ok)]" />
                    <span className="text-[var(--status-ok)]">Đã copy</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleSearchSelection}
                className="inline-flex h-7 items-center gap-1 rounded-[7px] bg-[var(--accent-blue-soft)] px-2 text-[11px] font-medium text-[var(--accent-blue)] transition-opacity hover:opacity-85 cursor-pointer"
              >
                <Search className="h-3 w-3" />
                <span>Tìm</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Right-Click (`chuột phải`) Cisco Tactical Radial Command Wheel */}
      {wheel && (
        <div
          data-tactical-hud="true"
          data-radial-wheel="true"
          className="ccna-radial-wheel"
          style={{ left: `${wheel.x}px`, top: `${wheel.y}px` }}
          role="menu"
          aria-label="Vòng lệnh nhanh CCNA"
        >
          {/* SVG Radar Ring + Live Rotating Aim Sector */}
          <svg
            width="236"
            height="236"
            viewBox="-118 -118 236 236"
            className="pointer-events-none absolute -left-[118px] -top-[118px] overflow-visible"
            aria-hidden="true"
          >
            <circle
              cx="0"
              cy="0"
              r="96"
              fill="var(--bg)"
              fillOpacity="0.82"
              stroke="var(--hairline-strong)"
              strokeWidth="1"
            />
            <circle
              cx="0"
              cy="0"
              r="60"
              fill="none"
              stroke="var(--hairline)"
              strokeDasharray="3 4"
              strokeWidth="1"
            />
            {activeWedge !== null && (
              <path
                d="M 0 0 L -46 -80 A 92 92 0 0 1 46 -80 Z"
                fill="var(--accent-blue)"
                fillOpacity="0.16"
                stroke="var(--accent-blue)"
                strokeOpacity="0.55"
                strokeWidth="1.2"
                style={{
                  transform: `rotate(${activeWedge * 60}deg)`,
                  transition: 'transform 150ms cubic-bezier(0.23, 1, 0.32, 1)',
                }}
              />
            )}
          </svg>

          {/* Center Tactical Hub */}
          <button
            type="button"
            onClick={() => {
              setWheel(null);
              setActiveWedge(null);
            }}
            className="ccna-radial-hub"
            title="Đóng vòng lệnh (Shift + Chuột phải để mở menu gốc trình duyệt)"
          >
            <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
              {activeWedge !== null ? wheelItems[activeWedge]?.short : 'CCNA HUD'}
            </span>
            <span className="mt-0.5 max-w-[74px] truncate text-[10px] font-semibold text-ink">
              {activeWedge !== null ? wheelItems[activeWedge]?.label : 'Chọn lệnh'}
            </span>
            <span className="mt-0.5 font-mono text-[8px] text-muted">Shift+RC: gốc</span>
          </button>

          {/* 6 Orbital Command Nodes */}
          {wheelItems.map((item, idx) => {
            const Icon = item.icon;
            const rad = ((idx * 60 - 90) * Math.PI) / 180;
            const ox = Math.cos(rad) * 86;
            const oy = Math.sin(rad) * 86;
            const isActive = activeWedge === idx;

            return (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                data-active={isActive ? 'true' : 'false'}
                style={
                  {
                    '--wx': `${ox.toFixed(1)}px`,
                    '--wy': `${oy.toFixed(1)}px`,
                    '--wi': idx,
                  } as React.CSSProperties
                }
                onMouseEnter={() => setActiveWedge(idx)}
                onClick={(e) => executeWheelItem(idx, e)}
                className="ccna-radial-node"
                title={item.label}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[10px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
