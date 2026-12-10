// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

// The site URL drives canonical links, Open Graph URLs, the sitemap, and robots.txt.
// Set PUBLIC_SITE_URL (Cloudflare Pages → Settings → Variables) once a custom domain is live.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = env.PUBLIC_SITE_URL || 'https://paradoxagency.com';

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',                      // no adapter needed
  build: { format: 'directory' },        // /about/ -> dist/about/index.html
  trailingSlash: 'always',               // every URL ends in /
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/admin/') && !page.includes('/contact/thanks/'),
    }),
  ],
  vite: { plugins: [tailwindcss()] },    // Tailwind v4 = a Vite plugin, not an Astro integration
});
