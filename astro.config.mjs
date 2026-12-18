import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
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

export default defineConfig({
  site: isGitHubPages ? 'https://nhanlequy12.github.io' : 'http://localhost:4321',
  base: rawBase,
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [remarkPrefixBaseLinks],
    rehypePlugins: [rehypeWrapLessonSections],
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
