import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Cloudflare Pages serves extensionless URLs from `name.html` files, so build
// pages as files (about.html, work/iwbi.html, work/index.html) to keep every
// existing URL unchanged. Functions in /functions are deployed by Pages from
// the repo root and are not part of this build.
export default defineConfig({
  site: 'https://shanegring.com',
  output: 'static',
  // OUT_DIR lets parallel agents build without clobbering each other's dist/.
  outDir: process.env.OUT_DIR || './dist',
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
  // Local preview on the Mac mini, reached from the laptop as http://mini:<port>.
  server: { host: true, allowedHosts: ['mini', 'mini.local', 'localhost'] },
  vite: { plugins: [tailwindcss()] },
});
