#!/usr/bin/env node
/**
 * Generates functions/routes.json — the manifest the 404 + markdown-negotiation
 * middleware reads at the edge.
 *
 *   node tools/build-routes.mjs [--check]
 *
 * Why this exists: the Cloudflare Pages project serves an SPA-style fallback,
 * so any unknown path returns index.html with HTTP 200 (a "soft 404"). Agents
 * probing for resources then conclude every path exists. The middleware turns
 * unknown paths into real 404s, but to do that it needs to know which paths are
 * real. It can't read the filesystem at the edge, so we bake the list here.
 *
 * The manifest is derived from the Astro build output (dist/, or $OUT_DIR),
 * which is exactly what `wrangler pages deploy dist` uploads. It must run after
 * `astro build`; `npm run build` chains it.
 *
 * Output shape:
 *   {
 *     "pages":     { "/about": "/about.md", "/about.html": "/about.md", ... },
 *     "assets":    ["/styles.css", "/images/cloud-1.svg", ...],
 *     "redirects": ["/operating-map", "/find-out", ...]
 *   }
 *
 * `pages` maps every servable HTML-page URL (clean URL, .html URL, and the
 * directory forms for index pages) to its Markdown sibling. `assets` is every
 * other servable file. `redirects` is every source path in _redirects, so the
 * middleware lets those through to Pages rather than 404ing them.
 *
 * Runs as part of `npm run build` (so CI cannot drift from what ships). --check exits non-zero if the committed manifest is
 * stale, without writing.
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve, relative, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const OUT = resolve(ROOT, 'functions/routes.json');

// The build output is the deploy set: it is exactly what `wrangler pages
// deploy dist` uploads (Astro pages plus everything copied from public/).
// functions/ is compiled into Workers separately and never appears here.
// OUT_DIR matches astro.config.mjs so parallel builds can use their own dir.
const DIST = resolve(ROOT, process.env.OUT_DIR || 'dist');
if (!existsSync(DIST)) {
  console.error(`build-routes: ${DIST} does not exist; run \`astro build\` first`);
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) out.push(...walk(abs));
    else out.push(relative(DIST, abs).split(sep).join('/'));
  }
  return out;
}
const served = walk(DIST);
const servedSet = new Set(served);

const pages = {};
const assets = [];
const missingMd = [];

for (const file of served) {
  const url = '/' + file;
  if (file.endsWith('.html')) {
    const md = url.replace(/\.html$/, '.md');
    if (!servedSet.has(md.slice(1))) missingMd.push(file);
    const isIndex = /(^|\/)index\.html$/.test(file);
    if (isIndex) {
      const dir = url.replace(/index\.html$/, ''); // "/" or "/blog/"
      pages[dir] = md; // "/blog/"
      if (dir.length > 1) pages[dir.replace(/\/$/, '')] = md; // "/blog"
      pages[url] = md; // "/blog/index.html"
    } else {
      pages[url.replace(/\.html$/, '')] = md; // "/about"
      pages[url] = md; // "/about.html"
    }
  } else {
    assets.push(url);
  }
}

// Every page needs a hand-written .md twin in public/. Warn locally, fail in
// CI so a page can never deploy without one.
if (missingMd.length) {
  const msg = `build-routes: ${missingMd.length} page(s) have no .md twin in the build: ${missingMd.join(', ')}`;
  if (process.env.CI) {
    console.error(msg);
    process.exit(1);
  }
  console.warn(`WARNING ${msg}`);
}

// _redirects sources must pass through to Pages so the 301s still fire.
const redirects = [];
const redirectsFile = [join(DIST, '_redirects'), resolve(ROOT, 'public/_redirects')].find(existsSync);
if (redirectsFile) {
  for (const line of readFileSync(redirectsFile, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const from = t.split(/\s+/)[0];
    if (from && from.startsWith('/')) redirects.push(from);
  }
}

const manifest = {
  pages: sortKeys(pages),
  assets: [...new Set(assets)].sort(),
  redirects: [...new Set(redirects)].sort(),
};

const json = JSON.stringify(manifest, null, 2) + '\n';

if (CHECK) {
  const current = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
  if (current !== json) {
    console.error('routes.json is stale — run `node tools/build-routes.mjs`');
    process.exit(1);
  }
  console.log('routes.json is up to date');
} else {
  writeFileSync(OUT, json);
  console.log(
    `Wrote ${relative(ROOT, OUT)}: ${Object.keys(manifest.pages).length} page keys, ` +
      `${manifest.assets.length} assets, ${manifest.redirects.length} redirects`
  );
}

function sortKeys(obj) {
  return Object.fromEntries(Object.keys(obj).sort().map((k) => [k, obj[k]]));
}
