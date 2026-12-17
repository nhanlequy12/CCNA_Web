export type ThemePref = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'ccna_theme_v2';
export const THEME_EVENT = 'ccna-theme-updated';

export function getSavedTheme(): ThemePref {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function resolveIsDark(pref: ThemePref): boolean {
  if (typeof window === 'undefined') return false;
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemePref(pref: ThemePref): boolean {
  const shouldDark = resolveIsDark(pref);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', shouldDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', shouldDark ? '#111318' : '#ffffff');
    }
  }
  return shouldDark;
}

export function setThemePref(pref: ThemePref): boolean {
  const isDark = applyThemePref(pref);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, pref);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { pref, isDark } }));
  }
  return isDark;
}

/**
 * Triggers a GPU-composited radial View Transition ripple expanding straight
 * from the clicked toggle coordinates, falling back cleanly when unsupported
 * or when prefers-reduced-motion is enabled.
 */
export function setThemeWithWave(
  pref: ThemePref,
  origin?: { x: number; y: number }
): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return setThemePref(pref);
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const docWithVT = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  if (reduce || typeof docWithVT.startViewTransition !== 'function') {
    return setThemePref(pref);
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? 32;
  const maxR = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const root = document.documentElement;
  root.style.setProperty('--theme-x', `${Math.round(x)}px`);
  root.style.setProperty('--theme-y', `${Math.round(y)}px`);
  root.style.setProperty('--theme-r', `${Math.ceil(maxR)}px`);

  let result = resolveIsDark(pref);
  try {
    docWithVT.startViewTransition(() => {
      result = setThemePref(pref);
    });
  } catch {
    result = setThemePref(pref);
  }
  return result;
}
