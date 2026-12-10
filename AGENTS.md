# Paradox site

Static Astro site for Paradox (Ty Richards' business process & automation agency) on Cloudflare Pages.
GitHub Actions (.github/workflows/deploy.yml, wrangler pages deploy, project `paradox`) deploys every push:
`main` -> https://paradoxagency.com, `dev` -> https://dev.paradoxagency.com. Cloudflare's Git integration stays off.
Source of these rules: docs/stack-playbook.md (§9). Read the matching section first (theme §4, blocks §5, collections §6).
Where this file and the playbook differ, this file wins (manual dark toggle, 650 headings / 700 buttons, mint brand, dev branch +
Actions deploy, FormSubmit, Sveltia, routes in src/pages instead of the `url` catch-all).

## Stack (decided, do not re-litigate)
Astro static output; Content Collections + Zod (src/content.config.ts: pages, offers, work; .md files, .mdx allowed for pages);
auto-injected MDX primitives (src/components/mdx/index.ts: Section, Button, Icon; add more from playbook §5.3 only when needed);
routes stay in src/pages/*.astro (no `url` catch-all); Tailwind v4 (@tailwindcss/vite, typography) + DaisyUI v5;
ONE src/styles/global.css (themes paradox-light default + paradox-dark, @theme tokens, x-* classes); @fontsource-variable/work-sans;
icons = <Icon name> / getIcon() (Font Awesome 6 Iconify JSON, inlined at build); no islands, no Preact
(interactivity = native HTML + small vanilla inline scripts); forms = the FormSubmit form on /contact/ (keep action and fields);
Sveltia CMS at /admin/ (public/admin/config.yml mirrors src/content.config.ts, src/lib/site.ts, src/lib/ui.ts; change them together;
quote YAML flow-map values that contain commas).

## Hard rules
1. Content is the source of truth: copy lives in src/content/ and src/data/ (site.json, ui.json), never hardcoded in components.
   Keep URLs, titles, descriptions, canonicals and redirects (public/_redirects) exact; site URL comes from PUBLIC_SITE_URL.
2. paradoxcreative.com and anything in production are never changed; access to them is GET-only. No DNS or Cloudflare dashboard changes.
3. Do not copy bad spacing from an old design. Improve it.
4. Secrets never enter the repo, logs or output. Do not print .env or auth variables.
5. No wrangler login, no global wrangler, no manual deploys: GitHub Actions deploys. $0 only (Pages free tier, no SSR adapter).
6. Don't invent client work, testimonials or stats. Work entries stay hidden unless `published: true`.

## Template rules
- Light theme by default; dark only via the header toggle (DaisyUI theme-controller + localStorage). Never `prefersdark` or
  prefers-color-scheme. The footer is an ink band in both themes.
- Tokens, not hex: paper #EAE9E3, ink #1E1D1C, brand mint #72EBC7 (fills with ink text, or accents on ink; never small text or thin
  lines on paper). Headings 650 and lowercase (CSS only); buttons, nav and eyebrows 700; pill buttons; one mint primary per page.
- Left-align headlines and body by default; center only where the design deliberately centers.
- Header/footer = src/components/site/ (SiteHeader, SiteFooter), rendered by src/layouts/BaseLayout.astro; never in content.
- FAQ = <Faq> + <FaqItem q>; questions = body paragraph type, bold only. Stars = <Stars />. Card rows = <IconCard> inside
  <Columns align="stretch">. Create these from playbook §5.3 the first time a page needs them.
- CTA buttons side by side on desktop, stacked on mobile; the mobile menu is a native <details>.

## Do / Don't (full list: docs/stack-playbook.md §9.1)
Do: use tokens (bg-base-100, text-muted, var(--x-line)) and add a token before adding a hex; give every image alt, width, height
and loading; keep tap targets >= 44px; test at 390px and 1440px in light and dark.
Don't: add a second stylesheet, a tailwind.config.js, component <style> blocks, inline styles or arbitrary hex in components;
put margins on content in MDX beyond small local mt-*; print secrets; touch DNS or production; force-push.

## Workflow
Work on `dev`; never push to `main` unless the task says so. Gate EVERY push: npm run check && npm run build.
Then git push origin dev and verify https://dev.paradoxagency.com (<meta name="build"> = the pushed SHA). Small commits; one owner per path.
Dev server: `astro dev --background` (astro dev stop/status/logs). CMS on the dev server: /admin/index.html.
