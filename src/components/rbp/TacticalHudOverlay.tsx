import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BookMarked,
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
  X,
} from 'lucide-react';
import type { GlossaryEntry } from '@/data/glossary';
import { getSavedTheme, resolveIsDark, THEME_EVENT, toggleThemeWithWave } from '@/lib/theme';
import { withBase } from '@/lib/url';

let glossaryCache: GlossaryEntry[] | null = null;
let glossaryPromise: Promise<GlossaryEntry[]> | null = null;

function loadGlossary(): Promise<GlossaryEntry[]> {
  if (glossaryCache) return Promise.resolve(glossaryCache);
  if (!glossaryPromise) {
    glossaryPromise = import('@/data/glossary').then((m) => {
      glossaryCache = m.GLOSSARY;
      return m.GLOSSARY;
    });
  }
  return glossaryPromise;
}

interface SelectionHudState {
  text: string;
  x: number;
  y: number;
  flipBelow: boolean;
  bytes: number;
  badge: string;
  headline: string;
  subline?: string;
  explanation?: string;
  glossaryHref?: string;
  source?: 'selection' | 'glossary';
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

function findGlossaryEntry(
  list: GlossaryEntry[],
  canonicalTerm: string
): GlossaryEntry | undefined {
  const exact = list.find((entry) => entry.term === canonicalTerm);
  if (exact) return exact;
  const needle = normalizeTerm(canonicalTerm);
  return list.find((entry) => {
    const full = normalizeTerm(entry.term);
    const shortTerm = full.split('(')[0].trim();
    return full === needle || shortTerm === needle;
  });
}

function isEditableOrLabCanvas(el: Element | null): boolean {
  if (!el) return false;
  if (el.closest('[data-cursor-passthrough="true"]')) return true;
  if (el.closest('input, textarea, select, [contenteditable="true"]')) return true;
  return false;
}

function isModalDialogOpen(): boolean {
  return Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
}

function emitFxPulse(x: number, y: number, label: string, kind: 'ok' | 'info' | 'storm' = 'ok') {
  window.dispatchEvent(
    new CustomEvent('ccna-fx-pulse', {
      detail: { x, y, label, kind },
    })
  );
}

function analyzeSelection(
  rawText: string,
  glossary: GlossaryEntry[] | null
): {
  badge: string;
  headline: string;
  subline?: string;
  needsGlossary?: boolean;
} {
  const clean = rawText.trim().replace(/^["'`([{\s]+|["'`)\]},.;:!?\s]+$/g, '');

  // 1. IPv4 or IPv4/CIDR
  const ipv4Match = clean.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?$/);
  if (ipv4Match) {
    const octets = [1, 2, 3, 4].map((i) => Number(ipv4Match[i]));
    const prefix = ipv4Match[5] !== undefined ? Number(ipv4Match[5]) : null;
    if (
      octets.every((o) => o >= 0 && o <= 255) &&
      (prefix === null || (prefix >= 0 && prefix <= 32))
    ) {
      const bin = octets.map((o) => o.toString(2).padStart(8, '0')).join('.');
      let scope = 'Public IPv4';
      if (
        octets[0] === 10 ||
        (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) ||
        (octets[0] === 192 && octets[1] === 168)
      ) {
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
        headline: `${dec}₁₀ = ${dec.toString(2).padStart(bits, '0')}₂ · 0x${dec
          .toString(16)
          .toUpperCase()
          .padStart(2, '0')}`,
      };
    }
  }

  // 5. Instant CCNA Glossary match (lazy-loaded once on first non-numeric text highlight)
  if (clean.length >= 2 && clean.length <= 40) {
    if (!glossary) {
      const bytes = new TextEncoder().encode(rawText.trim()).length;
      return {
        badge: `FRAME · ${bytes}B`,
        headline: rawText.trim().length > 34 ? `${rawText.trim().slice(0, 34)}…` : rawText.trim(),
        needsGlossary: true,
      };
    }
    const needle = normalizeTerm(clean);
    const hit = glossary.find((entry) => {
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
 * 1) High-contrast Text Selection (`bôi đen`) CCNA X-Ray Pill — decodes IPv4/Binary/Hex/Ports & Glossary inline
 * 2) Right-Click (`chuột phải`) Cisco Tactical Radial Command Wheel — 6 orbital actions + full pie-slice click zone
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
  const selectionHudRef = useRef<SelectionHudState | null>(null);
  selectionHudRef.current = selectionHud;
  const glossClickSeqRef = useRef(0);

  useEffect(() => {
    const syncTheme = () => {
      const domDark = document.documentElement.classList.contains('dark');
      setIsDark(domDark || resolveIsDark(getSavedTheme()));
    };
    const syncFromDom = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    window.addEventListener(THEME_EVENT, syncFromDom);
    const observer = new MutationObserver(syncFromDom);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      window.removeEventListener(THEME_EVENT, syncFromDom);
      observer.disconnect();
    };
  }, []);

  // Text selection listener (bôi đen -> high-contrast X-Ray Pill)
  useEffect(() => {
    const updateSelectionHud = () => {
      if (isModalDialogOpen()) {
        setSelectionHud(null);
        return;
      }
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
      if (
        isEditableOrLabCanvas(anchorEl ?? null) ||
        anchorEl?.closest('[data-tactical-hud="true"]')
      ) {
        setSelectionHud(null);
        return;
      }

      const rect = sel.getRangeAt(0).getBoundingClientRect();
      if (rect.width < 8 || rect.height < 6) {
        setSelectionHud(null);
        return;
      }

      const centerX = Math.max(190, Math.min(window.innerWidth - 190, rect.left + rect.width / 2));
      const flipBelow = rect.top < 175;
      const y = flipBelow ? rect.bottom + 14 : rect.top - 14;
      const bytes = new TextEncoder().encode(text).length;
      const info = analyzeSelection(text, glossaryCache);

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
        source: 'selection',
      });

      if (info.needsGlossary) {
        loadGlossary()
          .then((list) => {
            const enriched = analyzeSelection(text, list);
            setSelectionHud((prev) =>
              prev && prev.source === 'selection' && prev.text === text
                ? {
                    ...prev,
                    badge: enriched.badge,
                    headline: enriched.headline,
                    subline: enriched.subline,
                  }
                : prev
            );
          })
          .catch(() => {});
      }
    };

    let timer = 0;
    const scheduleCheck = (e: Event) => {
      if (e.target instanceof Element && e.target.closest('[data-tactical-hud="true"]')) {
        return;
      }
      if (e.target instanceof Element && e.target.closest('.ccna-gloss-term')) {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) return;
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(updateSelectionHud, 18);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-tactical-hud="true"]')) return;
      if (e.target instanceof Element && e.target.closest('.ccna-gloss-term')) return;
      if (e.button === 0) {
        setSelectionHud(null);
      }
    };

    const onGlossaryClick = (e: MouseEvent) => {
      if (isModalDialogOpen()) return;
      const target = e.target instanceof Element ? e.target.closest('.ccna-gloss-term') : null;
      if (!target) return;

      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.toString().trim().length >= 2) {
        return;
      }

      const canonicalTerm = target.getAttribute('data-gloss-term')?.trim();
      if (!canonicalTerm) return;

      window.clearTimeout(timer);
      setWheel(null);
      setActiveWedge(null);

      const cur = selectionHudRef.current;
      if (cur && cur.source === 'glossary' && cur.text === canonicalTerm) {
        setSelectionHud(null);
        return;
      }

      const rect = target.getBoundingClientRect();
      const halfPad = Math.min(210, Math.max(120, Math.floor(window.innerWidth / 2) - 12));
      const centerX = Math.max(
        halfPad,
        Math.min(window.innerWidth - halfPad, rect.left + rect.width / 2)
      );
      const flipBelow = rect.top < 195;
      const y = flipBelow ? rect.bottom + 12 : rect.top - 12;
      const seq = ++glossClickSeqRef.current;

      const showEntry = (entry: GlossaryEntry | undefined) => {
        if (glossClickSeqRef.current !== seq) return;
        if (!entry) return;
        setCopiedSel(false);
        setSelectionHud({
          text: canonicalTerm,
          x: centerX,
          y,
          flipBelow,
          bytes: new TextEncoder().encode(entry.term).length,
          badge: `${entry.category} · ${entry.objectiveCode}`,
          headline: entry.term,
          subline: entry.viMeaning,
          explanation: entry.explanation,
          glossaryHref: withBase('/glossary'),
          source: 'glossary',
        });
        emitFxPulse(rect.left + rect.width / 2, rect.top + rect.height / 2, 'GLOSSARY', 'info');
      };

      if (glossaryCache) {
        showEntry(findGlossaryEntry(glossaryCache, canonicalTerm));
      } else {
        loadGlossary()
          .then((list) => showEntry(findGlossaryEntry(list, canonicalTerm)))
          .catch(() => {});
      }
    };

    const onOpenSearch = () => {
      setSelectionHud(null);
      setWheel(null);
      setActiveWedge(null);
    };

    const onScrollOrKey = (e: Event) => {
      if (e.type === 'keydown' && (e as KeyboardEvent).key === 'Escape') {
        setSelectionHud(null);
        setWheel(null);
        setActiveWedge(null);
        return;
      }
      if (e.type === 'scroll') {
        setSelectionHud(null);
        setWheel(null);
        setActiveWedge(null);
      }
    };

    document.addEventListener('mouseup', scheduleCheck);
    document.addEventListener('keyup', scheduleCheck);
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('click', onGlossaryClick);
    window.addEventListener('ccna-open-search', onOpenSearch);
    window.addEventListener('scroll', onScrollOrKey, { passive: true });
    window.addEventListener('keydown', onScrollOrKey);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mouseup', scheduleCheck);
      document.removeEventListener('keyup', scheduleCheck);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('click', onGlossaryClick);
      window.removeEventListener('ccna-open-search', onOpenSearch);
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
      if (isModalDialogOpen()) return;
      if (e.target instanceof Element && isEditableOrLabCanvas(e.target)) return;

      e.preventDefault();
      const pad = 128;
      const cx = Math.max(pad, Math.min(window.innerWidth - pad, e.clientX));
      const cy = Math.max(pad, Math.min(window.innerHeight - pad, e.clientY));
      const selText = window.getSelection()?.toString().trim() ?? '';

      setIsDark(document.documentElement.classList.contains('dark'));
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
          const nextDark = toggleThemeWithWave({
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
    e.stopPropagation();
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
    window.getSelection()?.removeAllRanges();
    window.setTimeout(() => {
      setSelectionHud(null);
      setCopiedSel(false);
    }, 620);
  };

  const handleSearchSelection = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!selectionHud) return;
    const q = selectionHud.text.slice(0, 48);
    window.getSelection()?.removeAllRanges();
    setSelectionHud(null);
    window.dispatchEvent(new CustomEvent('ccna-open-search', { detail: { query: q } }));
  };

  const executeWheelItem = (idx: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const item = wheelItems[idx];
    if (!item || !wheel) return;
    const bx = e ? e.clientX : wheel.x;
    const by = e ? e.clientY : wheel.y;
    emitFxPulse(bx, by, `EXEC · ${item.short}`, 'ok');
    setWheel(null);
    setActiveWedge(null);
    item.run();
  };

  const handleRadarSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!wheel) return;
    const dx = e.clientX - wheel.x;
    const dy = e.clientY - wheel.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 42 || dist > 118) {
      setWheel(null);
      setActiveWedge(null);
      return;
    }
    const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
    const idx = Math.floor(((deg + 30) % 360) / 60);
    executeWheelItem(idx, e);
  };

  return (
    <>
      {/* 1. High-Contrast Inverted Text-Selection (`bôi đen`) CCNA X-Ray Pill */}
      {selectionHud && (
        <div
          data-tactical-hud="true"
          data-selection-hud="true"
          data-flip={selectionHud.flipBelow ? 'below' : 'above'}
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
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[6px] border border-sky-400/50 bg-sky-400/20 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-sky-300">
                <Sparkles className="h-2.5 w-2.5" />
                {selectionHud.badge}
              </span>
              <div className="min-w-0 space-y-0.5">
                <div className="truncate font-mono text-[12px] font-semibold text-white max-w-[300px]">
                  {selectionHud.headline}
                </div>
                {selectionHud.subline && (
                  <div
                    className={
                      selectionHud.source === 'glossary'
                        ? 'max-w-[320px] whitespace-normal text-[11.5px] font-medium leading-snug text-sky-200'
                        : 'max-w-[285px] truncate font-mono text-[11px] text-sky-200/85'
                    }
                  >
                    {selectionHud.subline}
                  </div>
                )}
                {selectionHud.source === 'glossary' && selectionHud.explanation && (
                  <div className="max-w-[320px] whitespace-normal line-clamp-2 text-[11px] leading-relaxed text-slate-300/90">
                    {selectionHud.explanation}
                  </div>
                )}
              </div>
            </div>

            {selectionHud.source === 'glossary' ? (
              <div className="flex shrink-0 items-center gap-1.5 border-l border-white/15 pl-2.5">
                <a
                  href={selectionHud.glossaryHref || withBase('/glossary')}
                  className="inline-flex h-7 items-center gap-1 rounded-[7px] bg-sky-500 px-2.5 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-sky-400"
                >
                  <BookMarked className="h-3 w-3" />
                  <span>Từ điển</span>
                </a>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectionHud(null);
                  }}
                  aria-label="Đóng định nghĩa"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[7px] border border-white/15 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-1.5 border-l border-white/15 pl-2.5">
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleCopySelection}
                  className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-white/15 bg-white/10 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
                >
                  {copiedSel ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-300" />
                      <span className="text-emerald-300">Đã copy</span>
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
                  className="inline-flex h-7 items-center gap-1 rounded-[7px] bg-sky-500 px-2.5 text-[11px] font-semibold text-slate-950 transition-colors hover:bg-sky-400 cursor-pointer"
                >
                  <Search className="h-3 w-3" />
                  <span>Tìm</span>
                </button>
              </div>
            )}
          </div>
          <span className="ccna-sel-hud__arrow" aria-hidden="true" />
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
          {/* Clickable 236x236 circular radar pie-slice surface so clicking anywhere in the glowing slice fires */}
          <div
            onClick={handleRadarSurfaceClick}
            className="absolute -left-[118px] -top-[118px] h-[236px] w-[236px] rounded-full cursor-pointer"
            aria-hidden="true"
          >
            <svg
              width="236"
              height="236"
              viewBox="-118 -118 236 236"
              className="pointer-events-none overflow-visible"
            >
              <circle
                cx="0"
                cy="0"
                r="98"
                fill="var(--bg)"
                fillOpacity="0.86"
                stroke="var(--hairline-strong)"
                strokeWidth="1.2"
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
                  d="M 0 0 L -47 -82 A 95 95 0 0 1 47 -82 Z"
                  fill="var(--accent-blue)"
                  fillOpacity="0.2"
                  stroke="var(--accent-blue)"
                  strokeOpacity="0.6"
                  strokeWidth="1.3"
                  style={{
                    transform: `rotate(${activeWedge * 60}deg)`,
                    transition: 'transform 150ms cubic-bezier(0.23, 1, 0.32, 1)',
                  }}
                />
              )}
            </svg>
          </div>

          {/* Center Tactical Hub */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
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
