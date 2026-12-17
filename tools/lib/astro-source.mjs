/**
 * Shared by the legacy page generators (build-blog, build-notes).
 *
 * Those generators still render a full HTML page as a string. The Astro site
 * wants the page split in two: a meta JSON (src/data/ported/blog/<name>.json)
 * and the <main> markup (src/components/ported/blog/bodies/<name>.html), both
 * rendered by src/components/ported/blog/PostLayout.astro. writeSource() takes
 * the rendered page, splits it, and writes those two files.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { htmlToMarkdown } from '../html-to-markdown.mjs';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const META_DIR = resolve(ROOT, 'src/data/ported/blog');
export const BODY_DIR = resolve(ROOT, 'src/components/ported/blog/bodies');
export const PUBLIC = resolve(ROOT, 'public');

const unesc = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&amp;/g, '&');

function metaContent(head, attr, name) {
  const re = new RegExp(`<meta\\s+${attr}="${name}"\\s+content="([^"]*)"\\s*/?>`);
  const m = head.match(re);
  return m ? unesc(m[1]) : null;
}

export function splitPage(html) {
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  const main = html.match(/<main[^>]*>\n?([\s\S]*?)\n?<\/main>/)[1];
  const jsonLd = [...head.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)].map((m) => JSON.parse(m[1]));
  const extraHead = [];
  const published = head.match(/<meta property="article:published_time"[^>]*>/);
  if (published) extraHead.push(published[0]);
  const rss = head.match(/<link rel="alternate" type="application\/rss\+xml"[^>]*>/);
  if (rss) extraHead.push(rss[0]);
  const meta = {
    title: unesc(head.match(/<title>([\s\S]*?)<\/title>/)[1]),
    description: metaContent(head, 'name', 'description'),
    canonical: (head.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] ?? null,
    ogType: metaContent(head, 'property', 'og:type'),
    ogTitle: metaContent(head, 'property', 'og:title'),
    ogDescription: metaContent(head, 'property', 'og:description'),
    twitterCard: metaContent(head, 'name', 'twitter:card'),
    twitterTitle: metaContent(head, 'name', 'twitter:title'),
    twitterDescription: metaContent(head, 'name', 'twitter:description'),
    ogImage: metaContent(head, 'property', 'og:image'),
    keywords: metaContent(head, 'name', 'keywords'),
    noindex: /name="robots" content="noindex/.test(head),
    extraHead,
    jsonLd,
  };
  return { meta, body: main };
}

/** Split a rendered page and write <name>.json + <name>.html into the Astro sources. */
export function writeSource(name, html, { dry = false, md = null } = {}) {
  const { meta, body } = splitPage(html);
  const metaPath = resolve(META_DIR, `${name}.json`);
  // Inline <script> blocks (scripts[]) are not in the rendered head; keep any the page already had.
  if (existsSync(metaPath)) {
    const old = JSON.parse(readFileSync(metaPath, 'utf8'));
    if (old.scripts) meta.scripts = old.scripts;
  }
  if (dry) return { meta, body };
  mkdirSync(META_DIR, { recursive: true });
  mkdirSync(BODY_DIR, { recursive: true });
  writeFileSync(metaPath, JSON.stringify(meta, null, 1));
  writeFileSync(resolve(BODY_DIR, `${name}.html`), body + '\n');
  // Markdown twin (served to agents, required by build-routes in CI): public/<md>
  if (md) {
    mkdirSync(dirname(resolve(PUBLIC, md)), { recursive: true });
    writeFileSync(resolve(PUBLIC, md), htmlToMarkdown(html, md.replace(/\.md$/, '.html')));
  }
  return { meta, body };
}
