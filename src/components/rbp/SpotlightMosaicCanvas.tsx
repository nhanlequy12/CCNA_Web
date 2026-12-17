import React from 'react';

/**
 * Masked dark mosaic spotlight used at the top of the featured card
 * (mirroring the Ultimate card's masked canvas backdrop in pro.reactbits.dev).
 */
export default function SpotlightMosaicCanvas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-[250px] overflow-hidden rounded-t-[18px]"
      style={{
        maskImage:
          'linear-gradient(to bottom, black 8%, rgba(0,0,0,0.72) 28%, rgba(0,0,0,0.42) 50%, rgba(0,0,0,0.16) 72%, transparent 92%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, black 8%, rgba(0,0,0,0.72) 28%, rgba(0,0,0,0.42) 50%, rgba(0,0,0,0.16) 72%, transparent 92%)',
      }}
    >
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 0%, rgba(59, 130, 246, 0.24), transparent 72%)',
        }}
      />
      <div className="grid grid-cols-4 gap-2 p-3 opacity-45 -translate-y-2 scale-105">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="h-14 rounded-lg border border-[var(--hairline)] bg-[var(--control-soft)] p-2 flex flex-col justify-between"
          >
            <div className="h-1.5 w-8 rounded-full bg-[var(--hairline-strong)]" />
            <div className="h-1 w-12 rounded-full bg-[var(--accent-blue-soft)]" />
          </div>
        ))}
      </div>
    </div>
  );
}
