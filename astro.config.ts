import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  base: process.env.PALANA_BASE ?? '/',
  outDir: process.env.PALANA_OUT ?? './dist',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  // No code inside the page itself, so the page's safety rules (CSP) can forbid it. The one line on Home is allowed by its exact text.
  // The styles that all pages share are files of their own: a phone loads and saves them once, not in every page. Only a page's own few lines stand in the page.
  vite: { build: { assetsInlineLimit: (file, body) => file.endsWith('.css') && body.length < 3000 } },
});
