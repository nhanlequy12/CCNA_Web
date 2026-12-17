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
