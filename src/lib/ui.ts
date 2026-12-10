import { z } from 'astro/zod';
import raw from '../data/ui.json';

const page = z.object({ title: z.string(), lede: z.string(), backLabel: z.string() });

// Interface text (labels, buttons, messages). Edited in Sveltia CMS under "Site settings → Interface text".
const uiSchema = z.object({
  header: z.object({
    skipToContent: z.string(),
    menuOpen: z.string(),
    menuClose: z.string(),
    menuTitle: z.string(),
  }),
  hero: z.object({ primary: z.string(), secondary: z.string() }),
  footer: z.object({ tagline: z.string() }),
  tiers: z.object({ heading: z.string(), lede: z.string().optional() }),
  letter: z.object({ name: z.string(), role: z.string() }),
  work: z.object({
    title: z.string(),
    description: z.string(),
    lede: z.string(),
    empty: z.string(),
  }),
  contact: z.object({
    subject: z.string(),
    firstNameLabel: z.string(),
    lastNameLabel: z.string(),
    emailLabel: z.string(),
    companyLabel: z.string(),
    websiteLabel: z.string(),
    offerLabel: z.string(),
    offerOther: z.string(),
    situationLabel: z.string(),
    situations: z.array(z.string()).min(1),
    timingLabel: z.string(),
    timings: z.array(z.string()).min(1),
    messageLabel: z.string(),
    messagePlaceholder: z.string(),
    sourceLabel: z.string(),
    sourcePlaceholder: z.string(),
    submitLabel: z.string(),
    orEmail: z.string(),
  }),
  thanks: page,
  notFound: page,
});

export const ui = uiSchema.parse(raw);
