import { z } from 'astro/zod';
import raw from '../data/site.json';

// src/data/site.json is edited by Sveltia CMS ("Site settings"), so validate it at build time.
const siteSchema = z.object({
  name: z.string(),
  title: z.string(),
  description: z.string(),
  owner: z.string(),
  email: z.string(),
  nav: z.array(
    z.object({
      label: z.string(),
      href: z.string(),
      /** quiet: smaller and lighter; button: outlined pill. */
      style: z.enum(['quiet', 'button']).optional(),
    }),
  ),
});

export const site = siteSchema.parse(raw);
