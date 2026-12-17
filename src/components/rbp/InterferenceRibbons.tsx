import React, { useEffect, useRef } from 'react';

interface Props {
  colorA?: string;
  colorB?: string;
  speed?: number;
  className?: string;
}

/**
 * Clean-room Canvas 2D recreation of silky blue-cyan interference light ribbons
 * inspired by the React Bits Pro showcase hero backdrop (#285CFF & #66C9FF on #0A0A0A).
 */
export default function InterferenceRibbons({
  colorA = '#285CFF',
  colorB = '#66C9FF',
  speed = 0.55,
  className = '',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'screen';

      const ribbonCount = 16;
      const centerY = height * 0.44;

      for (let r = 0; r < ribbonCount; r++) {
        const ratio = r / (ribbonCount - 1);
        const phase = t * speed + ratio * 1.9;
        const amp = height * (0.14 + Math.sin(ratio * Math.PI) * 0.22);

        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const x = u * width;
          const envelope = Math.sin(u * Math.PI);
          const wave1 = Math.sin(u * 4.4 + phase) * amp * envelope;
          const wave2 = Math.cos(u * 7.2 - phase * 0.75 + ratio * 2.4) * (amp * 0.34) * envelope;
          const tilt = (u - 0.5) * height * -0.18;
          const y = centerY + tilt + wave1 + wave2 + (ratio - 0.5) * 44;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const grad = ctx.createLinearGradient(0, 0, width, height * 0.7);
        grad.addColorStop(0, 'rgba(40, 92, 255, 0)');
        grad.addColorStop(0.28, colorA);
        grad.addColorStop(0.62, colorB);
        grad.addColorStop(1, 'rgba(102, 201, 255, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.1 + Math.sin(ratio * Math.PI) * 1.6;
        ctx.globalAlpha = 0.08 + Math.sin(ratio * Math.PI) * 0.26;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    let start = performance.now();
    if (reducedMotion) {
      drawFrame(1.4);
    } else {
      const tick = (now: number) => {
        const elapsed = (now - start) / 1000;
        drawFrame(elapsed);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [colorA, colorB, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
