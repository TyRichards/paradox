// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

// The site URL drives canonical links, Open Graph URLs, the sitemap, and robots.txt.
// Set PUBLIC_SITE_URL (Cloudflare Pages → Settings → Variables) once a custom domain is live.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const site = env.PUBLIC_SITE_URL || 'https://paradox-cnd.pages.dev';

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin/') && !page.includes('/contact/thanks/'),
    }),
  ],
});
