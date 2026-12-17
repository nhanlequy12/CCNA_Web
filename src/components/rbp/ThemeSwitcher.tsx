import React, { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

type ThemePref = 'system' | 'light' | 'dark';

function applyTheme(pref: ThemePref) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldDark = pref === 'dark' || (pref === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', shouldDark);
}

/**
 * Exact 3-way System / Light / Dark segmented switcher from pro.reactbits.dev footer.
 */
export default function ThemeSwitcher() {
  const [pref, setPref] = useState<ThemePref>('dark');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ccna_theme_v2') as ThemePref | null;
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setPref(saved);
      } else {
        setPref('dark');
      }
    } catch {
      setPref('dark');
    }

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      try {
        const cur = localStorage.getItem('ccna_theme_v2') as ThemePref | null;
        if (cur === 'system') applyTheme('system');
      } catch {
        // ignore
      }
    };
    mq.addEventListener('change', onSystemChange);
    return () => mq.removeEventListener('change', onSystemChange);
  }, []);

  const select = (next: ThemePref) => {
    setPref(next);
    applyTheme(next);
    try {
      localStorage.setItem('ccna_theme_v2', next);
    } catch {
      // ignore
    }
  };

  const options: { id: ThemePref; label: string; icon: typeof Monitor }[] = [
    { id: 'system', label: 'Theo hệ thống', icon: Monitor },
    { id: 'light', label: 'Giao diện sáng', icon: Sun },
    { id: 'dark', label: 'Giao diện tối', icon: Moon },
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
            onClick={() => select(opt.id)}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-[7px] transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--control-hover)] text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        );
      })}
    </div>
  );
}
