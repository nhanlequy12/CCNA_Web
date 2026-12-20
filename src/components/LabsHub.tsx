import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Bug, Cable, FlaskConical } from 'lucide-react';
import PacketLabSimulator from './PacketLabSimulator';
import { withBase } from '@/lib/url';

const PracticalLabsView = lazy(() => import('./PracticalLabsView'));

interface Props {
  scenarioCount?: number;
  practicalLabCount?: number;
}

export default function LabsHub({ scenarioCount = 18, practicalLabCount = 15 }: Props) {
  const [mode, setMode] = useState<'simulator' | 'projects'>('simulator');

  // Also on hashchange: the header's "/labs#simulator" link only changes the hash when already on /labs
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#projects') setMode('projects');
      else if (hash === '#simulator') setMode('simulator');
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  return (
    <div className="space-y-7">
      {/* Top 2-Mode Switcher Buttons */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setMode('simulator')}
          className={`inline-flex h-11 items-center gap-2 rounded-[12px] border px-4 text-sm font-medium transition-colors cursor-pointer ${
            mode === 'simulator'
              ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
              : 'border-[var(--hairline)] bg-[var(--control-soft)] text-ink hover:bg-[var(--control-hover)]'
          }`}
        >
          <Cable className="h-4 w-4" />
          Phòng Lab đấu dây mạng ({scenarioCount} kịch bản)
        </button>

        <button
          type="button"
          onClick={() => setMode('projects')}
          className={`inline-flex h-11 items-center gap-2 rounded-[12px] border px-4 text-sm font-medium transition-colors cursor-pointer ${
            mode === 'projects'
              ? 'border-transparent bg-[var(--fg)] text-[var(--bg)]'
              : 'border-[var(--hairline)] bg-[var(--control-soft)] text-ink hover:bg-[var(--control-hover)]'
          }`}
        >
          <FlaskConical className="h-4 w-4" />
          {practicalLabCount} Dự án thực chiến doanh nghiệp (Optional)
        </button>

        <a
          href={withBase('/troubleshoot')}
          aria-label="Mở Hub Tìm lỗi 6 tầng"
          className="inline-flex h-11 items-center gap-2 rounded-[12px] border border-[var(--hairline)] bg-[var(--control-soft)] px-4 text-sm font-medium text-ink transition-colors hover:bg-[var(--control-hover)]"
        >
          <Bug className="h-4 w-4 text-[var(--accent-blue)]" />
          Hub Tìm lỗi 6 tầng →
        </a>
      </div>

      {mode === 'simulator' ? (
        <PacketLabSimulator />
      ) : (
        <Suspense
          fallback={
            <div className="rbp-shell-lg">
              <div className="rbp-inner-lg p-8 text-center text-sm text-muted">
                Đang tải {practicalLabCount} dự án thực chiến doanh nghiệp…
              </div>
            </div>
          }
        >
          <PracticalLabsView />
        </Suspense>
      )}
    </div>
  );
}
