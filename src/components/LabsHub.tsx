import React, { useEffect, useState } from 'react';
import { Cable, FlaskConical } from 'lucide-react';
import { PACKET_SCENARIOS } from '@/data/packetScenarios';
import { PRACTICAL_LABS } from '@/data/practicalLabs';
import PacketLabSimulator from './PacketLabSimulator';
import PracticalLabsView from './PracticalLabsView';

export default function LabsHub() {
  const [mode, setMode] = useState<'simulator' | 'projects'>('simulator');

  useEffect(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#projects') setMode('projects');
    else if (hash === '#simulator') setMode('simulator');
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
          Phòng Lab đấu dây mạng ({PACKET_SCENARIOS.length} kịch bản)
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
          {PRACTICAL_LABS.length} Dự án thực chiến doanh nghiệp (Optional)
        </button>
      </div>

      {mode === 'simulator' ? <PacketLabSimulator /> : <PracticalLabsView />}
    </div>
  );
}
