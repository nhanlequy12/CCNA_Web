export interface SearchableDoc {
  id: string;
  type: 'lesson' | 'blueprint' | 'glossary' | 'lab' | 'cli' | 'section' | 'setup';
  title: string;
  code?: string;
  url: string;
  excerpt: string;
  keywords: string;
}

export function normalizeVi(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function collapseRepeats(word: string): string {
  return word.replace(/(.)\1+/g, '$1');
}

/**
 * Optimal String Alignment (Damerau-Levenshtein) distance with fast early-exit bound.
 * Handles insertions ("Bitwwise" -> "Bitwise"), deletions, substitutions, and adjacent transpositions.
 */
export function damerauDistance(a: string, b: string, maxDist = 2): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
  }

  return dp[m][n];
}

function tokenize(normStr: string): string[] {
  return normStr.split(/[^a-z0-9./-]+/).filter((w) => w.length >= 2);
}

function scoreTermAgainstDoc(term: string, hayTitle: string, hayAll: string, tokens: string[]): number {
  if (hayTitle.includes(term)) return 10;
  if (hayAll.includes(term)) return 5;

  // 1. Collapsed double-letter typo check ("bitwwise" -> "bitwise", "vllan" -> "vlan")
  const collapsedTerm = collapseRepeats(term);
  if (collapsedTerm.length >= 3 && collapsedTerm !== term) {
    if (hayTitle.includes(collapsedTerm)) return 8;
    if (hayAll.includes(collapsedTerm)) return 4.5;
  }

  // 2. Fuzzy Damerau-Levenshtein against document tokens (only for terms >= 4 chars)
  if (term.length >= 4) {
    const allowedDist = term.length >= 7 ? 2 : 1;
    let bestDist = allowedDist + 1;

    for (const tok of tokens) {
      if (Math.abs(tok.length - term.length) > allowedDist) {
        // Also check prefix similarity on longer words (e.g. "bitwwis" matching "bitwise")
        if (tok.length > term.length && tok.length - term.length <= 3) {
          const prefDist = damerauDistance(term, tok.slice(0, term.length), 1);
          if (prefDist <= 1 && prefDist < bestDist) bestDist = prefDist;
        }
        continue;
      }
      const d = damerauDistance(term, tok, allowedDist);
      if (d < bestDist) {
        bestDist = d;
        if (bestDist === 1) break;
      }
      if (collapsedTerm !== term) {
        const dc = damerauDistance(collapsedTerm, collapseRepeats(tok), 1);
        if (dc === 0) return 4;
      }
    }

    if (bestDist <= allowedDist) {
      return bestDist === 1 ? 3.2 : 2;
    }
  }

  return 0;
}

export function searchDocuments<T extends SearchableDoc>(
  docs: T[],
  rawQuery: string,
  limit = 14
): T[] {
  const q = normalizeVi(rawQuery.trim());
  if (!q) return docs.slice(0, Math.min(8, limit));

  const terms = q.split(/\s+/).filter(Boolean);
  if (terms.length === 0) return docs.slice(0, Math.min(8, limit));

  const scored: { doc: T; score: number }[] = [];

  for (const doc of docs) {
    const hayTitle = normalizeVi(`${doc.code ?? ''} ${doc.title}`);
    const hayAll = normalizeVi(`${doc.code ?? ''} ${doc.title} ${doc.excerpt} ${doc.keywords}`);
    const tokens = tokenize(hayAll);

    let total = 0;
    let matchedCount = 0;

    for (const t of terms) {
      const s = scoreTermAgainstDoc(t, hayTitle, hayAll, tokens);
      if (s > 0) {
        total += s;
        matchedCount++;
      }
    }

    // Require all terms for short queries (1-2 words); allow >= 65% match for longer phrases
    const minNeeded = terms.length <= 2 ? terms.length : Math.ceil(terms.length * 0.65);
    if (matchedCount >= minNeeded && total > 0) {
      // Bonus when full query matches as contiguous phrase
      if (hayTitle.includes(q)) total += 6;
      else if (hayAll.includes(q)) total += 3;
      scored.push({ doc, score: total });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.doc);
}
