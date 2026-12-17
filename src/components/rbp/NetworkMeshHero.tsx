import React, { useEffect, useRef } from 'react';
import { THEME_EVENT } from '@/lib/theme';

interface MeshNode {
  nx: number; // normalized 0..1
  ny: number;
  label: string;
  kind: 'router' | 'switch' | 'server' | 'host';
  pulse: number; // 0..1 glow decay when hit by radar ripple
}

interface MeshEdge {
  a: number;
  b: number;
}

interface MeshPacket {
  edgeIdx: number;
  t: number; // 0..1
  speed: number;
  dir: 1 | -1;
  proto: string;
  isReply?: boolean;
}

interface PingRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  hitNodes: Set<number>;
}

// Peripheral CCNA topology nodes leaving the center headline zone 100% calm and legible
const NODES: Omit<MeshNode, 'pulse'>[] = [
  { nx: 0.06, ny: 0.16, label: 'R1-Core', kind: 'router' },
  { nx: 0.21, ny: 0.11, label: 'SW-Dist1', kind: 'switch' },
  { nx: 0.41, ny: 0.08, label: 'ISP-WAN', kind: 'router' },
  { nx: 0.62, ny: 0.09, label: 'DNS-Root', kind: 'server' },
  { nx: 0.81, ny: 0.13, label: 'R2-Edge', kind: 'router' },
  { nx: 0.94, ny: 0.22, label: 'FW-ACL', kind: 'router' },
  { nx: 0.05, ny: 0.48, label: 'VLAN-10', kind: 'switch' },
  { nx: 0.16, ny: 0.62, label: 'HSRP-A', kind: 'router' },
  { nx: 0.08, ny: 0.84, label: 'PC-LAN', kind: 'host' },
  { nx: 0.26, ny: 0.88, label: 'DHCP-Srv', kind: 'server' },
  { nx: 0.49, ny: 0.91, label: 'OSPF-A0', kind: 'router' },
  { nx: 0.72, ny: 0.88, label: 'SW-Access', kind: 'switch' },
  { nx: 0.92, ny: 0.82, label: 'Ansible', kind: 'server' },
  { nx: 0.84, ny: 0.58, label: 'HSRP-B', kind: 'router' },
  { nx: 0.95, ny: 0.48, label: 'VLAN-20', kind: 'switch' },
  { nx: 0.15, ny: 0.31, label: 'Trunk', kind: 'switch' },
  { nx: 0.85, ny: 0.34, label: 'SFP-10G', kind: 'switch' },
];

const EDGES: MeshEdge[] = [
  { a: 0, b: 1 },
  { a: 1, b: 2 },
  { a: 2, b: 3 },
  { a: 3, b: 4 },
  { a: 4, b: 5 },
  { a: 0, b: 15 },
  { a: 1, b: 15 },
  { a: 15, b: 6 },
  { a: 6, b: 7 },
  { a: 7, b: 8 },
  { a: 8, b: 9 },
  { a: 7, b: 9 },
  { a: 9, b: 10 },
  { a: 10, b: 11 },
  { a: 11, b: 12 },
  { a: 11, b: 13 },
  { a: 12, b: 14 },
  { a: 13, b: 14 },
  { a: 13, b: 16 },
  { a: 14, b: 16 },
  { a: 4, b: 16 },
  { a: 5, b: 16 },
  { a: 6, b: 8 },
  { a: 15, b: 7 },
];

const PROTOS = ['ICMP', 'OSPF', 'ARP', 'TCP', 'DNS', 'DHCP', 'SNMP', 'SSH'];

/**
 * Interactive CCNA Layer-3 Fiber Mesh Backdrop:
 * - Zero React per-frame state updates (direct Canvas 2D)
 * - Live labeled protocol packets gliding along peripheral fiber edges
 * - Pointer proximity fiber illumination
 * - Click-anywhere ICMP Ping Radar Ripple triggering Echo-Reply flashes on hit nodes
 * - Pauses automatically offscreen / background tab; renders calm static frame on reduced-motion
 */
export default function NetworkMeshHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isDark = document.documentElement.classList.contains('dark');
    let isVisible = true;
    let rafId = 0;
    let lastTs = performance.now();

    const nodes: MeshNode[] = NODES.map((n) => ({ ...n, pulse: 0 }));
    const packets: MeshPacket[] = Array.from({ length: 14 }, (_, i) => ({
      edgeIdx: (i * 2) % EDGES.length,
      t: (i * 0.19) % 1,
      speed: 0.16 + (i % 5) * 0.045,
      dir: i % 2 === 0 ? 1 : -1,
      proto: PROTOS[i % PROTOS.length],
    }));
    const ripples: PingRipple[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const syncTheme = () => {
      isDark = document.documentElement.classList.contains('dark');
      if (reduceMotion) renderFrame(0);
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) renderFrame(0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const rect = parent.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onHeroClick = (e: MouseEvent) => {
      if (reduceMotion) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('a, button, input, select')) return;
      const rect = parent.getBoundingClientRect();
      ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 6,
        maxR: Math.min(440, Math.max(width, height) * 0.48),
        hitNodes: new Set<number>(),
      });
      if (ripples.length > 4) ripples.shift();
    };

    const renderFrame = (dtSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const lineBase = isDark ? 'rgba(147, 197, 253, 0.12)' : 'rgba(37, 99, 235, 0.12)';
      const lineHot = isDark ? 'rgba(96, 165, 250, 0.42)' : 'rgba(37, 99, 235, 0.36)';
      const nodeFill = isDark ? 'rgba(24, 27, 34, 0.92)' : 'rgba(255, 255, 255, 0.94)';
      const nodeBorder = isDark ? 'rgba(147, 197, 253, 0.34)' : 'rgba(37, 99, 235, 0.28)';
      const labelColor = isDark ? 'rgba(244, 246, 250, 0.46)' : 'rgba(15, 23, 42, 0.48)';
      const packetPrimary = isDark ? '#60a5fa' : '#2563eb';
      const packetReply = isDark ? '#34d399' : '#059669';

      const coords = nodes.map((n) => ({
        x: n.nx * width,
        y: n.ny * height,
      }));

      // 1. Update & draw ICMP Ping Radar Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.r += dtSec * 360;
        const progress = rip.r / rip.maxR;
        if (progress >= 1) {
          ripples.splice(i, 1);
          continue;
        }

        const alpha = (1 - progress) * (isDark ? 0.45 : 0.34);
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
        ctx.strokeStyle = isDark
          ? `rgba(52, 211, 153, ${alpha.toFixed(3)})`
          : `rgba(5, 150, 105, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Trigger Echo-Reply flash when ripple sweeps over a node
        for (let ni = 0; ni < nodes.length; ni++) {
          if (rip.hitNodes.has(ni)) continue;
          const d = Math.hypot(coords[ni].x - rip.x, coords[ni].y - rip.y);
          if (Math.abs(d - rip.r) < 18) {
            rip.hitNodes.add(ni);
            nodes[ni].pulse = 1;
            const adjIdx = EDGES.findIndex((e) => e.a === ni || e.b === ni);
            if (adjIdx >= 0 && packets.length < 24) {
              packets.push({
                edgeIdx: adjIdx,
                t: EDGES[adjIdx].a === ni ? 0.02 : 0.98,
                speed: 0.52,
                dir: EDGES[adjIdx].a === ni ? 1 : -1,
                proto: 'ECHO',
                isReply: true,
              });
            }
          }
        }
      }

      // 2. Draw Fiber Edges with pointer proximity illumination
      for (let i = 0; i < EDGES.length; i++) {
        const e = EDGES[i];
        const a = coords[e.a];
        const b = coords[e.b];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const hot = pointer.active && Math.hypot(mx - pointer.x, my - pointer.y) < 190;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = hot ? lineHot : lineBase;
        ctx.lineWidth = hot ? 1.5 : 1;
        ctx.stroke();
      }

      // 3. Update & draw traveling protocol packets with fading comet trail
      for (let i = packets.length - 1; i >= 0; i--) {
        const pkt = packets[i];
        pkt.t += pkt.speed * pkt.dir * dtSec;

        if (pkt.t > 1 || pkt.t < 0) {
          if (pkt.isReply) {
            packets.splice(i, 1);
            continue;
          }
          // Hop onto an adjacent edge smoothly
          const arrivedNode = pkt.t > 1 ? EDGES[pkt.edgeIdx].b : EDGES[pkt.edgeIdx].a;
          const candidates = EDGES.map((e, idx) => ({ e, idx })).filter(
            ({ e, idx }) => (e.a === arrivedNode || e.b === arrivedNode) && idx !== pkt.edgeIdx
          );
          if (candidates.length > 0) {
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            pkt.edgeIdx = pick.idx;
            if (pick.e.a === arrivedNode) {
              pkt.t = 0;
              pkt.dir = 1;
            } else {
              pkt.t = 1;
              pkt.dir = -1;
            }
          } else {
            pkt.dir = pkt.dir === 1 ? -1 : 1;
            pkt.t = Math.max(0, Math.min(1, pkt.t));
          }
        }

        const edge = EDGES[pkt.edgeIdx];
        const a = coords[edge.a];
        const b = coords[edge.b];
        const px = a.x + (b.x - a.x) * pkt.t;
        const py = a.y + (b.y - a.y) * pkt.t;
        const tailT = Math.max(0, Math.min(1, pkt.t - pkt.dir * 0.14));
        const tx = a.x + (b.x - a.x) * tailT;
        const ty = a.y + (b.y - a.y) * tailT;

        const color = pkt.isReply ? packetReply : packetPrimary;
        const grad = ctx.createLinearGradient(tx, ty, px, py);
        grad.addColorStop(0, 'rgba(59, 130, 246, 0)');
        grad.addColorStop(1, color);

        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.strokeStyle = grad;
        ctx.lineWidth = pkt.isReply ? 2.4 : 1.8;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px, py, pkt.isReply ? 3.2 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        if (width >= 768 && (pkt.isReply || i % 3 === 0)) {
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.72;
          ctx.fillText(pkt.proto, px + 6, py - 4);
          ctx.globalAlpha = 1;
        }
      }

      // 4. Draw subtle Router/Switch/Server nodes & pulse halos
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const { x, y } = coords[i];
        if (n.pulse > 0) n.pulse = Math.max(0, n.pulse - dtSec * 1.4);

        const nearPointer = pointer.active && Math.hypot(x - pointer.x, y - pointer.y) < 130;

        if (n.pulse > 0.02) {
          ctx.beginPath();
          ctx.arc(x, y, 8 + (1 - n.pulse) * 14, 0, Math.PI * 2);
          ctx.strokeStyle = isDark
            ? `rgba(52, 211, 153, ${(n.pulse * 0.65).toFixed(3)})`
            : `rgba(5, 150, 105, ${(n.pulse * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        const r = n.kind === 'router' ? 6 : 5;
        ctx.beginPath();
        if (n.kind === 'switch') {
          ctx.roundRect(x - 6, y - 4.5, 12, 9, 2.5);
        } else {
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fillStyle = nodeFill;
        ctx.fill();
        ctx.strokeStyle = n.pulse > 0.1 ? packetReply : nearPointer ? packetPrimary : nodeBorder;
        ctx.lineWidth = nearPointer || n.pulse > 0.1 ? 1.8 : 1.2;
        ctx.stroke();

        // Inner dot
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = n.pulse > 0.1 ? packetReply : packetPrimary;
        ctx.fill();

        if (width >= 640) {
          ctx.fillStyle = n.pulse > 0.1 ? packetReply : labelColor;
          ctx.fillText(n.label, x, y + 17);
        }
      }
      ctx.textAlign = 'start';
    };

    const tick = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      renderFrame(dtSec);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reduceMotion || rafId || !isVisible || document.hidden) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden && isVisible) startLoop();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(parent);

    resize();
    if (reduceMotion) {
      renderFrame(0);
    } else {
      startLoop();
    }

    window.addEventListener('resize', resize);
    window.addEventListener(THEME_EVENT, syncTheme);
    document.addEventListener('visibilitychange', onVisibility);
    parent.addEventListener('pointermove', onPointerMove);
    parent.addEventListener('pointerleave', onPointerLeave);
    parent.addEventListener('click', onHeroClick);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener(THEME_EVENT, syncTheme);
      document.removeEventListener('visibilitychange', onVisibility);
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
      parent.removeEventListener('click', onHeroClick);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Soft center radial calm mask so headline & buttons stay razor-sharp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 52% at 50% 50%, var(--bg) 32%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, var(--bg) 0%, transparent 14%, transparent 82%, var(--bg) 100%)',
        }}
      />
    </div>
  );
}
