import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Keep these schemas in sync with public/admin/config.yml (Sveltia CMS).

export const WORK_TYPES = ['brand', 'web', 'print', 'app'] as const;

const pages = defineCollection({
  loader: glob({ pattern: '*.{md,mdx}', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    heading: z.string().optional(),
    lede: z.string().optional(),
    steps: z
      .object({
        heading: z.string(),
        items: z.array(z.object({ title: z.string(), body: z.string() })),
      })
      .optional(),
  }),
});

const offers = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/offers' }),
  schema: z.object({
    title: z.string(),
    price: z.string(),
    cadence: z.string().optional(),
    summary: z.string(),
    bullets: z.array(z.string()).min(1).max(5),
    ctaLabel: z.string(),
    featured: z.boolean().default(false),
    order: z.number().int().default(999),
  }),
});

const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
    published: z.boolean().default(false),
    types: z.array(z.enum(WORK_TYPES)).default([]),
    client: z.string().optional(),
    projectDate: z.string().optional(),
    projectUrl: z.url().optional(),
    order: z.number().int().default(999),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    gallery: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    legacy: z
      .object({
        wpId: z.number().int().optional(),
        url: z.url().optional(),
        modified: z.coerce.date().optional(),
        thumbnail: z.url().optional(),
        gallery: z.array(z.url()).default([]),
      })
      .optional(),
  }),
});

export const collections = { pages, offers, work };
