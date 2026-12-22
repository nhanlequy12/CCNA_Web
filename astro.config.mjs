import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';

const isGitHubPages = process.env.GITHUB_ACTIONS === 'true' || Boolean(process.env.SITE_BASE);
const rawBase = process.env.SITE_BASE || (process.env.GITHUB_ACTIONS === 'true' ? '/CCNA_Web' : '/');
const normalizedBase = rawBase === '/' ? '' : rawBase.replace(/\/+$/, '');

function remarkPrefixBaseLinks() {
  return (tree) => {
    if (!normalizedBase) return;
    const visit = (node) => {
      if (node && node.type === 'link' && typeof node.url === 'string') {
        if (
          node.url.startsWith('/') &&
          !node.url.startsWith('//') &&
          node.url !== normalizedBase &&
          !node.url.startsWith(`${normalizedBase}/`)
        ) {
          node.url = node.url === '/' ? `${normalizedBase}/` : `${normalizedBase}${node.url}`;
        }
      }
      if (node && Array.isArray(node.children)) {
        for (const child of node.children) visit(child);
      }
    };
    visit(tree);
  };
}

function getHastText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) {
    return node.children.map(getHastText).join('');
  }
  return '';
}

function addAccessibleNames(nodes) {
  if (!Array.isArray(nodes)) return;
  for (const node of nodes) {
    if (!node || node.type !== 'element') continue;
    if (['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(node.tagName)) {
      const label = getHastText(node).replace(/\s+/g, ' ').trim();
      if (label) {
        node.properties = node.properties || {};
        if (!node.properties.ariaLabel && !node.properties['aria-label']) {
          node.properties.ariaLabel = label;
        }
      }
    }
    if (Array.isArray(node.children)) {
      addAccessibleNames(node.children);
    }
  }
}

function rehypeWrapLessonSections() {
  return (tree) => {
    if (!tree || !Array.isArray(tree.children)) return;
    const hasNumberedH2 = tree.children.some(
      (n) => n.type === 'element' && n.tagName === 'h2' && /^\d+\.\s/.test(getHastText(n).trim())
    );
    if (!hasNumberedH2) return;

    const output = [];
    let currentSec = null;

    const flush = () => {
      if (!currentSec) return;
      if (currentSec.num === '9') {
        const [heading, ...rest] = currentSec.nodes;
        addAccessibleNames(rest);
        output.push({
          type: 'element',
          tagName: 'section',
          properties: { className: ['lesson-sec'], 'data-sec': '9' },
          children: [
            {
              type: 'element',
              tagName: 'details',
              properties: { className: ['lesson-sources-details'] },
              children: [
                {
                  type: 'element',
                  tagName: 'summary',
                  properties: { className: ['lesson-sources-summary'], id: heading.properties?.id },
                  children: [
                    { type: 'text', value: getHastText(heading).trim() },
                  ],
                },
                {
                  type: 'element',
                  tagName: 'div',
                  properties: { className: ['lesson-sources-body'] },
                  children: rest,
                },
              ],
            },
          ],
        });
      } else {
        addAccessibleNames(currentSec.nodes);
        output.push({
          type: 'element',
          tagName: 'section',
          properties: { className: ['lesson-sec'], 'data-sec': currentSec.num },
          children: currentSec.nodes,
        });
      }
      currentSec = null;
    };

    for (const node of tree.children) {
      if (node.type === 'element' && node.tagName === 'h2') {
        const match = getHastText(node).trim().match(/^(\d+)\.\s/);
        if (match) {
          flush();
          currentSec = { num: match[1], nodes: [node] };
          continue;
        }
      }
      if (currentSec) {
        currentSec.nodes.push(node);
      } else {
        output.push(node);
      }
    }
    flush();
    tree.children = output;
  };
}

const GLOSSARY_STOP_TOKENS = new Set([
  'bit',
  'byte',
  'pool',
  'dig',
  'stp',
  'state',
  'playbook',
  'mnemonic',
  'records',
  'local fallback',
  'single-mode',
  'transceiver',
  'inform',
  'trap',
  'full',
  'active',
  'passive',
  'standard',
  'windows',
  'linux',
  'macos',
  'cisco ios',
  'ipv4',
  'ipv6',
  'ah',
  'dr',
  'ad',
  'pd',
  'l1',
  'l2',
  'l3',
  'ip',
  'os',
  'vm',
  'mac',
]);

const GLOSSARY_CURATED_ALIASES = [
  ['OSPF', 'OSPFv2 & OSPFv3 (AD 110, IP Protocol 89)'],
  ['ACL', 'IPv4 ACL & Wildcard Mask'],
  ['DNS', 'DNS Records (A, AAAA, CNAME, MX, NS, PTR)'],
  ['SSH', 'SSHv2 (TCP 22) & Local Fallback'],
  ['VLAN', 'VLAN Tag 802.1Q (TPID 0x8100 & 12-bit VID)'],
  ['DHCP', 'DORA (DHCPv4 Process)'],
  ['RFC 1918', 'RFC 1918 Private IPv4'],
  ['EUI-64', 'Modified EUI-64'],
  ['T568B', 'T568A / T568B Pinout (Straight-Through vs Crossover)'],
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildGlossaryMatcher() {
  let src = '';
  try {
    src = fs.readFileSync(new URL('./src/data/glossary.ts', import.meta.url), 'utf8');
  } catch {
    return null;
  }

  const rawTerms = [...src.matchAll(/term:\s*'([^']+)'/g)].map((m) => m[1]);
  if (rawTerms.length === 0) return null;

  const rawTermSet = new Set(rawTerms);
  const tokenMap = new Map();

  const register = (token, canonical, priority) => {
    const clean = token.trim().replace(/^[(\s]+|[)\s]+$/g, '');
    if (clean.length < 3 || clean.length > 42) return;
    if (!/^[A-Za-z0-9][A-Za-z0-9\s.+/-]*[A-Za-z0-9+]$/.test(clean)) return;
    if (!/[A-Za-z]/.test(clean)) return;

    const lower = clean.toLowerCase();
    if (GLOSSARY_STOP_TOKENS.has(lower)) return;

    const existing = tokenMap.get(lower);
    if (!existing || priority < existing.priority) {
      const exactCase =
        !clean.includes(' ') &&
        (clean === clean.toUpperCase() || clean.length <= 5 || clean === 'Giants');
      tokenMap.set(lower, { token: clean, canonical, priority, exactCase });
    }
  };

  for (const raw of rawTerms) {
    const withoutParens = raw.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    const parts = withoutParens
      .split(/\s*(?:\s\/\s|\s&\s|,\s+|\s+vs\.?\s+)\s*/i)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const part of parts) {
      register(part, raw, parts.length === 1 ? 1 : 2);
    }

    for (const pm of raw.matchAll(/\(([^)]+)\)/g)) {
      const inside = pm[1].trim();
      const subParts = inside
        .split(/\s*(?:\/|&|,|·)\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const sp of subParts) {
        if (
          /^[A-Z][A-Z0-9+]{2,6}$/.test(sp) ||
          sp === 'IaC' ||
          sp === 'Magic Number' ||
          sp === 'Default Route' ||
          sp === 'Port Mirroring'
        ) {
          register(sp, raw, 3);
        }
      }
    }
  }

  for (const [alias, canonical] of GLOSSARY_CURATED_ALIASES) {
    if (rawTermSet.has(canonical)) {
      register(alias, canonical, 4);
    }
  }

  const entries = [...tokenMap.values()].sort((a, b) => b.token.length - a.token.length);
  if (entries.length === 0) return null;

  const lookup = new Map();
  for (const entry of entries) {
    lookup.set(entry.token.toLowerCase(), entry);
  }

  const pattern = `(?<![\\p{L}0-9_-])(?:${entries.map((e) => escapeRegex(e.token)).join('|')})(?![\\p{L}0-9_+-])`;
  return { pattern, lookup };
}

const GLOSSARY_MATCHER = buildGlossaryMatcher();
const ALLOWED_GLOSS_SECS = new Set(['1', '2', '3', '4']);
const GLOSS_SKIP_TAGS = new Set([
  'a',
  'code',
  'pre',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'svg',
  'script',
  'style',
  'summary',
  'button',
]);
const MAX_GLOSS_HIGHLIGHTS_PER_LESSON = 16;

function hasHastClass(node, className) {
  const cls = node?.properties?.className;
  if (Array.isArray(cls)) return cls.includes(className);
  if (typeof cls === 'string') return cls.split(/\s+/).includes(className);
  return false;
}

function rehypeInlineGlossary() {
  return (tree) => {
    if (!GLOSSARY_MATCHER || !tree || !Array.isArray(tree.children)) return;

    const { pattern, lookup } = GLOSSARY_MATCHER;
    const regex = new RegExp(pattern, 'giu');
    const usedCanonicals = new Set();
    let matchCount = 0;

    const walkChildren = (children) => {
      if (!Array.isArray(children) || matchCount >= MAX_GLOSS_HIGHLIGHTS_PER_LESSON) return;

      for (let i = 0; i < children.length && matchCount < MAX_GLOSS_HIGHLIGHTS_PER_LESSON; i++) {
        const child = children[i];
        if (!child) continue;

        if (child.type === 'element') {
          if (GLOSS_SKIP_TAGS.has(child.tagName) || hasHastClass(child, 'ccna-gloss-term')) {
            continue;
          }
          walkChildren(child.children);
          continue;
        }

        if (child.type !== 'text' || typeof child.value !== 'string' || child.value.length < 3) {
          continue;
        }

        const value = child.value;
        regex.lastIndex = 0;
        const nextNodes = [];
        let lastIndex = 0;
        let m;

        while (
          matchCount < MAX_GLOSS_HIGHLIGHTS_PER_LESSON &&
          (m = regex.exec(value)) !== null
        ) {
          const matchedText = m[0];
          const entry = lookup.get(matchedText.toLowerCase());
          if (!entry) continue;
          if (entry.exactCase && matchedText !== entry.token) continue;
          if (usedCanonicals.has(entry.canonical)) continue;

          if (m.index > lastIndex) {
            nextNodes.push({ type: 'text', value: value.slice(lastIndex, m.index) });
          }

          usedCanonicals.add(entry.canonical);
          matchCount += 1;
          nextNodes.push({
            type: 'element',
            tagName: 'button',
            properties: {
              type: 'button',
              className: ['ccna-gloss-term'],
              'data-gloss-term': entry.canonical,
              ariaLabel: `${matchedText}: xem định nghĩa ${entry.canonical}`,
            },
            children: [{ type: 'text', value: matchedText }],
          });
          lastIndex = m.index + matchedText.length;
        }

        if (nextNodes.length > 0) {
          if (lastIndex < value.length) {
            nextNodes.push({ type: 'text', value: value.slice(lastIndex) });
          }
          children.splice(i, 1, ...nextNodes);
          i += nextNodes.length - 1;
        }
      }
    };

    for (const node of tree.children) {
      if (matchCount >= MAX_GLOSS_HIGHLIGHTS_PER_LESSON) break;
      if (!node || node.type !== 'element' || node.tagName !== 'section') continue;
      if (!hasHastClass(node, 'lesson-sec')) continue;
      const sec = String(node.properties?.['data-sec'] ?? node.properties?.dataSec ?? '');
      if (!ALLOWED_GLOSS_SECS.has(sec)) continue;
      walkChildren(node.children);
    }
  };
}

// Wide tables scroll inside their own box instead of stretching the page on phones.
function rehypeScrollableTables() {
  const wrap = (node) => {
    if (!Array.isArray(node.children)) return;
    node.children = node.children.map((child) => {
      if (child.type !== 'element' || child.tagName !== 'table') {
        wrap(child);
        return child;
      }
      return {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], tabIndex: 0, role: 'group', ariaLabel: 'Bảng, cuộn ngang được' },
        children: [child],
      };
    });
  };
  return wrap;
}

// After the build: fill the service worker's precache list from the real output, and write sitemap.xml.
function offlineAndSitemap() {
  let site = '';
  return {
    name: 'offline-and-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site;
      },
      'astro:build:done': ({ dir, pages }) => {
        const root = fileURLToPath(dir);
        const files = fs
          .readdirSync(root, { recursive: true, withFileTypes: true })
          .filter((e) => e.isFile())
          .map((e) => `${e.parentPath}/${e.name}`.replace(/\\/g, '/').slice(root.length).replace(/^\/+/, ''))
          .filter((f) => !['sw.js', '.nojekyll', '404.html', 'og-image.png', 'sitemap.xml'].includes(f))
          .sort();

        const hash = createHash('sha256');
        for (const f of files) hash.update(f).update(fs.readFileSync(root + f));

        const swPath = `${root}sw.js`;
        const urls = files.map((f) => `${normalizedBase}/${f.replace(/(^|\/)index\.html$/, '$1')}`);
        const sw = fs
          .readFileSync(swPath, 'utf8')
          .replace("'__BUILD_ID__'", () => JSON.stringify(hash.digest('hex').slice(0, 12)))
          .replace('[/* __PRECACHE__ */]', () => JSON.stringify(urls));
        if (sw.includes('__BUILD_ID__') || sw.includes('__PRECACHE__')) {
          throw new Error('sw.js: precache placeholders were not filled');
        }
        fs.writeFileSync(swPath, sw);

        const locs = pages
          .filter((p) => !p.pathname.startsWith('404'))
          .map((p) => `<url><loc>${new URL(`${normalizedBase}/${p.pathname}`, site).href}</loc></url>`);
        fs.writeFileSync(
          `${root}sitemap.xml`,
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs.join('\n')}\n</urlset>\n`
        );
      },
    },
  };
}

export default defineConfig({
  site: isGitHubPages ? 'https://nhanlequy12.github.io' : 'http://localhost:4321',
  base: rawBase,
  output: 'static',
  // Astro 7's default ('jsx') drops the spaces between adjacent inline labels.
  compressHTML: true,
  integrations: [react(), offlineAndSitemap()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const norm = id.replace(/\\/g, '/');
            if (norm.includes('/src/data/v2-bank-d1-d2')) return 'quiz-bank-d1-d2';
            if (norm.includes('/src/data/v2-bank-d3-d5')) return 'quiz-bank-d3-d5';
            if (norm.includes('/src/data/v2-extra-practice')) return 'extra-practice';
            if (
              norm.includes('/src/data/stage0-practice') ||
              /\/src\/data\/domain[1-5]-practice/.test(norm)
            ) {
              return 'core-practice';
            }
          },
        },
      },
    },
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkPrefixBaseLinks],
      rehypePlugins: [rehypeWrapLessonSections, rehypeInlineGlossary, rehypeScrollableTables],
    }),
    shikiConfig: {
      theme: 'github-dark',
      langAlias: {
        cisco: 'plaintext',
        'ios-output': 'plaintext',
      },
      wrap: false,
    },
  },
});
