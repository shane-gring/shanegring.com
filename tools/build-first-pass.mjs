#!/usr/bin/env node
/**
 * RETIRED. This wrote public/handled/first-pass*.html from a PAGES table.
 */
console.error(`
tools/build-first-pass.mjs is retired.

The first pass landing pages are Astro sources now: src/pages/handled/first-pass.astro and
src/pages/handled/first-pass/<slug>.astro (one per LinkedIn ad). Copy the closest existing page,
change the headline, copy and utm slug, and keep noindex. Running the old generator would write
stale public/handled/*.html that shadows the Astro routes, so it exits instead. Then update the
matching public/handled/first-pass/<slug>.md twin and see docs/PUBLISHING.md.
`);
process.exit(1);
