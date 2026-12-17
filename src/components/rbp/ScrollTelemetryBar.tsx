import React, { useEffect, useRef } from 'react';

/**
 * Optical Fiber Scroll Telemetry Beam fixed directly along the bottom hairline of HeaderNav.
 * Updates transform directly via refs inside coalesced rAF — zero React re-renders per scroll frame.
 */
export default function ScrollTelemetryBar() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const photonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 40 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;

      if (wrapRef.current) {
        wrapRef.current.dataset.visible = ratio > 0.01 ? 'true' : 'false';
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      if (photonRef.current) {
        const px = Math.round(ratio * window.innerWidth) - 24;
        photonRef.current.style.transform = `translate3d(${px}px, 0, 0)`;
      }
    };

    const onScrollOrResize = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  return (
    <div ref={wrapRef} className="ccna-scroll-beam" data-visible="false" aria-hidden="true">
      <div ref={fillRef} className="ccna-scroll-beam__fill" />
      <div ref={photonRef} className="ccna-scroll-beam__photon" />
    </div>
  );
}
