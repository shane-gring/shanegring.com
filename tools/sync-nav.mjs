#!/usr/bin/env node
/**
 * RETIRED. This rewrote the <nav class="site-nav"> block in every tracked .html file.
 */
console.error(`
tools/sync-nav.mjs is retired.

The nav is one component now: src/components/Nav.astro. Edit it there and rebuild; every page
picks it up. There are no per-page nav copies to sync.
`);
process.exit(1);
