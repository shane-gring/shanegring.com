import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const text = z.string().min(1);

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
    numbers: z.array(z.object({ value: text, label: text })).length(3),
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

export const collections = { 'case-studies': caseStudies };
