import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const text = z.string().min(1);
const chart = z.object({
  title: text,
  bars: z.array(z.object({ v: z.number(), label: z.string().optional(), kind: z.enum(['before', 'gap', 'after']).optional() })),
  showValues: z.boolean().optional(),
  legend: z.array(z.object({ kind: z.enum(['before', 'gap', 'after']), label: text })).optional(),
});
// Line chart: one value per x label per series (e.g. this year against last year).
const lineChart = z.object({
  title: text,
  x: z.array(text).min(2),
  series: z.array(z.object({ label: text, short: text.optional(), kind: z.enum(['before', 'after']), values: z.array(z.number()) })).min(1).max(4),
  unit: text.optional(),
  xEvery: z.number().int().positive().optional(), // label every Nth x value (plus the last)
  xName: text.optional(), // table header for the x column
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/case-studies' }),
  schema: z.object({
    slug: z.string(),
    client: text,
    eyebrow: text, // e.g. "Case study · Wingspan"
    h1: z.object({ pre: z.string(), u: text, post: z.string() }), // u = rust-underlined phrase
    sub: text,
    logo: z.object({
      src: text,
      alt: text,
      filter: z.string().optional(), // CSS filter from Paper, e.g. "brightness(0)"
    }),
    hero: z.object({ src: text, alt: z.string() }),
    numbers: z.array(z.object({ value: text, label: text })).min(1).max(3),
    beforeAfter: z.object({
      eyebrow: text,
      heading: text,
      body: text,
      beforeLabel: text,
      beforeBody: text,
      afterLabel: text,
      afterBody: text,
    }),
    work: z.object({
      eyebrow: text,
      heading: text,
      rows: z.array(z.object({ title: text, body: text })).min(1).max(4),
    }),
    slides: z.array(z.object({ src: text, url: text, label: text })).length(6),
    quote: z.object({
      text: text,
      name: z.string(),
      role: z.string(),
      placeholder: z.boolean(),
      photo: z.string().optional(),
    }),
    // Shown on /work/ and the homepage; filled in after extraction.
    list: z.object({ tag: text, summary: text }).optional(),
    seo: z.object({
      title: text,
      description: text,
      ogTitle: z.string().optional(),
      ogDescription: z.string().optional(),
    }),
  }),
});


// Case studies v2 (Paper C1 to C7, 2026-12-17): problem, the calls we made, what we built,
// sourced numbers, honest status. Every number carries its window and source in results.source.
const img = z.object({ src: text, alt: z.string() });
const cases = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/cases' }),
  schema: z.object({
    slug: z.string(),
    client: text,
    seo: z.object({ title: text, description: text }),
    tag: z.string().optional(), // e.g. "Ops platform", shown in the eyebrow
    logo: z.object({ src: text, alt: text, w: z.number(), h: z.number(), filter: z.boolean().optional() }),
    hero: img,
    h1: z.object({ pre: z.string(), u: text, post: z.string() }),
    sub: text,
    stat: z.object({ value: text, label: text }).optional(), // the case study's one number, shown in the hero
    facts: z.array(z.object({ label: text, value: text, logo: img.extend({ w: z.number(), h: z.number() }).optional() })).min(3).max(4),
    before: z.object({ heading: text, items: z.array(z.object({ title: text, body: text })).min(2).max(4) }),
    decisions: z.object({ heading: text, items: z.array(z.object({ title: text, weighed: text, body: text })).min(2).max(4) }),
    system: z.object({ heading: text, nodes: z.array(z.object({ kicker: text, title: text, body: text })).min(2).max(5) }),
    screens: z.array(img).max(4),
    results: z.object({
      eyebrow: text,
      heading: text,
      chart: z.union([chart, lineChart]).optional(),
      stats: z.array(z.object({ value: text, label: text })).max(4).default([]),
      // Extra chart + stats rows under the first (e.g. one row per site).
      more: z.array(z.object({ chart, stats: z.array(z.object({ value: text, label: text })).min(1).max(4) })).optional(),
      source: text,
    }),
    quote: z.object({ text: text, name: text, role: text, photo: z.string().optional() }).optional(),
    status: text.optional(),
    next: z.object({ label: text, text: text, href: text }),
  }),
});

export const collections = { 'case-studies': caseStudies, cases };
