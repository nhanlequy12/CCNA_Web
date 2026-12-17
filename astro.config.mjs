import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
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

export default defineConfig({
  site: isGitHubPages ? 'https://nhanlequy12.github.io' : 'http://localhost:4321',
  base: rawBase,
  output: 'static',
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    remarkPlugins: [remarkPrefixBaseLinks],
    shikiConfig: {
      theme: 'github-dark',
      langAlias: {
        cisco: 'plaintext',
        'ios-output': 'plaintext',
      },
      wrap: true,
    },
  },
});
