import React, { useEffect, useRef } from 'react';
import { THEME_EVENT } from '@/lib/theme';

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

interface BinarySpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bit: '0' | '1';
  born: number;
  life: number;
  color: string;
}

interface AsicTrace {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  len1: number;
  totalLen: number;
  born: number;
  life: number;
  color: string;
  width: number;
}

interface PulseRing {
  x: number;
  y: number;
  maxR: number;
  born: number;
  life: number;
  color: string;
  lineWidth?: number;
}

interface PacketTag {
  x: number;
  y: number;
  text: string;
  born: number;
  life: number;
  color: string;
  boost?: boolean;
}

interface SelectionScan {
  x: number;
  y: number;
  w: number;
  h: number;
  born: number;
  life: number;
  bytes: number;
}

interface ChargePhoton {
  angle: number;
  dist: number;
  speed: number;
}

export interface FxPulseDetail {
  x: number;
  y: number;
  label?: string;
  kind?: 'ok' | 'info' | 'storm';
}

const INTERACTIVE_SELECTOR =
  'a[href], button:not(:disabled), [role="button"], .ccna-fc-card, .lesson-sources-summary';

const PACKET_RECEIPTS = [
  'ICMP · 1ms',
  'SYN-ACK',
  'ARP · OK',
  'TTL=64',
  'OSPF · HELLO',
  'L2 · FWD',
  'VLAN · TAG',
  'TCP · 443',
  '200 · OK',
  'SSH · 22',
];

const TRACEROUTE_HOPS = ['HOP1 · 10.0.0.1', 'HOP2 · 172.16.0.1', 'HOP3 · 8.8.8.8'];
const CIPHER_CHARS = '01ABCDEFx/:.';

function deriveTargetTelemetry(el: Element): string {
  const href = el.getAttribute('href') || '';
  const text = (el.textContent || '').trim().toLowerCase();

  const lessonMatch = href.match(/\/lessons\/(\d+)-(\d+)/);
  if (lessonMatch) return `SYN · ${lessonMatch[1]}.${lessonMatch[2]}`;
  if (href.includes('/labs')) return 'L1/L2 · RJ45';
  if (href.includes('/blueprint')) return 'MAP · v2.0';
  if (href.includes('/subnetting')) return 'CIDR · /24';
  if (href.includes('/flashcards') || el.classList.contains('ccna-fc-card')) return 'SM-2 · DECK';
  if (href.includes('/exam')) return 'EXAM · 120m';
  if (href.includes('/setup')) return 'LAB · ENV';
  if (href.includes('/glossary')) return 'RFC · DICT';
  if (href.includes('/lessons')) return 'ROUTE · 35';

  if (text.includes('copy') || text.includes('đã copy')) return 'CLI · IOS-XE';
  if (text.includes('sáng') || text.includes('tối')) return 'PWR · MODE';
  if (text.includes('ctrl k') || text.includes('tìm')) return 'GREP · ^K';
  if (text.includes('ping')) return 'ICMP · TX';
  if (text.includes('cáp') || text.includes('auto-mdix')) return 'PHY · LINK';
  if (el.classList.contains('lesson-sources-summary')) return 'REF · RFC';
  return 'PORT · UP';
}

function getCornerRadius(el: Element): number {
  try {
    const raw = window.getComputedStyle(el).borderTopLeftRadius;
    const parsed = parseFloat(raw);
    if (Number.isFinite(parsed)) {
      return Math.max(6, Math.min(22, parsed + 2));
    }
  } catch {
    // Fallback if style lookup fails
  }
  return 10;
}

function isExcludedElement(el: Element | null): boolean {
  if (!el) return true;
  if (el.closest('[data-cursor-passthrough="true"]')) return true;
  if (el.closest('[data-radial-wheel="true"]')) return true;
  if (el.closest('input, textarea, select, [contenteditable="true"]')) return true;
  return false;
}

function findInteractiveTarget(rawTarget: EventTarget | null): Element | null {
  if (!(rawTarget instanceof Element)) return null;
  if (isExcludedElement(rawTarget)) return null;
  const match = rawTarget.closest(INTERACTIVE_SELECTOR);
  if (!match || isExcludedElement(match)) return null;
  const rect = match.getBoundingClientRect();
  if (rect.width < 12 || rect.height < 12) return null;
  if (rect.width > 580 && rect.height > 440) return null;
  return match;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  arm: number
) {
  const rr = Math.min(r, arm * 0.72, w / 2, h / 2);
  const a = Math.min(arm, w * 0.36, h * 0.36);

  ctx.beginPath();
  ctx.moveTo(x, y + a);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.lineTo(x + a, y);

  ctx.moveTo(x + w - a, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + a);

  ctx.moveTo(x + w, y + h - a);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + w - a, y + h);

  ctx.moveTo(x + a, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + h - a);
  ctx.stroke();
}

/**
 * Cisco Optical Packet-Probe & Switch-ASIC Trace Cursor Engine
 * - Preserves native cursor 100%; never intercepts clicks, selection, or lab drags
 * - Auto-sleeps at 0% idle CPU when settled; disabled on touch & prefers-reduced-motion
 * - Layer 1: Velocity-driven Optical Fiber Inertia Ribbon + binary 0/1 shedding on fast flicks
 * - Layer 2: Spring-morphing Target-Lock Corner Brackets + clipped sheen + CCNA protocol HUD
 * - Layer 3: Click 45° Switch-ASIC Circuit-Trace Burst + Triple-Click ARP Broadcast Storm
 * - Layer 4: Press-and-Hold Sonar Charge → Multi-Hop Traceroute Shockwave (cancels instantly on drag/select)
 * - Layer 5: Text-Selection Optical Laser Scanline + External TX Pulse (`ccna-fx-pulse`)
 * - Bonus Delegates: 3D Hardware-Blade Micro-Tilt (`[data-tilt-card]`) + Hex Cipher Decode (`[data-cipher]`)
 */
export default function PacketCursorFX() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduceMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointerMq.matches || reduceMotionMq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isDark = document.documentElement.classList.contains('dark');
    let rafId = 0;
    let lastTs = performance.now();
    let destroyed = false;

    // Pointer & velocity state
    let pointerIn = false;
    let mx = -200;
    let my = -200;
    let prevMx = -200;
    let prevMy = -200;
    let lastMoveTs = 0;
    let smoothSpeed = 0;
    let lastSparkTs = 0;
    let receiptIdx = 0;
    const recentClicks: { x: number; y: number; t: number }[] = [];

    // Hold-to-Ping Traceroute Charge state (only activates when holding stationary on empty space)
    const hold = {
      active: false,
      x: 0,
      y: 0,
      downTs: 0,
      firedFull: false,
      photons: Array.from({ length: 10 }, (_, i) => ({
        angle: (Math.PI * 2 * i) / 10,
        dist: 36 + (i % 3) * 14,
        speed: 78 + (i % 4) * 18,
      })) as ChargePhoton[],
    };

    // Magnetic spring reticle state
    let lockedEl: Element | null = null;
    let lockedTag = '';
    let activeTiltCard: HTMLElement | null = null;

    const spring = {
      x: -200,
      y: -200,
      w: 22,
      h: 22,
      r: 11,
      vx: 0,
      vy: 0,
      vw: 0,
      vh: 0,
      vr: 0,
      alpha: 0,
      lockMix: 0,
      initialized: false,
    };

    // Active FX pools
    const trail: TrailPoint[] = [];
    const sparks: BinarySpark[] = [];
    const traces: AsicTrace[] = [];
    const rings: PulseRing[] = [];
    const tags: PacketTag[] = [];
    const scans: SelectionScan[] = [];
    const cipherTimers = new WeakMap<HTMLElement, number>();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const syncTheme = () => {
      isDark = document.documentElement.classList.contains('dark');
    };

    const getPalette = () =>
      isDark
        ? {
            fiberStart: '#60a5fa',
            fiberMid: '#22d3ee',
            fiberEnd: '#34d399',
            bracket: '#38bdf8',
            bracketDot: '#34d399',
            sheen: 'rgba(56, 189, 248, 0.13)',
            traces: ['#60a5fa', '#22d3ee', '#34d399'],
            okTraces: ['#34d399', '#22d3ee', '#6ee7b7'],
            storm: ['#fbbf24', '#22d3ee', '#34d399'],
            pillBg: 'rgba(17, 19, 24, 0.92)',
            pillBorder: 'rgba(56, 189, 248, 0.45)',
            pillText: '#7dd3fc',
            tagText: '#7dd3fc',
            okText: '#6ee7b7',
            stormText: '#fbbf24',
            bit: '#67e8f9',
            scanLine: '#22d3ee',
            scanFill: 'rgba(34, 211, 238, 0.12)',
          }
        : {
            fiberStart: '#2563eb',
            fiberMid: '#0284c7',
            fiberEnd: '#059669',
            bracket: '#2563eb',
            bracketDot: '#059669',
            sheen: 'rgba(37, 99, 235, 0.085)',
            traces: ['#2563eb', '#0284c7', '#059669'],
            okTraces: ['#059669', '#0ea5e9', '#10b981'],
            storm: ['#d97706', '#2563eb', '#059669'],
            pillBg: 'rgba(15, 23, 42, 0.9)',
            pillBorder: 'rgba(56, 189, 248, 0.35)',
            pillText: '#e0f2fe',
            tagText: '#1d4ed8',
            okText: '#047857',
            stormText: '#b45309',
            bit: '#0284c7',
            scanLine: '#0284c7',
            scanFill: 'rgba(2, 132, 199, 0.1)',
          };

    const spawnClickBurst = (
      cx: number,
      cy: number,
      mode: 'normal' | 'storm' | 'ok' | 'traceroute',
      customLabel?: string
    ) => {
      const now = performance.now();
      const pal = getPalette();
      const isHeavy = mode === 'storm' || mode === 'traceroute';
      const count = mode === 'traceroute' ? 16 : mode === 'storm' ? 12 : mode === 'ok' ? 8 : 7;
      const colors =
        mode === 'storm' ? pal.storm : mode === 'ok' ? pal.okTraces : pal.traces;

      for (let i = 0; i < count; i++) {
        const octantAngle =
          (Math.PI * 2 * i) / count + (Math.random() - 0.5) * (isHeavy ? 0.14 : 0.24);
        const snappedA =
          Math.round(octantAngle / (Math.PI / 4)) * (Math.PI / 4) +
          (i % 2 === 0 ? 0.08 : -0.08);
        const len1 =
          (mode === 'traceroute' ? 32 : isHeavy ? 22 : 14) +
          Math.random() * (mode === 'traceroute' ? 34 : isHeavy ? 26 : 16);
        const x1 = cx + Math.cos(snappedA) * len1;
        const y1 = cy + Math.sin(snappedA) * len1;

        const turn = (i % 2 === 0 ? 1 : -1) * (Math.PI / 4);
        const a2 = snappedA + turn;
        const len2 =
          (mode === 'traceroute' ? 36 : isHeavy ? 24 : 15) +
          Math.random() * (mode === 'traceroute' ? 40 : isHeavy ? 28 : 18);
        const x2 = x1 + Math.cos(a2) * len2;
        const y2 = y1 + Math.sin(a2) * len2;

        traces.push({
          x0: cx,
          y0: cy,
          x1,
          y1,
          x2,
          y2,
          len1,
          totalLen: len1 + len2,
          born: now + i * (isHeavy ? 9 : 12),
          life: mode === 'traceroute' ? 760 : isHeavy ? 680 : 520,
          color: colors[i % colors.length],
          width: isHeavy ? 1.9 : 1.55,
        });
      }

      rings.push({
        x: cx,
        y: cy,
        maxR: mode === 'traceroute' ? 115 : isHeavy ? 64 : 34,
        born: now,
        life: mode === 'traceroute' ? 680 : isHeavy ? 560 : 400,
        color: mode === 'ok' ? pal.okTraces[0] : isHeavy ? colors[0] : pal.bracket,
        lineWidth: mode === 'traceroute' ? 2 : 1.4,
      });

      if (isHeavy) {
        rings.push({
          x: cx,
          y: cy,
          maxR: mode === 'traceroute' ? 175 : 92,
          born: now + 95,
          life: mode === 'traceroute' ? 780 : 620,
          color: colors[1],
          lineWidth: 1.4,
        });
        const bitCount = mode === 'traceroute' ? 12 : 8;
        for (let b = 0; b < bitCount; b++) {
          const ang = (Math.PI * 2 * b) / bitCount + Math.random() * 0.25;
          const spd = (mode === 'traceroute' ? 110 : 70) + Math.random() * 75;
          sparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            bit: b % 2 === 0 ? '1' : '0',
            born: now,
            life: 580,
            color: colors[b % colors.length],
          });
        }
      }

      if (mode === 'traceroute') {
        TRACEROUTE_HOPS.forEach((hopText, idx) => {
          const ang = -Math.PI * 0.72 + idx * 0.72;
          const dist = 54 + idx * 32;
          tags.push({
            x: Math.max(12, Math.min(width - 125, cx + Math.cos(ang) * dist)),
            y: Math.max(24, Math.min(height - 24, cy + Math.sin(ang) * dist)),
            text: hopText,
            born: now + idx * 95,
            life: 860,
            color: colors[idx % colors.length],
            boost: true,
          });
        });
        return;
      }

      const label =
        customLabel ||
        (mode === 'storm'
          ? 'ARP · FF:FF:FF'
          : PACKET_RECEIPTS[receiptIdx++ % PACKET_RECEIPTS.length]);
      tags.push({
        x: Math.min(width - 115, cx + 10),
        y: Math.max(20, cy - 10),
        text: label,
        born: now,
        life: isHeavy ? 780 : 580,
        color:
          mode === 'storm' ? pal.stormText : mode === 'ok' ? pal.okText : pal.tagText,
        boost: isHeavy || mode === 'ok',
      });
    };

    const ensureLoop = () => {
      if (destroyed || document.hidden || rafId) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const resetTiltCard = () => {
      if (!activeTiltCard) return;
      activeTiltCard.style.transform = '';
      activeTiltCard.removeAttribute('data-tilting');
      activeTiltCard = null;
    };

    const updateTiltCard = (target: EventTarget | null, clientX: number, clientY: number) => {
      const card =
        target instanceof Element
          ? (target.closest('[data-tilt-card]') as HTMLElement | null)
          : null;
      if (card !== activeTiltCard) {
        resetTiltCard();
        activeTiltCard = card;
      }
      if (!activeTiltCard) return;
      const rect = activeTiltCard.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) return;
      const nx = ((clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
      const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
      const rotY = nx * 5.2;
      const rotX = -ny * 5.2;
      activeTiltCard.setAttribute('data-tilting', 'true');
      activeTiltCard.style.transform = `perspective(720px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(2px)`;
    };

    const triggerCipherHover = (el: HTMLElement) => {
      const orig = el.dataset.cipherOrig || el.textContent || '';
      if (!orig.trim()) return;
      el.dataset.cipherOrig = orig;
      const prevTimer = cipherTimers.get(el);
      if (prevTimer) window.clearInterval(prevTimer);

      let frame = 0;
      const totalFrames = Math.max(6, Math.min(12, orig.length * 2));
      const timer = window.setInterval(() => {
        frame++;
        if (frame >= totalFrames || !el.isConnected) {
          el.textContent = orig;
          window.clearInterval(timer);
          cipherTimers.delete(el);
          return;
        }
        const revealIdx = Math.floor((frame / totalFrames) * orig.length);
        let out = '';
        for (let i = 0; i < orig.length; i++) {
          const ch = orig[i];
          if (i < revealIdx || ch === ' ') {
            out += ch;
          } else {
            out += CIPHER_CHARS[(frame + i * 3) % CIPHER_CHARS.length];
          }
        }
        el.textContent = out;
      }, 28);
      cipherTimers.set(el, timer);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!(e.target instanceof Element)) return;
      const cipherEl = e.target.closest('[data-cipher]') as HTMLElement | null;
      if (cipherEl && !cipherEl.contains(e.relatedTarget as Node | null)) {
        triggerCipherHover(cipherEl);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const now = performance.now();
      const x = e.clientX;
      const y = e.clientY;

      if (!pointerIn) {
        pointerIn = true;
        prevMx = x;
        prevMy = y;
        if (!spring.initialized) {
          spring.x = x - 11;
          spring.y = y - 11;
          spring.w = 22;
          spring.h = 22;
          spring.r = 11;
          spring.initialized = true;
        }
      }

      // Cancel Hold-to-Ping instantly if user drags > 8px (so text selection never conflicts!)
      if (hold.active && Math.hypot(x - hold.x, y - hold.y) > 8) {
        hold.active = false;
      }

      const dtMs = Math.max(4, now - lastMoveTs);
      const dist = Math.hypot(x - prevMx, y - prevMy);
      const instSpeed = (dist / dtMs) * 1000;
      smoothSpeed = smoothSpeed * 0.68 + instSpeed * 0.32;

      mx = x;
      my = y;
      lastMoveTs = now;

      if (dist > 1.5) {
        trail.push({ x, y, t: now });
        if (trail.length > 18) trail.shift();

        if (smoothSpeed > 850 && now - lastSparkTs > 38 && sparks.length < 24) {
          lastSparkTs = now;
          const pal = getPalette();
          const ang =
            Math.atan2(y - prevMy, x - prevMx) +
            (Math.random() > 0.5 ? 1 : -1) * (Math.PI / 2);
          const drift = 22 + Math.random() * 34;
          sparks.push({
            x,
            y,
            vx: Math.cos(ang) * drift,
            vy: Math.sin(ang) * drift - 8,
            bit: Math.random() > 0.5 ? '1' : '0',
            born: now,
            life: 410,
            color: pal.bit,
          });
        }
      }

      prevMx = x;
      prevMy = y;

      const target = findInteractiveTarget(e.target);
      if (target !== lockedEl) {
        lockedEl = target;
        lockedTag = target ? deriveTargetTelemetry(target) : '';
      }

      updateTiltCard(e.target, x, y);
      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (e.target instanceof Element && isExcludedElement(e.target)) return;

      const now = performance.now();
      mx = e.clientX;
      my = e.clientY;

      // Start stationary Hold-to-Ping tracker ONLY on non-interactive empty space
      const hitInteractive = findInteractiveTarget(e.target);
      if (!hitInteractive) {
        hold.active = true;
        hold.x = mx;
        hold.y = my;
        hold.downTs = now;
        hold.firedFull = false;
      }

      while (recentClicks.length > 0 && now - recentClicks[0].t > 650) {
        recentClicks.shift();
      }
      const nearCount = recentClicks.filter(
        (c) => Math.hypot(c.x - mx, c.y - my) < 96
      ).length;
      recentClicks.push({ x: mx, y: my, t: now });

      const isStorm = nearCount >= 2;
      if (isStorm) recentClicks.length = 0;

      spawnClickBurst(mx, my, isStorm ? 'storm' : 'normal');
      ensureLoop();
    };

    const onPointerUp = () => {
      const now = performance.now();

      // Release Hold-to-Ping if charged >= 320ms and didn't already auto-fire at 100%
      if (hold.active) {
        const heldMs = now - hold.downTs;
        hold.active = false;
        if (!hold.firedFull && heldMs >= 320) {
          spawnClickBurst(hold.x, hold.y, 'traceroute');
          ensureLoop();
        }
      }

      // Check for newly highlighted text (bôi đen) -> fire Optical Laser Scanline!
      window.setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
        const text = sel.toString().trim();
        if (text.length < 2 || text.length > 400) return;
        const anchorEl =
          sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement;
        if (isExcludedElement(anchorEl ?? null)) return;
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (rect.width < 12 || rect.height < 8) return;

        const bytes = new TextEncoder().encode(text).length;
        scans.push({
          x: rect.left - 4,
          y: rect.top - 2,
          w: rect.width + 8,
          h: rect.height + 4,
          born: performance.now(),
          life: 440,
          bytes,
        });
        ensureLoop();
      }, 10);
    };

    const onPointerLeave = () => {
      pointerIn = false;
      hold.active = false;
      lockedEl = null;
      lockedTag = '';
      resetTiltCard();
      ensureLoop();
    };

    const onScroll = () => {
      if (!pointerIn) return;
      const under = document.elementFromPoint(mx, my);
      const nextTarget = findInteractiveTarget(under);
      if (nextTarget !== lockedEl) {
        lockedEl = nextTarget;
        lockedTag = nextTarget ? deriveTargetTelemetry(nextTarget) : '';
      }
      if (lockedEl || spring.alpha > 0.015) ensureLoop();
    };

    const onCustomPulse = (e: Event) => {
      const detail = (e as CustomEvent<FxPulseDetail>).detail;
      if (!detail) return;
      const mode =
        detail.kind === 'storm' ? 'storm' : detail.kind === 'ok' ? 'ok' : 'normal';
      spawnClickBurst(detail.x, detail.y, mode, detail.label);
      ensureLoop();
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (destroyed || document.hidden) return;

      const dt = Math.min(0.032, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const idleMs = now - lastMoveTs;
      smoothSpeed *= Math.pow(0.05, dt);

      // Hold-to-Ping auto-release when charge reaches 100% (~820ms total)
      let holdProgress = 0;
      if (hold.active) {
        const heldMs = now - hold.downTs;
        if (heldMs > 220) {
          holdProgress = Math.min(1, (heldMs - 220) / 560);
          if (holdProgress >= 1 && !hold.firedFull) {
            hold.firedFull = true;
            hold.active = false;
            spawnClickBurst(hold.x, hold.y, 'traceroute');
          }
        }
      }

      // Validate locked element
      let targetRect: DOMRect | null = null;
      let targetRadius = 11;
      if (lockedEl) {
        if (!lockedEl.isConnected) {
          lockedEl = null;
          lockedTag = '';
        } else {
          const r = lockedEl.getBoundingClientRect();
          if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > height) {
            lockedEl = null;
            lockedTag = '';
          } else {
            targetRect = r;
            targetRadius = getCornerRadius(lockedEl);
          }
        }
      }

      // 2nd-order spring for Magnetic Port-Lock Reticle
      const pad = 4;
      const desiredX = targetRect ? targetRect.left - pad : mx - 11;
      const desiredY = targetRect ? targetRect.top - pad : my - 11;
      const desiredW = targetRect ? targetRect.width + pad * 2 : 22;
      const desiredH = targetRect ? targetRect.height + pad * 2 : 22;
      const desiredR = targetRect ? targetRadius : 11;

      const k = 320;
      const damping = 28;
      const stepSpring = (val: number, vel: number, goal: number) => {
        const acc = (goal - val) * k - vel * damping;
        const nextVel = vel + acc * dt;
        const nextVal = val + nextVel * dt;
        return [nextVal, nextVel] as const;
      };

      if (spring.initialized) {
        [spring.x, spring.vx] = stepSpring(spring.x, spring.vx, desiredX);
        [spring.y, spring.vy] = stepSpring(spring.y, spring.vy, desiredY);
        [spring.w, spring.vw] = stepSpring(spring.w, spring.vw, desiredW);
        [spring.h, spring.vh] = stepSpring(spring.h, spring.vh, desiredH);
        [spring.r, spring.vr] = stepSpring(spring.r, spring.vr, desiredR);
      }

      const wantVisible = pointerIn && (Boolean(targetRect) || idleMs < 260);
      const targetAlpha = wantVisible ? (targetRect ? 1 : 0.45) : 0;
      spring.alpha += (targetAlpha - spring.alpha) * Math.min(1, dt * 13);
      const targetLockMix = targetRect ? 1 : 0;
      spring.lockMix += (targetLockMix - spring.lockMix) * Math.min(1, dt * 14);

      const TRAIL_LIFE = 210;
      while (trail.length > 0 && now - trail[0].t > TRAIL_LIFE) {
        trail.shift();
      }

      ctx.clearRect(0, 0, width, height);
      const pal = getPalette();

      // 1. Optical Fiber Inertia Ribbon
      if (trail.length >= 2) {
        const speedNorm = Math.min(1, Math.max(0.18, smoothSpeed / 900));
        const grad = ctx.createLinearGradient(
          trail[0].x,
          trail[0].y,
          trail[trail.length - 1].x,
          trail[trail.length - 1].y
        );
        grad.addColorStop(0, pal.fiberEnd);
        grad.addColorStop(0.55, pal.fiberMid);
        grad.addColorStop(1, pal.fiberStart);

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const ageFrac = 1 - (now - p1.t) / TRAIL_LIFE;
          if (ageFrac <= 0) continue;
          const idxFrac = i / (trail.length - 1);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = grad;
          ctx.globalAlpha = ageFrac * idxFrac * speedNorm * 0.72;
          ctx.lineWidth = 0.5 + idxFrac * 2.1;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // 2. Magnetic Port-Lock Corner Reticle + Clipped Sheen + Telemetry Pill
      if (spring.alpha > 0.015 && spring.initialized) {
        if (spring.lockMix > 0.15) {
          ctx.save();
          drawRoundedRectPath(ctx, spring.x, spring.y, spring.w, spring.h, spring.r);
          ctx.clip();
          const rad = Math.max(80, Math.min(200, Math.max(spring.w, spring.h) * 0.55));
          const sheenGrad = ctx.createRadialGradient(mx, my, 0, mx, my, rad);
          sheenGrad.addColorStop(0, pal.sheen);
          sheenGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = spring.alpha * spring.lockMix;
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(spring.x, spring.y, spring.w, spring.h);
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = spring.alpha * (0.45 + spring.lockMix * 0.55);
        ctx.strokeStyle = pal.bracket;
        ctx.lineWidth = spring.lockMix > 0.5 ? 1.65 : 1.25;
        ctx.lineCap = 'round';
        const arm = Math.max(6, Math.min(15, Math.min(spring.w, spring.h) * 0.26));
        drawCornerBrackets(ctx, spring.x, spring.y, spring.w, spring.h, spring.r, arm);

        if (spring.lockMix > 0.4) {
          ctx.fillStyle = pal.bracketDot;
          ctx.globalAlpha = spring.alpha * spring.lockMix * 0.9;
          ctx.beginPath();
          ctx.arc(spring.x + 1, spring.y + 1, 1.7, 0, Math.PI * 2);
          ctx.arc(spring.x + spring.w - 1, spring.y + spring.h - 1, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }

        if (lockedTag && spring.lockMix > 0.45) {
          ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
          const textW = ctx.measureText(lockedTag).width;
          const pillW = textW + 12;
          const pillH = 17;
          const placeBelow = spring.y < 30;
          const pillX = Math.max(8, Math.min(width - pillW - 8, spring.x + spring.w - pillW));
          const pillY = placeBelow ? spring.y + spring.h + 5 : spring.y - pillH - 5;

          ctx.globalAlpha = spring.alpha * Math.min(1, (spring.lockMix - 0.35) * 1.6);
          drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 5);
          ctx.fillStyle = pal.pillBg;
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = pal.pillBorder;
          ctx.stroke();

          ctx.fillStyle = pal.pillText;
          ctx.textBaseline = 'middle';
          ctx.fillText(lockedTag, pillX + 6, pillY + pillH / 2 + 0.5);
        }
        ctx.restore();
      }

      // 3. Hold-to-Ping Optical Sonar Charge Ring + Converging Photons
      if (hold.active && holdProgress > 0) {
        ctx.save();
        const r = 18 + (1 - holdProgress) * 10;
        ctx.beginPath();
        ctx.arc(hold.x, hold.y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * holdProgress);
        ctx.strokeStyle = holdProgress > 0.72 ? pal.fiberEnd : pal.fiberMid;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.92;
        ctx.stroke();

        // Converging optical photons pulled into transceiver
        for (const ph of hold.photons) {
          ph.dist -= ph.speed * dt;
          if (ph.dist < 4) ph.dist = 46 + Math.random() * 14;
          const px = hold.x + Math.cos(ph.angle + holdProgress * 2.4) * ph.dist;
          const py = hold.y + Math.sin(ph.angle + holdProgress * 2.4) * ph.dist;
          ctx.fillStyle = pal.fiberStart;
          ctx.globalAlpha = Math.min(0.85, (1 - ph.dist / 60) * 0.9);
          ctx.beginPath();
          ctx.arc(px, py, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.font = '700 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillStyle = pal.tagText;
        ctx.textAlign = 'center';
        ctx.globalAlpha = 0.95;
        ctx.fillText(`TRACEROUTE ${Math.round(holdProgress * 100)}%`, hold.x, hold.y - r - 10);
        ctx.restore();
      }

      // 4. Text Selection Optical Laser Scanline
      if (scans.length > 0) {
        ctx.save();
        for (let i = scans.length - 1; i >= 0; i--) {
          const sc = scans[i];
          const age = now - sc.born;
          if (age >= sc.life) {
            scans.splice(i, 1);
            continue;
          }
          const p = age / sc.life;
          const sweep = 1 - Math.pow(1 - p, 3);
          const scanX = sc.x + sc.w * sweep;
          const fade = p < 0.7 ? 1 : (1 - p) / 0.3;

          // Subtle scanned glow wake
          ctx.fillStyle = pal.scanFill;
          ctx.globalAlpha = fade * 0.65;
          ctx.fillRect(sc.x, sc.y, Math.max(0, scanX - sc.x), sc.h);

          // Corner capture brackets
          ctx.strokeStyle = pal.scanLine;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = fade * 0.9;
          drawCornerBrackets(ctx, sc.x, sc.y, sc.w, sc.h, 4, Math.min(10, sc.h * 0.45));

          // Vertical laser beam sweeping left -> right
          ctx.beginPath();
          ctx.moveTo(scanX, sc.y - 3);
          ctx.lineTo(scanX, sc.y + sc.h + 3);
          ctx.strokeStyle = pal.scanLine;
          ctx.lineWidth = 2;
          ctx.globalAlpha = fade;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Binary Bit Sparks
      if (sparks.length > 0) {
        ctx.save();
        ctx.font = '600 9.5px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          const age = now - s.born;
          if (age >= s.life) {
            sparks.splice(i, 1);
            continue;
          }
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vx *= Math.pow(0.18, dt);
          s.vy *= Math.pow(0.18, dt);
          const p = age / s.life;
          ctx.globalAlpha = (1 - p) * 0.85;
          ctx.fillStyle = s.color;
          ctx.fillText(s.bit, s.x, s.y);
        }
        ctx.restore();
      }

      // 6. Switch-ASIC 45-Degree Circuit-Trace Bursts
      if (traces.length > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = traces.length - 1; i >= 0; i--) {
          const tr = traces[i];
          const age = now - tr.born;
          if (age < 0) continue;
          if (age >= tr.life) {
            traces.splice(i, 1);
            continue;
          }
          const p = age / tr.life;
          const headT = 1 - Math.pow(1 - Math.min(1, p / 0.54), 3);
          const tailT = p <= 0.34 ? 0 : Math.pow((p - 0.34) / 0.66, 1.5);
          if (headT <= tailT) continue;

          const sampleAt = (u: number) => {
            const dist = u * tr.totalLen;
            if (dist <= tr.len1) {
              const f = tr.len1 > 0 ? dist / tr.len1 : 0;
              return { x: tr.x0 + (tr.x1 - tr.x0) * f, y: tr.y0 + (tr.y1 - tr.y0) * f };
            }
            const rem = tr.totalLen - tr.len1;
            const f = rem > 0 ? (dist - tr.len1) / rem : 1;
            return { x: tr.x1 + (tr.x2 - tr.x1) * f, y: tr.y1 + (tr.y2 - tr.y1) * f };
          };

          const startPt = sampleAt(tailT);
          const endPt = sampleAt(headT);
          const elbowT = tr.len1 / tr.totalLen;

          ctx.beginPath();
          ctx.moveTo(startPt.x, startPt.y);
          if (tailT < elbowT && headT > elbowT) {
            ctx.lineTo(tr.x1, tr.y1);
          }
          ctx.lineTo(endPt.x, endPt.y);

          ctx.strokeStyle = tr.color;
          ctx.lineWidth = tr.width;
          ctx.globalAlpha = (1 - p * 0.85) * 0.92;
          ctx.stroke();

          ctx.fillStyle = tr.color;
          ctx.globalAlpha = (1 - p) * 0.95;
          ctx.beginPath();
          ctx.arc(endPt.x, endPt.y, headT >= 0.98 ? 2.4 : 1.75, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 7. Expanding ICMP / Traceroute Pulse Rings
      if (rings.length > 0) {
        ctx.save();
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg = rings[i];
          const age = now - rg.born;
          if (age < 0) continue;
          if (age >= rg.life) {
            rings.splice(i, 1);
            continue;
          }
          const p = age / rg.life;
          const eased = 1 - Math.pow(1 - p, 3);
          const radius = 4 + eased * rg.maxR;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = rg.lineWidth ?? 1.4;
          ctx.globalAlpha = (1 - p) * 0.65;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 8. Floating Protocol Receipt & Hop Tags
      if (tags.length > 0) {
        ctx.save();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        for (let i = tags.length - 1; i >= 0; i--) {
          const tg = tags[i];
          const age = now - tg.born;
          if (age < 0) continue;
          if (age >= tg.life) {
            tags.splice(i, 1);
            continue;
          }
          const p = age / tg.life;
          const eased = 1 - Math.pow(1 - p, 3);
          const y = tg.y - eased * (tg.boost ? 30 : 22);
          ctx.font = tg.boost
            ? '700 10.5px "JetBrains Mono", ui-monospace, monospace'
            : '600 9.5px "JetBrains Mono", ui-monospace, monospace';
          ctx.globalAlpha = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
          ctx.fillStyle = tg.color;
          ctx.fillText(tg.text, tg.x, y);
        }
        ctx.restore();
      }

      const springSettled =
        Math.abs(desiredX - spring.x) < 0.3 &&
        Math.abs(desiredY - spring.y) < 0.3 &&
        Math.abs(desiredW - spring.w) < 0.3 &&
        Math.abs(desiredH - spring.h) < 0.3 &&
        Math.abs(spring.vx) < 0.5 &&
        Math.abs(spring.vy) < 0.5 &&
        Math.abs(targetAlpha - spring.alpha) < 0.01 &&
        Math.abs(targetLockMix - spring.lockMix) < 0.01;

      const hasWork =
        hold.active ||
        trail.length > 0 ||
        sparks.length > 0 ||
        traces.length > 0 ||
        rings.length > 0 ||
        tags.length > 0 ||
        scans.length > 0 ||
        !springSettled ||
        (pointerIn && !targetRect && idleMs < 320);

      if (hasWork) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onReduceChange = () => {
      if (reduceMotionMq.matches) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
        resetTiltCard();
        ctx.clearRect(0, 0, width, height);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointerover', onPointerOver, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener(THEME_EVENT, syncTheme);
    window.addEventListener('ccna-fx-pulse', onCustomPulse);
    document.addEventListener('visibilitychange', onVisibility);
    reduceMotionMq.addEventListener('change', onReduceChange);

    return () => {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resetTiltCard();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerover', onPointerOver);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener(THEME_EVENT, syncTheme);
      window.removeEventListener('ccna-fx-pulse', onCustomPulse);
      document.removeEventListener('visibilitychange', onVisibility);
      reduceMotionMq.removeEventListener('change', onReduceChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="ccna-cursor-fx" aria-hidden="true" />;
}
