#!/usr/bin/env node
/**
 * RETIRED. This used to generate foo.md from foo.html at the repo root.
 *
 * In the Astro layout the .md twins in public/ are hand-written (and rewritten
 * to match the redesigned copy), and the pages are built from .astro sources.
 * Running the old converter against public/*.html would overwrite those twins
 * with output from stale pre-redesign HTML, so it now refuses to run.
 *
 * The converter library (tools/html-to-markdown.mjs) and its tests remain. The
 * guarantee that every page has a twin is enforced by tools/build-routes.mjs,
 * which fails in CI when a built .html has no .md beside it.
 */
console.error('build-markdown is retired: public/*.md are hand-written. See header comment.');
process.exit(1);
