#!/usr/bin/env node
/**
 * RETIRED. This rewrote the announcement banner block in every tracked .html file.
 */
console.error(`
tools/sync-announce.mjs is retired.

The site chrome is src/layouts/BaseLayout.astro, src/components/Nav.astro and Footer.astro.
There is no per-page banner block to sync. Add a banner in BaseLayout if one is needed again.
`);
process.exit(1);
