const rawBase = import.meta.env.BASE_URL || '/';
export const BASE_PATH = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

/**
 * Prefix internal app paths (e.g. '/', '/lessons/0-1', '/search-index.json')
 * with Astro's configured BASE_URL so both localhost ('/') and GitHub Pages ('/CCNA_Web') work identically.
 */
export function withBase(path: string): string {
  if (
    !path ||
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('#')
  ) {
    return path;
  }
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (!BASE_PATH) return clean;
  if (clean === BASE_PATH || clean.startsWith(`${BASE_PATH}/`)) return clean;
  return clean === '/' ? `${BASE_PATH}/` : `${BASE_PATH}${clean}`;
}
