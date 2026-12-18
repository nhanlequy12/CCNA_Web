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
 * Auto-pauses via IntersectionObserver + visibilitychange (0% CPU offscreen) and caches stroke gradient.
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
    let cachedGrad: CanvasGradient | null = null;
    let inView = false;
    let elapsedSec = 1.4;
    let lastTs = performance.now();

    const buildGradient = () => {
      const grad = ctx.createLinearGradient(0, 0, width, height * 0.7);
      grad.addColorStop(0, 'rgba(40, 92, 255, 0)');
      grad.addColorStop(0.28, colorA);
      grad.addColorStop(0.62, colorB);
      grad.addColorStop(1, 'rgba(102, 201, 255, 0)');
      cachedGrad = grad;
    };

    const drawFrame = (t: number) => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'screen';
      if (!cachedGrad) buildGradient();
      ctx.strokeStyle = cachedGrad!;

      const ribbonCount = 16;
      const centerY = height * 0.44;
      const steps = 56;

      for (let r = 0; r < ribbonCount; r++) {
        const ratio = r / (ribbonCount - 1);
        const phase = t * speed + ratio * 1.9;
        const sinRatio = Math.sin(ratio * Math.PI);
        const amp = height * (0.14 + sinRatio * 0.22);

        ctx.beginPath();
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

        ctx.lineWidth = 1.1 + sinRatio * 1.6;
        ctx.globalAlpha = 0.08 + sinRatio * 0.26;
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGradient();
      if (reducedMotion || !inView) {
        drawFrame(elapsedSec);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (reducedMotion || document.hidden || !inView || rafId) return;
      lastTs = performance.now();
      const tick = (now: number) => {
        rafId = 0;
        if (document.hidden || !inView) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;
        elapsedSec += dt;
        drawFrame(elapsedSec);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          inView = Boolean(entry?.isIntersecting);
          if (inView) startLoop();
          else stopLoop();
        },
        { rootMargin: '80px' }
      );
      observer.observe(canvas);
    } else {
      inView = true;
      startLoop();
    }

    return () => {
      stopLoop();
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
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
