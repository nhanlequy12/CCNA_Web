import React, { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import {
  applyThemePref,
  getSavedTheme,
  setThemeWithWave,
  THEME_EVENT,
  type ThemePref,
} from '@/lib/theme';

/**
 * 3-way System / Light / Dark segmented switcher synced with HeaderNav toggle.
 */
export default function ThemeSwitcher() {
  const [pref, setPref] = useState<ThemePref>('light');

  useEffect(() => {
    const sync = () => setPref(getSavedTheme());
    sync();

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      if (getSavedTheme() === 'system') applyThemePref('system');
    };
    window.addEventListener(THEME_EVENT, sync);
    mq.addEventListener('change', onSystemChange);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      mq.removeEventListener('change', onSystemChange);
    };
  }, []);

  const select = (next: ThemePref, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPref(next);
    setThemeWithWave(next, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  const options: { id: ThemePref; label: string; icon: typeof Monitor }[] = [
    { id: 'light', label: 'Giao diện sáng', icon: Sun },
    { id: 'dark', label: 'Giao diện tối', icon: Moon },
    { id: 'system', label: 'Theo hệ thống', icon: Monitor },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Chế độ giao diện"
      className="inline-flex items-center rounded-[10px] border border-[var(--hairline)] bg-[var(--control-soft)] p-1 gap-0.5"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = pref === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.label}
            title={opt.label}
            onClick={(e) => select(opt.id, e)}
            className={`inline-flex h-7 items-center justify-center gap-1.5 rounded-[7px] px-2 text-xs font-medium transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--bg)] text-ink border border-[var(--hairline)] shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {opt.id === 'light' ? 'Sáng' : opt.id === 'dark' ? 'Tối' : 'Hệ thống'}
            </span>
          </button>
        );
      })}
    </div>
  );
}
