import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  base: process.env.PALANA_BASE ?? '/',
  outDir: process.env.PALANA_OUT ?? './dist',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  // No code inside the page itself, so the page's safety rules (CSP) can forbid it. The one line on Home is allowed by its exact text.
  vite: { build: { assetsInlineLimit: 0 } },
});
