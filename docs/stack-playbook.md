# Astro Marketing-Site Stack Playbook

A portable, brand-neutral guide to a static Astro marketing site built with **Astro Content Collections + MDX**, **Tailwind CSS v4**, **DaisyUI v5**, inline **Font Awesome 6** SVG icons, **Sveltia CMS** (optional), and **Cloudflare Pages**. It was extracted from a real production-grade repo (a ~700-page WordPress-to-Astro migration). Every technique, version and code shape below is real unless a section is explicitly labeled **RECOMMENDED** (not in the source repo).

Placeholders used throughout: `ACME` (company name), `example.com` (domain), `--color-brand` (primary color token), `x-` (CSS class prefix; pick your own, keep it consistent), `acme` (DaisyUI theme name).

---

## 0. How to use this file with another AI assistant

1. Drop this file in the new repo (for example `docs/stack-playbook.md`) and tell the assistant: "Follow the stack playbook exactly. Do not substitute frameworks."
2. Have it scaffold section 3, paste the theme from section 4, create the MDX blocks from section 5, then the collections from section 6.
3. Put section 9 into the repo's `AGENTS.md` (or equivalent) so every future session follows the same rules.
4. Replace the example palette in section 4 with your brand's tokens. Nothing else in the system needs to change; components only reference tokens.

---

## 1. Stack summary

| Layer | Choice | Version in source repo |
|---|---|---|
| Framework | Astro, `output: 'static'` | `astro ^7.4.1` |
| Content | Content Collections (glob loader + Zod) | built in (`astro/loaders`, `astro/zod`) |
| Page authoring | MDX for pages; plain Markdown for blog posts | `@astrojs/mdx ^8.1.0` |
| CSS | Tailwind CSS v4 via the Vite plugin (no `tailwind.config.js`) | `tailwindcss ^4.3.5`, `@tailwindcss/vite ^4.3.5` |
| Prose styling | Tailwind typography plugin (blog posts only) | `@tailwindcss/typography ^0.5.20` |
| UI kit | DaisyUI v5 (as a Tailwind plugin, custom theme) | `daisyui ^5.8.3` |
| Fonts | Self-hosted variable font via Fontsource (no Google CDN) | `@fontsource-variable/work-sans ^5.3.1` (example font) |
| Icons | Font Awesome 6 Free, resolved at build time from Iconify JSON and inlined as `<svg>` | `@iconify-json/fa6-solid ^1.2.4`, `fa6-regular ^1.2.4`, `fa6-brands ^1.2.6` |
| Interactivity | Native HTML (`<details>`, CSS scroll-snap, `:hover`/`:focus-within`) first, tiny vanilla inline `<script>` second, Preact island last resort | `@astrojs/preact ^6.1.0`, `preact ^11.3.0` (installed, zero islands in use) |
| SEO / sitemap | `@astrojs/sitemap ^3.7.7` | |
| Type gate | `@astrojs/check` + TypeScript | `@astrojs/check ^0.9.12`, `typescript ^6.0.3` |
| QA tooling | Playwright (parity screenshots) | `playwright ^1.65.2` (dev dependency) |
| Hosting | Cloudflare Pages, Git integration (push to `main` auto-deploys), static `dist/`, Pages Functions for the few dynamic bits | Node 22 build |
| CMS | **Sveltia CMS was NOT configured in the source repo** (see section 7) | n/a |

### Philosophy (the rules that make this stack work)

- **Static first, zero or minimal JS.** Headers, footers, dropdowns, mobile menu, FAQs and cards ship as plain HTML + CSS. The mobile nav is a native `<details>`; desktop dropdowns open on `:hover` / `:focus-within`; FAQs are `<details open>`. The only JS in the source site is one ~70-line vanilla slider in an inline `<script>` and third-party form embeds.
- **Inline icons.** No icon font, no runtime icon library. Icons are looked up at build time and emitted as inline SVG (`currentColor`, so they inherit text color).
- **One stylesheet.** A single `src/styles/global.css` holds Tailwind import, DaisyUI theme, tokens, and the small set of `x-*` component classes. No second theme file. No `tailwind.config.js`.
- **Content authors never touch spacing.** MDX blocks (`Section`, `Columns`, `IconCard` ...) own vertical rhythm, gutters, gaps. Authors choose semantic props (`bg="soft"`, `cols={3}`), never pixels.
- **Tokens, not hex.** No arbitrary hex in components; add a token to `@theme` instead.
- **Left-aligned by default.** Headlines and body are left-aligned everywhere; center only where the design deliberately centers.
- **Improve, don't copy.** When migrating, match content and information layout, not the old site's spacing flaws.
- **No site-wide dark mode.** Light is the only DaisyUI theme; "dark" is a *section* variant (`bg="dark"`).

---

## 2. Project structure

```text
.
├─ AGENTS.md                      # rules for AI agents (section 9), < 60 lines
├─ astro.config.mjs
├─ tsconfig.json
├─ package.json
├─ functions/
│  └─ _middleware.ts              # Cloudflare Pages Function (410 Gone paths)
├─ public/
│  ├─ _redirects                  # 301/302 rules (generated)
│  ├─ _headers                    # security headers + noindex on preview hosts
│  ├─ robots.txt
│  ├─ admin/                      # (RECOMMENDED) Sveltia CMS: index.html + config.yml
│  └─ img/                        # static images, backgrounds, logos
├─ scripts/
│  ├─ parity.mjs                  # old-vs-new screenshot + SEO diff (Playwright)
│  ├─ gen-redirects.mjs           # redirect export -> _redirects + middleware
│  ├─ middleware.test.mjs         # node:test for the middleware
│  └─ wp-to-mdx.mjs               # (migration only) WordPress blocks -> MDX
├─ .agents/skills/                # agent playbooks: theme, content-model, deploy, parity, migration
└─ src/
   ├─ content.config.ts           # collections + Zod schemas
   ├─ content/
   │  ├─ pages/    (*.mdx; home = index.mdx; folders mirror URL hierarchy)
   │  ├─ posts/    (*.md)
   │  ├─ ads/      (*.mdx; campaign landing pages)
   │  ├─ locations/<city>/index.mdx | <city>/<service>.mdx
   │  └─ ...       (states, case-studies, referrals: one folder per collection)
   ├─ components/
   │  ├─ Icon.astro               # inline FA icon
   │  ├─ mdx/                     # auto-injected MDX blocks
   │  │  ├─ index.ts              # the components map
   │  │  ├─ Section.astro  Columns.astro  Col.astro  Card.astro
   │  │  ├─ IconCard.astro Button.astro   Stars.astro
   │  │  └─ Faq.astro  FaqItem.astro  FormEmbed.astro  VideoFacade.astro
   │  ├─ site/                    # default header/footer (SiteHeader, SiteFooter ...)
   │  ├─ ad/                      # landing-page header/footer (minimal, conversion-focused)
   │  ├─ location/                # location header/footer + nearby-areas map
   │  ├─ home/                    # one-off sections (hero review slider ...)
   │  └─ post/                    # blog: TOC, sidebar, author box, sticky CTA
   ├─ layouts/
   │  ├─ BaseLayout.astro         # <html>, SEO head, chrome by collection
   │  └─ PostLayout.astro         # blog post shell (hero, TOC, sidebar)
   ├─ lib/
   │  ├─ chrome.ts                # collection -> header/footer variant
   │  ├─ icons.ts                 # build-time FA lookup
   │  └─ site.ts                  # nav data, phone, site constants
   ├─ pages/
   │  └─ [...slug].astro          # ONE catch-all route for every collection
   └─ styles/
      └─ global.css               # the ONLY stylesheet
```

Where each kind of file lives is a rule, not a suggestion: collections in `src/content/`, reusable blocks in `src/components/mdx/`, chrome in `src/components/{site,ad,location}/`, theme only in `global.css`.

---

## 3. Setup from zero

### 3.1 Install

```bash
# Node 22+
npm create astro@latest my-site -- --template minimal --typescript strict --no-git
cd my-site

npx astro add mdx sitemap preact          # preact is optional; keep only if you may need an island
npm i tailwindcss @tailwindcss/vite @tailwindcss/typography daisyui @fontsource-variable/work-sans
npm i -D @astrojs/check typescript \
  @iconify-json/fa6-solid @iconify-json/fa6-regular @iconify-json/fa6-brands \
  playwright
```

`package.json` scripts (note the dedicated `check` script):

```json
{
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "check": "astro check",
    "astro": "astro"
  }
}
```

### 3.2 `astro.config.mjs` (exact shape)

```js
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.example.com',      // used for sitemap + canonical helpers
  output: 'static',                      // no adapter needed
  build: { format: 'directory' },        // /about/ -> dist/about/index.html
  trailingSlash: 'always',               // every URL ends in /
  integrations: [mdx(), preact(), sitemap()],
  vite: { plugins: [tailwindcss()] },    // Tailwind v4 = a Vite plugin, not an Astro integration
});
```

Notes: no `@astrojs/cloudflare` adapter is used (pure static output). Only add it if you ever need SSR. `directory` + `trailingSlash: 'always'` keep URLs identical to WordPress-style permalinks and avoid duplicate-URL SEO problems.

### 3.3 `tsconfig.json` (exact shape)

```json
{
  "extends": "astro/tsconfigs/strict",
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", "parity-out"],
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "preact"
  }
}
```

The source repo defines **no `paths` aliases** (it uses relative imports). **RECOMMENDED** if you want aliases:

```json
{ "compilerOptions": { "baseUrl": ".", "paths": { "@/*": ["src/*"] } } }
```

Drop the two `jsx*` options if you do not install Preact.

### 3.4 Wiring `global.css`

Import it once, in `BaseLayout.astro`, together with the self-hosted font:

```astro
---
import '@fontsource-variable/work-sans';
import '../styles/global.css';
---
```

Tailwind v4 auto-detects class names in every non-gitignored file (`.astro`, `.mdx`, `.md`, `.ts`), so Tailwind utilities and arbitrary values written inside MDX content (for example `bg-[url(/img/bg/pattern.webp)]`) are generated with no `content:` config.

### 3.5 `.gitignore`

```text
node_modules/
dist/
.astro/
.env
.env.*
.dev.vars
.wrangler/
parity-out/
*.log
```

---

## 4. Theming (the heart of the system)

**Mental model:** three layers, all in `src/styles/global.css`.

1. `@plugin "daisyui/theme"` defines the DaisyUI **semantic** colors (primary, base-100, ...) and shape (radius, border, depth). DaisyUI components (`btn`, `card`, `collapse` ...) read these.
2. `@theme { ... }` defines Tailwind **design tokens** (extra colors, fonts, container width, fluid type sizes). Each `--color-foo` automatically becomes `bg-foo`, `text-foo`, `border-foo`, `fill-foo`, `from-foo` utilities; each `--text-foo` becomes `text-foo`; `--container-foo` becomes `max-w-foo`.
3. `@layer base/components/utilities` holds the handful of project classes (`x-wrap`, `x-section`, `x-cols`, `x-icard`, `x-faq-*`, `btn-x-*` ...) written against the tokens with `var(--...)`.

**Rule:** one source of truth per value. A hex appears once (in `@theme` or the DaisyUI theme), never in components or MDX.

### 4.1 Skeleton (top of `global.css`)

```css
@import "tailwindcss";
@plugin "@tailwindcss/typography";

/* Register ONE custom DaisyUI theme and make it the default (no dark theme). */
@plugin "daisyui" {
  themes: acme --default;
  logs: false;
}

@plugin "daisyui/theme" {
  name: "acme";
  default: true;
  color-scheme: light;

  --color-base-100: #ffffff;       /* page background */
  --color-base-200: #f4f4f4;
  --color-base-300: #e9e9e9;
  --color-base-content: #333333;   /* default text */

  --color-primary: #2563eb;        /* = --color-brand */
  --color-primary-content: #ffffff;
  --color-secondary: #f97316;      /* = --color-highlight */
  --color-secondary-content: #ffffff;
  --color-accent: #2563eb;
  --color-accent-content: #ffffff;
  --color-neutral: #333333;
  --color-neutral-content: #ffffff;

  /* DaisyUI REQUIRES these four; defaults are fine. */
  --color-info: #00b5ff;     --color-info-content: #ffffff;
  --color-success: #00a96e;  --color-success-content: #ffffff;
  --color-warning: #ffbe00;  --color-warning-content: #333333;
  --color-error: #ff5861;    --color-error-content: #ffffff;

  /* Shape. These three drive every DaisyUI component's rounding/borders. */
  --radius-box: 1.5rem;       /* cards, big boxes */
  --radius-field: 0.375rem;   /* buttons, inputs */
  --radius-selector: 0.375rem;
  --border: 2px;
  --depth: 0;                 /* flat: no DaisyUI depth effect */
  --noise: 0;
}
```

### 4.2 Tailwind tokens (`@theme`)

```css
@theme {
  /* font */
  --font-sans: "Work Sans Variable", "Work Sans", system-ui, sans-serif;

  /* palette: names are ROLES, values are the only thing you re-skin */
  --color-ink: #333333;            /* text + headings */
  --color-surface-2: #f4f4f4;      /* soft section bg */
  --color-surface-3: #e9e9e9;      /* mute section bg, cards */
  --color-surface-4: #eaf1ff;      /* tint (light brand wash), use on ~10-20% of sections */
  --color-surface-5: #ecf8fd;      /* sky (light cool wash) */
  --color-muted: #6b7280;
  --color-subtle: #9ca3af;         /* captions */
  --color-brand: #2563eb;          /* primary */
  --color-brand-md: #1d4ed8;       /* medium: hover + small text on light bg */
  --color-brand-dk: #1e40af;       /* dark: accessible link/hover text */
  --color-highlight: #f97316;      /* secondary: links, eyebrows, star color */
  --color-highlight-lt: #fb923c;
  --color-highlight-dk: #c2410c;   /* hover for highlight links */
  --color-rule: #dddddd;
  --color-slate: #6b7280;          /* slate section bg */

  /* layout */
  --container-site: 77rem;         /* -> max-w-site */

  /* fluid type scale (clamp = min, fluid middle, max) */
  --text-x-body:  clamp(1.0625rem, 0.95rem + 0.4vw, 1.3rem);
  --text-x-small: 0.9rem;
  --text-x-h1: clamp(3.1rem, calc(3.1rem + ((1vw - 0.2rem) * 1.5)), 4rem);
  --text-x-h2: clamp(1.85rem, calc(1.85rem + ((1vw - 0.2rem) * 1.583)), 2.8rem);
  --text-x-h3: 1.5rem;
  --text-x-h4: 1.3rem;
}
```

Use them in MDX as `text-[length:var(--text-x-h1)]` (the `length:` hint is required when an arbitrary `text-[...]` value is a CSS var holding a size) or via helper classes (`x-h2-xl`, `x-lead`). Colors: `text-brand-dk`, `bg-surface-4/90`, `fill-surface-4`, `stroke-brand-md`.

**Why the token names avoid DaisyUI's names:** DaisyUI owns `--color-primary/secondary/accent/neutral/base-*/info/success/warning/error`. If `@theme` redefined one, it would collide with the DaisyUI theme variable. Use role names (`brand`, `highlight`, `ink`, `surface-N`) or a prefix.

### 4.3 How tokens map to DaisyUI

| DaisyUI var | Value source | Used by |
|---|---|---|
| `--color-primary` | same hex as `--color-brand` | `btn-primary`, `link-primary`, focus rings |
| `--color-secondary` | same hex as `--color-highlight` | `btn-secondary` |
| `--color-base-100/200/300` | white / surface-2 / surface-3 | page bg, `card`, `collapse` |
| `--color-base-content` / `--color-neutral` | ink | default text, `btn-neutral` |
| `--radius-box` | 1.5rem | `card`, `modal`, also reused as `rounded-[var(--radius-box)]` in MDX |
| `--radius-field` | 0.375rem | `btn`, inputs (also used by project buttons) |

The source repo writes each shared hex twice (once in the DaisyUI theme block, once in `@theme`) rather than cross-referencing variables. Keep the two in sync by changing both when you re-skin; this is the only duplication in the system.

### 4.4 Typography rules (base layer)

```css
@layer base {
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  body {
    font-family: var(--font-sans);
    font-size: var(--text-x-body);   /* THE paragraph style: everything "body" derives from this */
    line-height: 1.45;
    letter-spacing: -0.02em;
    color: var(--color-ink);
    background: #fff;
  }
  h1, h2, h3, h4, h5, h6 {
    font-weight: 700; letter-spacing: -0.02em;
    text-wrap: balance; color: inherit;
    /* text-transform: capitalize;   <- brand choice; delete for sentence case */
  }
  h1 { font-size: var(--text-x-h1); line-height: 0.95; }
  h2 { font-size: var(--text-x-h2); line-height: 1.02; }
  h3 { font-size: var(--text-x-h3); line-height: 1.15; }
  h4, h5, h6 { font-size: var(--text-x-h4); line-height: 1.2; }
  a { color: var(--color-highlight); text-decoration: none; transition: color .15s; }
  a:hover { color: var(--color-highlight-dk); }
  :focus-visible { outline: 3px solid var(--color-highlight); outline-offset: 2px; border-radius: 4px; }
  img { max-width: 100%; height: auto; }
  strong, b { font-weight: 700; }
}
```

Hard typography rules from the source project:

- **Weights:** body 400, headings 700, buttons and nav 500.
- **FAQ questions = body paragraph type, bold only.** Same `font-size`, `line-height`, `letter-spacing`, `color` as body (inherit them), plus `font-weight: 700`. Never a heading size. If the question is rendered as an `<h3>` inside `<summary>` (SEO), neutralize the heading: `font: inherit; text-transform: none; margin: 0` (see 4.7).
- **Left-aligned by default.** Do not put `text-align:center` on sections or wrappers. Add `text-center` only on the specific block that is designed centered.
- **Minimum tap target 44px** (`min-h-11` / `min-height: 2.75rem`) for nav links, FAQ summaries, bottom card links, buttons.
- **One title size for card headings** (~1.3rem, bold) regardless of the semantic heading level (`as="h2".."h5"`). Heading level is for document outline; visual size is a token.

### 4.5 Layout primitives, section surfaces, textures

```css
@layer components {
  /* Gutter wrapper: fluid side padding; max width = content + both gutters */
  .x-wrap {
    width: 100%;
    max-width: calc(var(--container-site) + 2 * clamp(1.25rem, 7.2vw, 6.5rem));
    margin-inline: auto;
    padding-inline: clamp(1.25rem, 7.2vw, 6.5rem);
  }
  .x-wrap-narrow { max-width: calc(52rem + 2 * clamp(1.25rem, 7.2vw, 6.5rem)); }
  .x-wrap-wide   { max-width: calc(86rem + 2 * clamp(1.25rem, 5vw, 4rem)); padding-inline: clamp(1.25rem, 5vw, 4rem); }

  /* Section = full-width band that owns vertical rhythm. isolation lets ::before overlays use z-index:-1 safely. */
  .x-section { position: relative; padding-block: clamp(3.5rem, 7vw, 6rem); isolation: isolate; }
  .x-section-tight { padding-block: clamp(2.5rem, 4.5vw, 4rem); }
  .x-section-flush { padding-block: 0; }

  /* Section surfaces (the <Section bg="..."> variants) */
  .bg-section-light { background-color: #fff; }
  .bg-section-soft  { background-color: var(--color-surface-2); }
  .bg-section-mute  { background-color: var(--color-surface-3); }
  .bg-section-tint  { background-color: var(--color-surface-4); }
  .bg-section-sky   { background-color: var(--color-surface-5); }
  .bg-section-dark  { background-color: var(--color-ink); color: #fff; }
  .bg-section-slate { background-color: var(--color-slate); color: #fff; }
  .bg-section-brand { background-color: var(--color-brand); color: #fff; }
  /* links on dark surfaces */
  .bg-section-dark a:not(.btn), .bg-section-slate a:not(.btn) { color: var(--color-brand); }
  .bg-section-dark a:not(.btn):hover, .bg-section-slate a:not(.btn):hover { color: #fff; }

  /* Background art helpers: image URL is passed per section through --bg */
  .x-bg-cover  { background-image: var(--bg); background-size: cover; background-position: center; background-repeat: no-repeat; }
  .x-bg-tile   { background-image: var(--bg); background-repeat: repeat; background-size: 33.333% auto; }  /* 3 tiles across */
  .x-bg-bottom { background-image: var(--bg); background-repeat: no-repeat; background-position: center bottom; background-size: 100% auto; }

  /* Columns: 1 col mobile; 2 at md; 3/4 at lg */
  .x-cols { display: grid; gap: clamp(2rem, 4vw, 3rem); grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 768px)  { .x-cols-2, .x-cols-3, .x-cols-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (min-width: 1024px) {
    .x-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .x-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  .x-cols-center { align-items: center; }
  .x-cols-start  { align-items: start; }
  /* align="stretch" = no class: grid default, cards equalise height */
}
```

**Background texture rules** (learned the hard way):

- A texture must tile down the **full section height**: set `bg-repeat` (not `no-repeat`), a fixed `bg-[length:1500px_auto]` or `33.333% auto`, and a `bg-top`/`bg-center` anchor. A single stretched image leaves a gap at the bottom.
- Per-section art goes through `<Section art="...">` (classes appended to the section) so one MDX line sets it:

```mdx
<Section bg="soft" art="bg-[url(/img/bg/pattern-light.webp)] bg-repeat bg-[length:1500px_auto] bg-top">
```

- Photo background with a color wash (readable text over a photo):

```mdx
<Section bg="sky" art="bg-[url(/img/bg/clouds.webp)] bg-cover bg-center lg:bg-fixed before:absolute before:inset-0 before:-z-10 before:bg-surface-5/80 before:content-['']">
```

- Texture at 50% strength (for example a map behind a list): same pattern with `before:bg-white/50`.
- Use textures on full-width sections only, on ~20-30% of sections, and pick a "contrast" variant of the image next to a white section. Never put a texture on a section whose surface already equals the texture color.
- Surfaces: alternate `light/soft/mute`; use `tint`/`sky` on only 10-20% of sections; `dark` and `brand` are accent bands. A box never matches the color of the section behind it (a `Card tone="mute"` goes on `bg="light"`, not on `bg="mute"`). Never a rounded box inside a rounded box.

### 4.6 Type helpers, cards, lists, stars, icons

```css
@layer components {
  .x-eyebrow { display:block; font-size:.72rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--color-highlight); line-height:1.3; }
  .x-kicker  { font-size: clamp(1.05rem, .9rem + .5vw, 1.3rem); font-weight:700; color:var(--color-brand); line-height:1.25; }
  .x-hl      { color: var(--color-brand); }                 /* highlighted words inside a heading */
  .x-lead    { font-size: clamp(1.0625rem, .95rem + .4vw, 1.3rem); }
  .x-small   { font-size: var(--text-x-small); }
  .x-caption { font-size:.8rem; color: var(--color-subtle); }
  .x-h2-xl   { font-size: var(--text-x-h1); line-height:.95; }   /* an H2 styled at H1 size */
  .x-flow > * + *  { margin-top: 1em; }                     /* vertical rhythm for free-form blocks */
  .x-flow > :is(h2,h3,h4) + * { margin-top: .6em; }
  .x-flow > * + :is(h3,h4)    { margin-top: 1.5em; }

  /* cards */
  .x-card       { border-radius: var(--radius-box); background: var(--color-surface-3); padding: clamp(1.5rem, 2.5vw, 2rem); }
  .x-card-white { background:#fff; }
  .x-card-soft  { background: var(--color-surface-2); }
  .x-card-tint  { background: var(--color-surface-4); }
  .x-card-line  { background:#fff; border:2px solid var(--color-surface-3); }

  .x-media { border-radius: var(--radius-box); overflow: hidden; }
  .x-media img { width:100%; height:100%; object-fit:cover; display:block; }

  /* check lists: <ul class="x-checks"><li><Icon name="check" />Text</li></ul> */
  .x-checks { list-style:none; padding:0; display:grid; gap:.55rem; }
  .x-checks li { display:flex; gap:.6rem; align-items:flex-start; }
  .x-checks li > svg { flex:none; margin-top:.28em; width:.95em; height:.95em; color: var(--color-brand); }

  /* stars + inline icons */
  .x-stars { display:inline-flex; gap:.15em; color: var(--color-highlight); }
  .x-stars svg { width:1em; height:1em; }
  .fa-ico    { display:inline-block; width:1em; height:1em; vertical-align:-.125em; flex:none; overflow:visible; }
  .fa-ico-fw { width:1.25em; }
}
```

### 4.7 IconCard + FAQ CSS (the two most reused patterns)

```css
@layer components {
  /* ---- IconCard ---- */
  .x-icard { display:flex; flex-direction:column; align-items:flex-start; min-width:0; }   /* stretches as grid item; never height:100% */
  .x-icard-center { align-items:center; text-align:center; }
  .x-icard-eyebrow { font-size:.72rem; font-weight:700; letter-spacing:.12em; text-transform:uppercase; line-height:1.3; color: var(--color-brand-md); }
  .x-icard-eyebrow + .x-icard-title { margin-top:.5rem; }
  .x-icard-topico { font-size:3.5rem; color: var(--color-brand); }
  .x-icard-topico + .x-icard-title { margin-top:1.25rem; }
  .x-icard .x-icard-title { font-size: var(--text-x-h4); line-height:1.2; font-weight:700; color:inherit; text-wrap:balance; }
  /* inline icon: [icon 1.25em][text 1fr]; wrapped lines sit under the TEXT, never under the icon */
  .x-icard .x-icard-title.has-ico { display:grid; grid-template-columns:1.25em minmax(0,1fr); column-gap:.5em; align-items:start; }
  .x-icard-ico { display:flex; align-items:center; justify-content:center; height:1lh; color: var(--color-brand); }  /* 1lh = icon centers on first text line */
  .x-icard-body { margin-top:.75rem; }
  .x-icard-body:empty { display:none; }
  .x-icard-body > * + * { margin-top:1em; }
  /* bottom link: margin-top:auto pushes it to the card bottom so links align across a row */
  .x-icard .x-icard-link { margin-top:auto; padding-top:1rem; display:inline-flex; align-items:center; gap:.4em; min-height:2.75rem; box-sizing:content-box; font-size:1rem; font-weight:700; line-height:1.2; color: var(--color-brand-dk); }
  .x-icard a.x-icard-link:hover { color: var(--color-ink); }
  /* numbered steps: badge column + text column */
  .x-icard-steps { display:grid; grid-template-columns:3.25rem minmax(0,1fr); column-gap:1.25rem; align-content:start; }
  .x-icard-steps > * { grid-column:2; }
  .x-icard-steps > .x-icard-num { grid-column:1; grid-row:1 / span 3; display:grid; place-items:center; width:3.25rem; height:3.25rem; border-radius:999px; background: var(--color-surface-3); font-size: var(--text-x-body); line-height:1; font-weight:700; }
  .x-icard-steps > .x-icard-title { grid-row:1; margin-top: calc((3.25rem - 1lh) / 2); }
  .x-icard-steps > .x-icard-body  { grid-row:2; }

  /* ---- FAQ (native <details>, open by default, zero JS) ---- */
  .x-faq-title { font-size: clamp(4.5rem, 1.75rem + 8.4vw, 10rem); line-height:.9; letter-spacing:-.04em; }  /* oversized "FAQs" headline */
  .x-faq-sub   { display:flex; align-items:center; gap:.6rem; margin-top:1.25rem; font-size: clamp(1.35rem, 1.15rem + .6vw, 1.75rem); line-height:1.15; color: var(--color-brand); }
  .x-faq-list  { margin-top:2.5rem; column-gap:4rem; }
  @media (min-width:768px) { .x-faq-list { columns:2; } }
  .x-faq-item  { break-inside:avoid; border-top:1px solid var(--color-surface-3); }
  /* Question = BODY paragraph type, bold only */
  .x-faq-item > summary { list-style:none; cursor:pointer; display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; min-height:2.75rem; padding:1.1rem 0; font-family:inherit; font-size:var(--text-x-body); line-height:inherit; letter-spacing:inherit; color:inherit; font-weight:700; }
  .x-faq-item > summary::-webkit-details-marker { display:none; }
  .x-faq-ico { flex:none; margin-top:calc((1lh - 1em) / 2); color: var(--color-brand-md); transition: transform .2s; }  /* chevron centers on line 1 */
  .x-faq-item[open] > summary .x-faq-ico { transform: rotate(180deg); }
  .x-faq-item > summary:hover { color: var(--color-brand-dk); }
  .x-faq-a { padding-bottom:1.5rem; }
  .x-faq-a > * + * { margin-top:1em; }
}
/* Heading used as the question (blog posts keep their H3s): inherit summary type. In "utilities" so it beats .x-prose h3. */
@layer utilities {
  .x-faq-item > summary > :is(h2,h3,h4) { font: inherit; letter-spacing: inherit; color: inherit; text-transform: none; text-wrap: inherit; margin: 0; }
  .x-faq-a > :first-child { margin-top: 0; }
  .x-faq-a > :last-child  { margin-bottom: 0; }
}
```

### 4.8 Buttons: extending DaisyUI without fighting it

DaisyUI 5 emits `.btn` inside a *sub-layer of `utilities`*. Overrides in `@layer base` or `components` lose. So put project overrides in `@layer utilities`, and put the **base** override inside `:where()` (zero specificity) so Tailwind utilities written on the element (`w-full`, `text-[1.5rem]`) still win.

```css
@layer utilities {
  :where(.btn) {
    --btn-shadow: none;
    font-weight: 500;
    font-size: clamp(1rem, .9rem + .35vw, 1.2rem);
    letter-spacing: -.01em;
    height: auto; min-height: 3rem;        /* 48px tap target */
    padding: .7rem 1.5rem;
    border-radius: var(--radius-field);
    gap: .55rem; line-height: 1.2;
    flex-wrap: nowrap; white-space: nowrap;
  }
  :where(.btn-sm) { min-height: 2.75rem; padding: .5rem 1.1rem; font-size: 1.05rem; }

  /* Variants only set DaisyUI's --btn-* custom properties (color, bg, fg, border), nothing else. */
  .btn-x           { --btn-color: var(--color-brand);      --btn-bg: var(--color-brand);      --btn-fg:#fff; --btn-border: var(--color-brand); }
  .btn-x:hover     { --btn-bg: var(--color-brand-md); --btn-border: var(--color-brand-md); --btn-fg:#fff; }
  .btn-x-accent    { --btn-color: var(--color-highlight);  --btn-bg: var(--color-highlight);  --btn-fg:#fff; --btn-border: var(--color-highlight); }
  .btn-x-accent:hover { --btn-bg: var(--color-highlight-dk); --btn-border: var(--color-highlight-dk); --btn-fg:#fff; }
  .btn-x-line      { --btn-color:#fff; --btn-bg:#fff; --btn-fg: var(--color-ink); --btn-border: var(--color-ink); font-weight:400; }
  .btn-x-line:hover{ --btn-bg: var(--color-ink); --btn-fg:#fff; --btn-border: var(--color-ink); }
  .btn-x-dark      { --btn-color: var(--color-brand-dk); --btn-bg: var(--color-brand-dk); --btn-fg:#fff; --btn-border: var(--color-brand-dk); }
  .btn-x-dark:hover{ --btn-bg: var(--color-ink); --btn-border: var(--color-ink); --btn-fg:#fff; }
  .btn-x-ghost     { --btn-color: transparent; --btn-bg: transparent; --btn-fg: currentColor; --btn-border: currentColor; }
  .btn-x-ghost:hover { --btn-bg: rgb(255 255 255 / .12); }

  /* Button group: side by side on desktop, wraps on mobile */
  .x-btns { display:flex; flex-wrap:wrap; gap:.75rem; align-items:center; }
}
```

If your brand color has poor contrast with white text, keep the font large (≥1.2rem/500) and verify accessibility; use `brand-dk` for text-on-light.

### 4.9 Blog prose (typography plugin) overridden by tokens

Only `.md` posts use `prose`. Wrap the post body as `<div class="x-prose prose">` and override in `utilities` so it beats the plugin defaults:

```css
@layer utilities {
  .prose.x-prose { --tw-prose-body: var(--color-ink); --tw-prose-headings: var(--color-ink); --tw-prose-links: var(--color-highlight); --tw-prose-bold: var(--color-ink); --tw-prose-bullets: var(--color-brand-md); --tw-prose-th-borders: var(--color-surface-3); --tw-prose-td-borders: var(--color-surface-3); max-width:none; font-size: var(--text-x-body); line-height:1.5; }
  .x-prose :where(p, ul, ol) { margin-block:.9em; }
  .x-prose :where(h2) { font-size: var(--text-x-h2); line-height:1.02; margin-top:1.6em; margin-bottom:.55em; scroll-margin-top:10rem; }
  .x-prose :where(h3) { font-size: clamp(1.25rem, 1.15rem + .35vw, 1.5rem); line-height:1.15; margin-top:2em; margin-bottom:.6em; scroll-margin-top:10rem; }
  .x-prose :where(a) { text-decoration:none; font-weight:400; }
  .x-prose :where(a):hover { text-decoration:underline; color: var(--color-highlight-dk); }
  .x-prose :where(img) { border-radius:1rem; width:100%; margin-block:1.5em; }
  .x-prose :where(table) { width:100%; table-layout:fixed; font-size:.8em; border-collapse:collapse; margin-block:1.75em; }
  .x-prose :where(th, td) { border:1px solid var(--color-surface-3); padding:.65rem .75rem; vertical-align:top; overflow-wrap:anywhere; }
  .x-prose :where(thead th) { background: var(--color-surface-2); font-weight:700; text-align:left; }
}
```

Use `not-prose` on any hand-built block (for example a FAQ `<details>`) inside a post body so the typography plugin does not restyle it. Use `scroll-margin-top` on headings so anchored TOC links clear the sticky header.

### 4.10 Header/nav CSS patterns (zero JS)

```css
@layer components {
  .site-header { position: sticky; top: 0; z-index: 50; background:#fff; }
  .nav-link { display:inline-flex; align-items:center; gap:.35rem; padding:.5rem 0; font-size:1.05rem; font-weight:500; color:var(--color-ink); white-space:nowrap; }
  .nav-item { position: relative; }
  /* simple dropdown: opens on hover AND keyboard focus; top offset chosen so the panel starts ~halfway between link and header bottom */
  .nav-item > .nav-drop { position:absolute; top:calc(100% - 2rem); left:-1.25rem; min-width:16rem; padding:.75rem; border-radius:1rem; background:var(--color-surface-3); box-shadow:0 10px 24px -12px rgb(0 0 0 / .25); visibility:hidden; opacity:0; transform:translateY(6px); transition:opacity .15s, transform .15s, visibility .15s; z-index:60; }
  .nav-item:hover > .nav-drop, .nav-item:focus-within > .nav-drop { visibility:visible; opacity:1; transform:none; }
  /* mega menu: the item is position:static so the panel spans the full header width */
  .nav-item-mega { position: static; }
  .nav-mega { position:absolute; left:0; right:0; top:100%; background:var(--color-surface-3); visibility:hidden; opacity:0; transition:opacity .15s, visibility .15s; z-index:60; max-height:calc(100vh - 8rem); overflow-y:auto; }
  .nav-item-mega:hover > .nav-mega, .nav-item-mega:focus-within > .nav-mega { visibility:visible; opacity:1; }
  /* mobile menu = native <details class="mnav"> ; sub-menus = nested <details class="msub"> */
  .mnav > summary { list-style:none; cursor:pointer; }
  .mnav > summary::-webkit-details-marker { display:none; }
  .mnav-panel { position:absolute; left:0; right:0; top:100%; background:#fff; border-top:1px solid var(--color-surface-3); max-height:calc(100dvh - 7.5rem); overflow-y:auto; }
}
```

The header component is plain Astro: a desktop `<nav>` (`hidden lg:flex`) rendering `.nav-item` entries from a data object in `src/lib/site.ts`, and a mobile `<details class="mnav">` (`lg:hidden`). Nav data lives in `site.ts` (arrays of `{label, href, icon}`), not inside the component.

### 4.11 Reduced motion + form-frame safety (end of file)

```css
.form-frame, .form-frame iframe { width:100%; min-height:12rem; }
.form-frame iframe { width:100% !important; }   /* third-party embed iframes set inline widths */

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition:none !important; animation:none !important; scroll-behavior:auto !important; }
}
```

### 4.12 Dark / light

None site-wide. One DaisyUI theme (`acme`, `color-scheme: light`, `--default`). "Dark" exists only as `<Section bg="dark">`. If you ever need a real dark mode: add a second `@plugin "daisyui/theme"` block with `name: "acme-dark"; prefersdark: true; color-scheme: dark`, list it in `themes: acme --default, acme-dark --prefersdark`, and re-point the section surfaces to semantic variables (the current section classes use fixed colors, so that is a refactor).

### 4.13 Re-skinning checklist

1. Replace palette in **both** the DaisyUI theme block and `@theme` (4.1, 4.2). 2. Swap the font package + `--font-sans`. 3. Set `--radius-box/field/selector`. 4. Decide heading case (`capitalize` vs sentence). 5. Rename `x-` prefix only if you want; do a project-wide find/replace of `x-` in `global.css`, components and MDX at once. 6. Rebuild and visually check each section variant.

---

## 5. Blocking out pages in MDX (the block system)

**Idea:** a page is a vertical stack of `<Section>` bands. Inside a band, authors use Markdown plus a small vocabulary of auto-injected components. Components are registered once in `src/components/mdx/index.ts` and handed to every MDX entry by the catch-all route (section 6.3), so **MDX files have no `import` lines** for these blocks.

### 5.1 The registry

```ts
// src/components/mdx/index.ts
import Section from './Section.astro';
import Columns from './Columns.astro';
import Col from './Col.astro';
import Card from './Card.astro';
import IconCard from './IconCard.astro';
import Button from './Button.astro';
import Faq from './Faq.astro';
import FaqItem from './FaqItem.astro';
import FormEmbed from './FormEmbed.astro';
import Stars from './Stars.astro';
import VideoFacade from './VideoFacade.astro';
import Icon from '../Icon.astro';

export const mdxComponents = { Section, Columns, Col, Card, IconCard, Button, Faq, FaqItem, FormEmbed, Stars, VideoFacade, Icon };
```

One-off components (for example a review slider) are imported at the top of that single MDX file instead of being registered (`import AdReviews from '../../components/ad/AdReviews.astro';`). Add a block to the registry only when a pattern appears on 3+ pages; one file, 2-3 props, a one-line comment.

### 5.2 Block API cheat sheet

| Block | Props | Purpose |
|---|---|---|
| `<Section>` | `bg` `"light"` (default) `"soft"` `"mute"` `"tint"` `"sky"` `"dark"` `"slate"` `"brand"`; `width` `"narrow"` `"default"` `"wide"` `"full"`; `pad` `"default"` `"tight"` `"none"`; `art` (extra classes, usually a background image); `id`; `class`; `inner` (classes on the inner wrapper) | Full-width band. Owns vertical padding, gutters, surface color |
| `<Columns>` | `cols` `2` `3` `4`; `align` `"start"` (default) `"center"` `"stretch"`; `class` | Responsive grid (stacks < 768px). Owns the gap |
| `<Col>` | `span` `1` `2`; `class` | Grid cell. Needed only for mixed content; cards can be direct children of `Columns` |
| `<Card>` | `tone` `"mute"` (default) `"soft"` `"white"` `"tint"` `"line"`; `class` | Rounded content box. Tone must differ from the section behind it |
| `<IconCard>` | `title` (req.); `as` `h2..h5` (req.); `icon`; `iconPos` `"inline"` `"top"`; `num` + `numAs`; `eyebrow`; `link` + `href`; `box` `"none"` `"white"` `"mute"` `"soft"`; `center`; slots `title` / `eyebrow`; body = default slot | The one card for icon/step/feature items |
| `<Button>` | `href` (req.); `variant` `"primary"` `"line"` `"accent"` `"dark"` `"ghost"`; `icon`; `size` `"sm"` `"md"` `"lg"`; `class` `target` `title` | Link rendered as a DaisyUI button |
| `<Faq>` | `bg` `"light"` `"soft"`; `intro` (HTML string); `moreHref` | Whole FAQ section; children are `FaqItem` |
| `<FaqItem>` | `q` (req.); `open` (default `true`); `level` `h2..h6` | One native `<details>` item; answer = children |
| `<Stars>` | `class`; `label` | Five-star row (the ONLY way to render ratings) |
| `<Icon>` | `name` (req.); `class`; `fw`; `label` | Inline FA icon: `"phone"`, `"far:clock"`, `"fab:google"` |
| `<FormEmbed>` | `formId` (req.); `class` | Third-party form embed (HubSpot-style; optional) |

Conventions:
- **Heading level (`as`) = document outline; visual size = token.** An `IconCard as="h2"` and `as="h4"` look identical.
- **Inside `Section`, Markdown is fine**, but leave blank lines around JSX blocks and put Markdown paragraphs as plain lines. Use real HTML tags (`<p>`, `<div class="...">`) when you need a class on a text node.
- **No margins/padding by authors** except tiny local `mt-*` between siblings inside one band.
- Use `!mt-8` only to beat `x-flow` sibling margin rules.
- **Escape MDX:** a literal `{`, `}` or `<` in prose must be written as `&#123;` / `&lt;` or inside a code span.

### 5.3 Component source (genericized, copy as-is)

**`Icon.astro`** (`src/components/Icon.astro`) and **`icons.ts`** (`src/lib/icons.ts`):

```astro
---
// Inline Font Awesome 6 icon, resolved at build time. name: "truck-fast" | "far:snowflake" | "fab:google".
import { getIcon } from '../lib/icons';

interface Props { name: string; class?: string; fw?: boolean; label?: string; }
const { name, class: cls = '', fw = false, label } = Astro.props;
const icon = getIcon(name);
---
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox={${`0 0 ${icon.width} ${icon.height}`}}
  class:list={['fa-ico', fw && 'fa-ico-fw', cls]}
  data-icon={icon.name}
  data-prefix={icon.prefix}
  aria-hidden={label ? undefined : 'true'}
  role={label ? 'img' : undefined}
  aria-label={label}
  focusable="false"
  set:html={icon.body}
/>
```

```ts
// src/lib/icons.ts: build-time Font Awesome 6 Free lookup (Iconify JSON). Only the inline <svg> ships to the client.
import solid from '@iconify-json/fa6-solid/icons.json';
import regular from '@iconify-json/fa6-regular/icons.json';
import brands from '@iconify-json/fa6-brands/icons.json';

type IconSet = {
  prefix: string; width?: number; height?: number;
  icons: Record<string, { body: string; width?: number; height?: number }>;
  aliases?: Record<string, { parent: string }>;
};

const SETS: Record<string, { set: IconSet; prefix: string }> = {
  fas: { set: solid as IconSet, prefix: 'fas' },
  far: { set: regular as IconSet, prefix: 'far' },
  fab: { set: brands as IconSet, prefix: 'fab' },
};

export interface IconData { name: string; prefix: string; body: string; width: number; height: number; }

/** spec is "name" (solid) or "far:name" / "fab:name" / "fas:name". Unknown names FAIL THE BUILD (typos can't ship). */
export function getIcon(spec: string): IconData {
  const [p, n] = spec.includes(':') ? spec.split(':') : ['fas', spec];
  const entry = SETS[p];
  if (!entry) throw new Error(`Unknown icon prefix "${p}" in "${spec}"`);
  const { set } = entry;
  let name = n;
  let icon = set.icons[name];
  if (!icon && set.aliases?.[name]) { name = set.aliases[name].parent; icon = set.icons[name]; }
  if (!icon) throw new Error(`Font Awesome icon not found: ${spec}`);
  return {
    name: n, prefix: entry.prefix, body: icon.body,
    width: icon.width ?? set.width ?? 512,
    height: icon.height ?? set.height ?? 512,
  };
}
```

Note `getIcon` is also callable from any `.astro` file to draw custom SVG (for example map pins built from the same path data).

**`Section.astro`**

```astro
---
// Full-width band. Owns vertical rhythm + gutters. bg = surface variant, art = extra classes (e.g. a background image).
interface Props {
  bg?: 'light' | 'soft' | 'mute' | 'tint' | 'sky' | 'dark' | 'slate' | 'brand';
  width?: 'narrow' | 'default' | 'wide' | 'full';
  pad?: 'default' | 'tight' | 'none';
  art?: string; id?: string; class?: string; inner?: string;
}
const { bg = 'light', width = 'default', pad = 'default', art, id, class: cls, inner } = Astro.props;
---
<section
  id={id}
  class:list={[
    'x-section',
    `bg-section-${bg}`,
    pad === 'tight' && 'x-section-tight',
    pad === 'none' && 'x-section-flush',
    art,
    cls,
  ]}
>
  {width === 'full' ? <slot /> : (
    <div class:list={['x-wrap', width === 'narrow' && 'x-wrap-narrow', width === 'wide' && 'x-wrap-wide', inner]}>
      <slot />
    </div>
  )}
</section>
```

**`Columns.astro`** and **`Col.astro`**

```astro
---
// Responsive grid; stacks below md. Gap is owned here.
interface Props { cols?: 2 | 3 | 4; align?: 'start' | 'center' | 'stretch'; class?: string; }
const { cols = 2, align = 'start', class: cls } = Astro.props;
---
<div class:list={['x-cols', `x-cols-${cols}`, align === 'center' && 'x-cols-center', align === 'start' && 'x-cols-start', cls]}>
  <slot />
</div>
```

```astro
---
// Grid cell. span=2 widens on md+.
interface Props { span?: 1 | 2; class?: string; }
const { span = 1, class: cls } = Astro.props;
---
<div class:list={['min-w-0', span === 2 && 'md:col-span-2', cls]}>
  <slot />
</div>
```

**`Card.astro`**

```astro
---
// Rounded content box; tone must differ from the section behind it.
interface Props { tone?: 'mute' | 'soft' | 'white' | 'tint' | 'line'; class?: string; }
const { tone = 'mute', class: cls } = Astro.props;
---
<div class:list={['x-card', tone === 'soft' && 'x-card-soft', tone === 'white' && 'x-card-white', tone === 'tint' && 'x-card-tint', tone === 'line' && 'x-card-line', cls]}>
  <slot />
</div>
```

**`Button.astro`**

```astro
---
// Brand button link. icon = Font Awesome spec ("phone", "far:clock").
import Icon from '../Icon.astro';
interface Props {
  href: string;
  variant?: 'primary' | 'line' | 'accent' | 'dark' | 'ghost';
  icon?: string; size?: 'md' | 'sm' | 'lg';
  class?: string; target?: string; title?: string;
}
const { href, variant = 'primary', icon, size = 'md', class: cls, target, title } = Astro.props;
const v = { primary: 'btn-x', line: 'btn-x-line', accent: 'btn-x-accent', dark: 'btn-x-dark', ghost: 'btn-x-ghost' }[variant];
---
<a href={href} target={target} title={title} class:list={['btn', v, size === 'sm' && 'btn-sm', size === 'lg' && 'btn-lg', cls]}>
  {icon && <Icon name={icon} />}<slot />
</a>
```

**`IconCard.astro`** (the workhorse: features, services, steps)

```astro
---
// [eyebrow] + icon/number heading + body + bottom arrow link. Heading level comes from the page via `as`.
// Usage: <IconCard as="h4" icon="truck-fast" title="Fast delivery" link="Learn more" href="/services/">body markdown</IconCard>
// Link inside the title: <Fragment slot="title"><a href="...">Text</a></Fragment> (keep `title` as plain text).
// Steps: num="01" numAs="h3"; icon on top: iconPos="top"; boxed: box="white|mute|soft"; `link` without `href` renders a same-style span.
import Icon from '../Icon.astro';

interface Props {
  title: string;
  as: 'h2' | 'h3' | 'h4' | 'h5';
  icon?: string;
  num?: string;
  numAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'span';
  iconPos?: 'inline' | 'top';
  link?: string; href?: string; eyebrow?: string;
  box?: 'none' | 'white' | 'mute' | 'soft';
  center?: boolean;
}
const { title, as: Tag, icon, num, numAs = 'span', iconPos = 'inline', link, href, eyebrow, box = 'none', center = false } = Astro.props;
const NumTag = numAs;
const inlineIcon = icon && iconPos === 'inline';
const hasTitleSlot = Astro.slots.has('title');
const hasEyebrowSlot = Astro.slots.has('eyebrow');
---
<div class:list={[
  'x-icard',
  num && 'x-icard-steps',
  center && 'x-icard-center',
  box !== 'none' && 'x-card',
  box === 'white' && 'x-card-white',
  box === 'soft' && 'x-card-soft',
]}>
  {num && <NumTag class="x-icard-num">{num}</NumTag>}
  {(eyebrow || hasEyebrowSlot) && <p class="x-icard-eyebrow">{hasEyebrowSlot ? <slot name="eyebrow" /> : eyebrow}</p>}
  {icon && iconPos === 'top' && <Icon name={icon} fw class="x-icard-topico" />}
  <Tag class:list={['x-icard-title', inlineIcon && 'has-ico']}>
    {inlineIcon && <span class="x-icard-ico"><Icon name={icon} /></span>}
    <span>{hasTitleSlot ? <slot name="title" /> : title}</span>
  </Tag>
  <div class="x-icard-body"><slot /></div>
  {link && (href
    ? <a href={href} class="x-icard-link">{link}<Icon name="circle-arrow-right" /></a>
    : <span class="x-icard-link">{link}</span>)}
</div>
```

**`Faq.astro`** and **`FaqItem.astro`**

```astro
---
// FAQ section: oversized "FAQs" headline + intro, FaqItem children in two columns, all open by default.
// moreHref: below 768px show only a "See all FAQs" button instead of the list.
import Icon from '../Icon.astro';
interface Props { bg?: 'light' | 'soft'; intro?: string; moreHref?: string; }
const { bg = 'soft', intro = 'Answers to the questions we hear most.', moreHref } = Astro.props;
---
<section class:list={['x-section', `bg-section-${bg}`]}>
  <div class="x-wrap">
    <h2 class="x-faq-title">FAQs</h2>
    <h2 class="x-faq-sub"><Icon name="far:circle-question" /> Frequently asked questions.</h2>
    <p class="mt-3" set:html={intro} />
    {moreHref && <div class="mt-6 md:hidden"><a href={moreHref} class="btn btn-x">See all FAQs</a></div>}
    <div class:list={['x-faq-list', moreHref && 'max-md:hidden']}>
      <slot />
    </div>
  </div>
</section>
```

```astro
---
// One FAQ (native <details>, open by default, zero JS). Question = body type, bold; answer = normal paragraph copy.
// level: render the question as that heading inside <summary> (good for SEO/outline); default is a plain span.
import Icon from '../Icon.astro';
interface Props { q: string; open?: boolean; level?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'; }
const { q, open = true, level } = Astro.props;
const Q = level ?? 'span';
---
<details class="x-faq-item" open={open}>
  <summary><Q>{q}</Q><Icon name="chevron-down" class="x-faq-ico" /></summary>
  <div class="x-faq-a"><slot /></div>
</details>
```

**`Stars.astro`**

```astro
---
import Icon from '../Icon.astro';
interface Props { class?: string; label?: string }
const { class: cls, label = '5 out of 5 stars' } = Astro.props;
---
<span class:list={['x-stars', cls]} role="img" aria-label={label}>
  {[1, 2, 3, 4, 5].map(() => <Icon name="star" />)}
</span>
```

**`FormEmbed.astro`** (generic version of the source repo's HubSpot embed, which hard-coded one portal; HubSpot is optional, swap the body for any provider):

```astro
---
// Third-party form embed. HubSpot-style shown; replace script/div for Tally, Typeform, etc.
// Portal/region come from src/lib/site.ts so they are not scattered across MDX.
import { FORM } from '../../lib/site';   // export const FORM = { portal: 'PORTAL_ID', region: 'na1' };
interface Props { formId: string; class?: string; }
const { formId, class: cls } = Astro.props;
---
<div class={cls}>
  <script is:inline src={`https://js-${FORM.region}.hsforms.net/forms/embed/${FORM.portal}.js`} defer><\/script>
  <div class="hs-form-frame form-frame" data-region={FORM.region} data-form-id={formId} data-portal-id={FORM.portal}></div>
</div>
```

### 5.4 A full example page (`src/content/pages/example-service.mdx`)

```mdx
---
title: "Example Service"
url: "/example-service/"
date: "2026-01-01T00:00:00Z"
modified: "2026-01-01T00:00:00Z"
seo:
  head: |-
    <title>Example Service | ACME</title>
    <meta name="description" content="Short description." />
    <link rel="canonical" href="https://www.example.com/example-service/" />
---

<Section bg="tint" art="bg-[url(/img/bg/pattern-tint.webp)] bg-repeat bg-[length:1500px_auto] bg-top">
  <div class="grid items-center gap-10 lg:grid-cols-2">
    <div>
      <p class="x-eyebrow">ACME Services</p>
      <h1 class="mt-1">Reliable service, <span class="x-hl">delivered</span></h1>
      <p class="mt-4 x-lead">One short sentence of value. Left-aligned by default.</p>
      <ul class="x-checks mt-6 font-bold">
        <li><Icon name="check" />No contract</li>
        <li><Icon name="check" />Available 24/7</li>
        <li><Icon name="check" />Itemized invoices</li>
      </ul>
      <div class="x-btns mt-8">
        <Button href="/contact/" icon="paper-plane">Get a quote</Button>
        <Button href="tel:5555550100" variant="line" icon="phone">Call 555-555-0100</Button>
      </div>
    </div>
    <img src="/img/hero.webp" alt="Descriptive alt text" width="800" height="600" loading="eager" class="w-full rounded-[var(--radius-box)]" />
  </div>
</Section>

<Section bg="mute" pad="tight">
  <p class="x-eyebrow">Trusted by</p>
  <div class="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
    <img src="/img/logos/client-a.webp" alt="" width="130" height="40" loading="lazy" class="h-auto w-[130px] opacity-70 grayscale" />
    <img src="/img/logos/client-b.webp" alt="" width="130" height="40" loading="lazy" class="h-auto w-[130px] opacity-70 grayscale" />
  </div>
</Section>

<Section>
  <h2>Why teams choose ACME</h2>
  <Columns cols={3} align="stretch" class="mt-12">
    <IconCard as="h3" icon="clock-rotate-left" title="Save time" box="mute" link="How it works" href="/how-it-works/">
      <p>Plain Markdown goes in the card body.</p>
    </IconCard>
    <IconCard as="h3" icon="shield-halved" title="Stay compliant" box="mute" link="Compliance" href="/compliance/">
      <p>Cards stretch to equal height; bottom links line up across the row.</p>
    </IconCard>
    <IconCard as="h3" icon="chart-line" title="See the numbers" box="mute" link="Reporting" href="/reporting/">
      <p>One component for every icon-heading-text pattern.</p>
    </IconCard>
  </Columns>
</Section>

<Section bg="soft">
  <Columns cols={3} align="stretch">
    <IconCard as="h3" num="01" numAs="span" title="Tell us what you need"><p>Numbered step card.</p></IconCard>
    <IconCard as="h3" num="02" numAs="span" title="Approve the plan"><p>The badge column + text column is built into the component.</p></IconCard>
    <IconCard as="h3" num="03" numAs="span" title="We deliver"><p>No custom CSS in the page.</p></IconCard>
  </Columns>
</Section>

<Section bg="brand" id="form" width="narrow" class="scroll-mt-4">
  <h2 class="text-[length:var(--text-x-h1)] leading-[0.95]">Request a quote</h2>
  <div class="mt-8 rounded-[var(--radius-box)] bg-surface-2 p-5 sm:p-8 text-ink">
    <FormEmbed formId="00000000-0000-0000-0000-000000000000" />
  </div>
</Section>

<Section bg="light">
  <div class="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16 items-start">
    <img src="/img/team.webp" alt="Our team" width="800" height="1000" loading="lazy" class="w-full max-w-[28rem] rounded-[var(--radius-box)] grayscale" />
    <div>
      <h2>Reviews</h2>
      <Stars class="mt-3 text-[1.6rem]" />
      <p class="mt-4">“Short customer quote.” <strong>Customer name</strong></p>
    </div>
  </div>
</Section>

<Faq bg="soft">
  <FaqItem level="h3" q="How fast can you start?">
    <p>Answers are normal paragraphs, with <a href="/contact/">links</a> as needed.</p>
  </FaqItem>
  <FaqItem level="h3" q="Is there a contract?">
    <p>No.</p>
  </FaqItem>
</Faq>
```

Pattern notes from the source pages:
- A hero is a `Section` with a 2-column `grid` (`lg:grid-cols-2`); text left, image/form card right. Raw Tailwind grid classes inside MDX are normal for one-off layouts; `Columns` is for repeated card rows.
- Common ratio layout: `lg:grid-cols-[2fr_3fr]` (image : text) with `gap-10 lg:gap-16`.
- Full-bleed photo hero: absolutely-positioned `<div aria-hidden="true" class="absolute inset-0 -z-20 bg-[url(...)] bg-cover bg-center grayscale">` plus a wash `<div class="absolute inset-0 -z-10 bg-surface-4/90">` inside a `Section class="overflow-hidden"` (`x-section` has `isolation:isolate` so negative z-index stays inside it).
- Image logos strip: `flex flex-wrap items-center gap-x-10 gap-y-6` with `grayscale opacity-70`.
- Always set `width`/`height`, `alt`, and `loading="lazy"` (`eager` + `fetchpriority="high"` for the LCP hero image).

### 5.5 Hero rows of buttons, "CTA band" and small recipes

```mdx
<!-- Buttons side by side (wrap on mobile) -->
<div class="x-btns mt-8"><Button href="/order/" icon="truck-fast">Order online</Button><Button href="tel:5555550100" variant="line" icon="phone">Call us</Button></div>

<!-- Full-width button inside a column -->
<Button href="#form" class="mt-6 w-full">Order now</Button>

<!-- Highlighted words in a heading -->
<h2>Our nationwide <span class="x-hl">services</span></h2>

<!-- Boxed callout -->
<div class="mt-12 rounded-[var(--radius-box)] bg-white px-6 py-5 text-[1.2rem] leading-snug"><p><strong>Call <a href="tel:5555550100">555-555-0100</a></strong></p></div>

<!-- Icon heading with box variants -->
<IconCard as="h4" icon="far:snowflake" title="Cold storage" box="mute"><p>Body.</p></IconCard>
```

### 5.6 Plain Markdown posts (`src/content/posts/<slug>.md`)

Blog posts are **.md** (not MDX), so there are no component imports; raw HTML is allowed for the few special blocks. The post layout (`PostLayout.astro`) wraps the body in `<div class="x-prose prose">`.

```md
---
title: "Post title shown as the H1"
url: "/my-post-slug/"
date: "2026-01-01T00:00:00Z"
modified: "2026-01-02T00:00:00Z"
featuredImage: "/img/posts/hero.webp"
featuredImageAlt: "Describe the image"
author: "Author Name"
categories: ["Guides"]
tags: []
excerpt: "One-sentence summary for cards."
postAnswer: "Direct 1-2 sentence answer shown under the H1 (also good for AI/featured-snippet extraction)."
seo:
  head: |-
    <title>Post title | ACME</title>
    <meta name="description" content="..." />
    <link rel="canonical" href="https://www.example.com/my-post-slug/" />
---

<div class="post-summary">Optional one-paragraph summary box.</div>

Intro paragraph in plain Markdown. [Internal link](/some-page/).

![Alt text for the figure](/img/posts/figure.webp)

<div id="key-points">
  <h2 id="key-takeaways">Key Takeaways</h2>
  <ul>
    <li>Point one.</li>
    <li>Point two.</li>
  </ul>
</div>

## First section (H2 = TOC level 1)
Body copy.

### Sub-section (H3 = TOC level 2)
- **Bold lead:** bullet text.

| Column A | Column B |
|---|---|
| a | b |

## FAQ
<details class="x-faq-item not-prose" open><summary><h3 id="question-slug">The question?</h3><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class="fa-ico x-faq-ico" aria-hidden="true" focusable="false"><path fill="currentColor" d="..."/></svg></summary><div class="x-faq-a"><p>The answer.</p></div></details>
```

Post conventions: `## ` and `### ` only (H1 is the layout's); the TOC is built from rendered `h2/h3` ids; `not-prose` on hand-built blocks; the FAQ chevron SVG is the same inline FA `chevron-down` path that `<Icon>` emits (a converter script can inject it, since posts cannot use components).

---

## 6. Content Collections, chrome and routing

### 6.1 Schemas (`src/content.config.ts`)

One shared base schema, extended per collection. Each collection is a `glob` loader over a folder. The **URL comes only from the frontmatter `url` field**, never from the file name (so URLs can be preserved exactly in a migration and files can be reorganized freely).

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const baseSchema = z.object({
  title: z.string(),
  url: z.string().startsWith('/').endsWith('/'),   // "/services/example/": leading AND trailing slash enforced
  date: z.coerce.date(),
  modified: z.coerce.date(),
  featuredImage: z.string().optional(),
  featuredImageAlt: z.string().optional(),
  template: z.string().optional(),
  phone: z.string().optional(),                    // page-specific phone shown by the chrome
  seo: z.object({ head: z.string() }),             // raw <head> HTML injected verbatim (title, meta, canonical, OG, JSON-LD)
  // migration-only fields (drop in a greenfield site): wpId: z.number(), wpType: z.enum([...])
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/pages' }),
  schema: baseSchema.extend({ parentUrl: z.string().optional() }),
});

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),       // posts are plain .md
  schema: baseSchema.extend({
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    author: z.string().optional(),
    excerpt: z.string().optional(),
    postAnswer: z.string().optional(),
  }),
});

const ads = defineCollection({                     // campaign landing pages
  loader: glob({ pattern: '**/*.mdx', base: './src/content/ads' }),
  schema: baseSchema.extend({ parentUrl: z.string().optional() }),
});

const locations = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/locations' }),
  schema: baseSchema.extend({
    city: z.string(),
    service: z.string().optional(),
    state: z.string().optional(),
    parentUrl: z.string().optional(),
    cityPhone: z.string().optional(),
  }),
});

// states, caseStudies, referrals: same pattern (baseSchema.extend({...}))

export const collections = { pages, posts, ads, locations /*, states, caseStudies, referrals */ };
```

Collection folder → URL mapping used in the source project (all driven by each file's `url` frontmatter):

| Collection | Files | Format | URL |
|---|---|---|---|
| `pages` | `src/content/pages/**` (home = `index.mdx`) | .mdx | `/<path>/` |
| `posts` | `src/content/posts/<slug>.md` | .md | `/<slug>/` |
| `ads` | `src/content/ads/<slug>.mdx` | .mdx | `/landing-page/<slug>/` |
| `locations` | `src/content/locations/<city>/<service>.mdx` (+ `<city>/index.mdx`) | .mdx | `/location/<city>/<service>/` |

Rules: `.md` only for posts, everything else `.mdx`; run `npx astro check` after every schema change; when data disagrees with the schema, fix the content, not the schema; never hand-edit generated fields (`seo.head`, `url`, ids) in a migrated site, fix the sync/converter instead.

### 6.2 Per-collection header/footer ("chrome")

Different page types get different headers/footers (default site chrome, a minimal conversion-focused landing-page chrome, a location chrome). The mapping lives in ONE file, never per page:

```ts
// src/lib/chrome.ts
export type Chrome = 'site' | 'ad' | 'location';

export const CHROME_BY_COLLECTION: Record<string, Chrome> = {
  pages: 'site',
  posts: 'site',
  ads: 'ad',
  locations: 'location',
};

export const chromeFor = (collection: string): Chrome => CHROME_BY_COLLECTION[collection] ?? 'site';
```

`BaseLayout.astro` renders it (the SEO head is injected verbatim; nothing else emits `<title>`/description/canonical/robots):

```astro
---
import '@fontsource-variable/work-sans';
import '../styles/global.css';
import SiteHeader from '../components/site/SiteHeader.astro';
import SiteFooter from '../components/site/SiteFooter.astro';
import AdHeader from '../components/ad/AdHeader.astro';
import AdFooter from '../components/ad/AdFooter.astro';
import LocationHeader from '../components/location/LocationHeader.astro';
import LocationFooter from '../components/location/LocationFooter.astro';
import type { Chrome } from '../lib/chrome';

interface Props { seoHead: string; chrome?: Chrome; phone?: string; bodyClass?: string; }
const { seoHead, chrome = 'site', phone, bodyClass } = Astro.props;
---
<!doctype html>
<html dir="ltr" lang="en-US">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <Fragment set:html={seoHead} />
    <link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png" />
    <meta name="theme-color" content="#ffffff" />
    <slot name="head" />
  </head>
  <body class={bodyClass}>
    <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
    {chrome === 'site' && <SiteHeader />}
    {chrome === 'ad' && <AdHeader phone={phone} />}
    {chrome === 'location' && <LocationHeader />}
    <main id="main"><slot /></main>
    {chrome === 'site' && <SiteFooter />}
    {chrome === 'ad' && <AdFooter />}
    {chrome === 'location' && <LocationFooter phone={phone} />}
    <slot name="end" />
  </body>
</html>
```

Rule: **every new collection must be added to `CHROME_BY_COLLECTION`** (unknown collections silently fall back to `site`). Never emit header/footer markup in MDX.

### 6.3 Catch-all route (`src/pages/[...slug].astro`)

```astro
---
// One catch-all route for every collection. URL comes only from frontmatter `url`.
import { getCollection, render, type CollectionEntry } from 'astro:content';
import BaseLayout from '../layouts/BaseLayout.astro';
import PostLayout from '../layouts/PostLayout.astro';
import { mdxComponents } from '../components/mdx';
import { chromeFor } from '../lib/chrome';

type AnyEntry = CollectionEntry<'pages'> | CollectionEntry<'posts'> | CollectionEntry<'ads'> | CollectionEntry<'locations'>;

export async function getStaticPaths() {
  const all: AnyEntry[] = (
    await Promise.all([getCollection('pages'), getCollection('posts'), getCollection('ads'), getCollection('locations')])
  ).flat();
  const seen = new Set<string>();
  return all.map((entry) => {
    const url = entry.data.url;
    if (seen.has(url)) throw new Error(`Duplicate content URL: ${url}`);   // build fails on URL collisions
    seen.add(url);
    const trimmed = url.replace(/^\/|\/$/g, '');
    return { params: { slug: trimmed === '' ? undefined : trimmed }, props: { entry } };   // '' = home page
  });
}

const { entry } = Astro.props as { entry: AnyEntry };
const { Content, headings } = await render(entry);
const chrome = chromeFor(entry.collection);
---
{entry.collection === 'posts' ? (
  <PostLayout entry={entry as CollectionEntry<'posts'>} headings={headings}>
    <Content components={mdxComponents} />
  </PostLayout>
) : (
  <BaseLayout seoHead={entry.data.seo.head} chrome={chrome} phone={entry.data.phone}>
    <Content components={mdxComponents} />
  </BaseLayout>
)}
```

`components={mdxComponents}` is what makes `<Section>`, `<Button>` ... available in every MDX file without imports. The only content-side route is this one file; there is no `src/pages/about.astro` etc.

### 6.4 Post layout notes

`PostLayout.astro` composes `BaseLayout` with: a hero (`post-hero`: image + card with H1 and `postAnswer`), meta (author, dates), an auto-TOC built from the *rendered* HTML (regex over `<h2|h3 id=...>` so headings written as raw HTML are included), the `<div class="x-prose prose">` body slot, an author box, a sidebar (related/latest posts, categories, CTA) and a sticky CTA bar (`bodyClass="has-blog-cta"` adds bottom padding). Blog post headlines are always left-aligned.

---

## 7. Sveltia CMS

### 7.1 Was Sveltia in the source repo?

**No.** The source repo has no `public/admin` folder, no CMS `config.yml`, and no CMS dependency. The only mention is a line in its `AGENTS.md` stating Sveltia CMS would be "only a removable emergency fallback (own folder, easy to delete)". Content is edited as files in Git (by humans or AI agents). **Everything in this section is RECOMMENDED setup from the Sveltia CMS docs (sveltiacms.app), not code extracted from the repo.** Verify against the current docs before shipping.

### 7.2 Files (RECOMMENDED)

Sveltia CMS is a static single-page app loaded from a CDN script; it needs only two files in `public/admin/` (not an Astro page; Astro docs/Sveltia docs both warn against `src/pages/admin.astro`, because dev-server reloads can interrupt saves).

`public/admin/index.html`

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="robots" content="noindex" />
    <title>Content Manager</title>
  </head>
  <body>
    <!-- No stylesheet link, no type="module", no version pin: per Sveltia's own getting-started notes -->
    <script src="https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js"><\/script>
  </body>
</html>
```

In `astro dev` open `/admin/index.html` (the dev server does not serve a folder index from `public/`). On the built site `/admin/` works. Add `/admin/*` `X-Robots-Tag: noindex` to `public/_headers` if you want belt and braces.

`public/admin/config.yml` (matched to the collections in section 6; `omit_empty_optional_fields` is **required** with Zod `.optional()` fields, otherwise empty strings/arrays fail the build schema check):

```yaml
# yaml-language-server: $schema=https://unpkg.com/@sveltia/cms/schema/sveltia-cms.json

backend:
  name: github
  repo: ACME-ORG/site-repo          # owner/repo
  branch: main
  # base_url: https://cms-auth.example.workers.dev   # OAuth client URL when you host your own (see 7.4)

media_folder: public/img/uploads    # files are written here
public_folder: /img/uploads         # URLs written into content

output:
  omit_empty_optional_fields: true

collections:
  # ---------- Blog posts: plain Markdown ----------
  - name: posts
    label: Blog Posts
    label_singular: Blog Post
    folder: src/content/posts
    extension: md
    format: frontmatter
    create: true
    slug: '{{slug}}'
    summary: '{{title}}'
    sortable_fields: [title, date, modified]
    fields:
      - { name: title, label: Title, widget: string }
      - { name: url, label: URL (starts and ends with /), widget: string, pattern: ['^/.*/$', 'Must start and end with /'] }
      - { name: date, label: Published, widget: datetime }
      - { name: modified, label: Updated, widget: datetime }
      - { name: featuredImage, label: Featured image, widget: image, required: false }
      - { name: featuredImageAlt, label: Featured image alt text, widget: string, required: false }
      - { name: author, label: Author, widget: string, required: false }
      - { name: categories, label: Categories, widget: list, required: false }
      - { name: tags, label: Tags, widget: list, required: false }
      - { name: excerpt, label: Excerpt, widget: text, required: false }
      - { name: postAnswer, label: Direct answer under the H1, widget: text, required: false }
      - name: seo
        label: SEO
        widget: object
        fields:
          - { name: head, label: Head HTML (title, description, canonical, OG, JSON-LD), widget: text }
      - { name: body, label: Body, widget: markdown }

  # ---------- Pages: MDX with block components ----------
  - name: pages
    label: Pages
    folder: src/content/pages
    extension: mdx
    format: frontmatter           # YAML front matter + raw body; the body is saved as text
    nested: { depth: 3, summary: '{{title}}' }   # folders mirror URL hierarchy; index.mdx = folder page
    create: true
    summary: '{{title}}'
    fields:
      - { name: title, label: Title, widget: string }
      - { name: url, label: URL, widget: string }
      - { name: date, label: Date, widget: datetime }
      - { name: modified, label: Modified, widget: datetime }
      - { name: parentUrl, label: Parent URL, widget: string, required: false }
      - name: seo
        label: SEO
        widget: object
        fields:
          - { name: head, label: Head HTML, widget: text }
      # MDX body: use a plain code/text editor field so the JSX blocks are never reformatted by a WYSIWYG
      - { name: body, label: Body (MDX blocks), widget: code, default_language: markdown, output_code_only: true }
```

Design notes for MDX in a CMS (RECOMMENDED guidance):

- **Do not use the WYSIWYG `markdown` widget for MDX bodies.** The rich-text editor serializes standard Markdown only and will not understand `<Section>`, `<IconCard>`, JSX props, or Tailwind classes in raw HTML; it can mangle them. Use a `code` widget (above) or the `markdown`/`richtext` widget's raw mode for pages that contain blocks.
- **Use the `markdown` widget freely for plain `.md` posts** (the Sveltia `frontmatter` format stores a field named `body` as the file body and every other field in YAML front matter).
- Sveltia treats `md`, `markdown`, `mdx` extensions as front-matter files (default format `frontmatter`), so `extension: mdx` is valid.
- For marketing-team editing of block pages, prefer a **structured** collection (fields like `heroTitle`, `faqs: list`) that the page template renders, rather than free-form MDX. The source repo's pages are free-form MDX because they were converted from WordPress; for a new site you can model repeatable sections as schema fields instead and keep MDX for rare custom pages.
- If you want authors to insert blocks in the rich editor, Sveltia supports `editor_components` (custom components registered via its JS API); that requires a JS bundle and is out of scope for the zero-config setup above. Check the "RichText field" docs.

### 7.3 Local editing (RECOMMENDED)

Sveltia's local workflow needs no proxy server: run `npm run dev`, open `/admin/index.html` in a **Chromium-based browser** (File System Access API), click "Work with Local Repository", and pick the project folder. (Decap's `local_backend` / `decap-server` are ignored.) Sveltia also has a "Test" backend for demoing the UI without touching files.

### 7.4 Auth in production (RECOMMENDED)

The GitHub backend needs an OAuth client. Options: (a) host Sveltia's OAuth client (for example the `sveltia-cms-auth` Cloudflare Worker) and set `backend.base_url` to its URL, (b) use a Personal Access Token sign-in (Sveltia offers token login for the GitHub backend; fine for one or two editors). Register a GitHub OAuth App whose callback URL points at that Worker. Editors need write access to the repo. Because the CMS commits straight to `main`, **every CMS save triggers a Cloudflare Pages build**; the build gate (section 8) is what protects production, so consider `publish_mode: editorial_workflow` if non-technical editors will save frequently.

---

## 8. Quality gate, deploy, redirects, parity

### 8.1 The gate (before EVERY push)

```bash
npx astro check && npm run build
```

Both must pass. `astro check` validates TypeScript, Astro components and the Zod content schemas; `build` catches duplicate URLs, unknown icon names, MDX syntax errors. Then:

```bash
git pull --rebase origin main && git push origin main
```

Workflow: small commits straight to `main` (no PR ceremony for a solo/agent-driven site); never force-push `main`; one owner per file path when several agents work in parallel.

### 8.2 Cloudflare Pages

- Create a Pages project from the GitHub repo. **Build command** `npm run build`, **output directory** `dist`, **Node 22** (`NODE_VERSION=22` env var if needed). Every push to `main` builds and deploys to `<project>.pages.dev` (production branch) and other branches get preview URLs.
- No `wrangler` deploys by hand and no `wrangler login` on dev machines: the Git integration builds. (A Workers-static-assets variant works with `wrangler.jsonc` → `assets.directory: ./dist`; the repo stays portable because `dist/`, `_redirects`, `_headers` are the same.)
- Custom domain: add the domain in the Pages dashboard **first**, then create the DNS record (a subdomain on external DNS needs a CNAME to `<project>.pages.dev`; adding the CNAME before the dashboard step returns 522).
- Keep everything static. When something needs a server, use a **Pages Function** in `functions/` rather than switching to SSR.
- Never commit secrets. `.env`, `.dev.vars` are gitignored.

### 8.3 `public/_headers` (security + keep previews out of search)

```text
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

# Keep non-production hosts out of the index (remove the first block at production cutover if the dev host becomes prod)
https://dev.example.com/*
  X-Robots-Tag: noindex, nofollow

https://:project.pages.dev/*
  X-Robots-Tag: noindex, nofollow

https://:branch.:project.pages.dev/*
  X-Robots-Tag: noindex, nofollow
```

Keep page canonicals pointing at the production domain even on staging.

### 8.4 Redirects and 410 Gone

- `public/_redirects`: one rule per line, `/old/ /new/ 301` (write both slash and no-slash forms). Cloudflare limit: 2,000 static + 100 dynamic rules. Generate the file from a spreadsheet/export with a script (`scripts/gen-redirects.mjs`) so it is reproducible; never put redirects in MDX.
- **Cloudflare Pages `_redirects` does not support 410.** Use a Pages Function middleware that returns 410 for a fixed set of retired paths and passes everything else through:

```ts
// functions/_middleware.ts (generated list; keep the code minimal)
interface PagesMiddlewareContext { request: Request; next: () => Promise<Response>; }

export const GONE_PATHS: ReadonlySet<string> = new Set([
  "/retired-page",
  "/old-section/test",
]);

export async function onRequest(context: PagesMiddlewareContext): Promise<Response> {
  const { pathname } = new URL(context.request.url);
  const normalized = pathname.toLowerCase().replace(/\/+$/, '');   // case- and slash-insensitive
  if (GONE_PATHS.has(normalized)) {
    return new Response('410 Gone', {
      status: 410,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    });
  }
  return context.next();
}
```

Test it with `node:test` (`scripts/middleware.test.mjs` imports `onRequest` and `GONE_PATHS`, calls `onRequest({ request: new Request(url), next })` with stubbed `next` and asserts status 410, header `X-Robots-Tag: noindex`, trailing-slash and upper-case variants, and that `next` is not called). Note: the middleware runs only when the Pages project has `functions/` deployed; static `dist` files are still served for non-listed paths.

### 8.5 Parity check (for migrations and big redesigns)

`scripts/parity.mjs` (Playwright, GET-only against the old site, one request at a time) compares OLD vs NEW per path and writes `parity-out/<slug>/` (gitignored):

- Screenshots at 1440 and 390 (also 1024/768) for old and new: `old-390.png`, `new-390.png`, `old-1440.png`, `new-1440.png`.
- `seo.diff.json`: compares `<title>`, meta description, robots, canonical, `og:*`, `twitter:*`, `article:*`, all JSON-LD blocks (parsed, deep-equal), hreflang, favicon links, `<html lang>`, H1 text. **SEO diff must be zero** (hard fail).
- `links.json`: every `<a href>`/`<img src>` on the new page with HTTP status; fail on internal 404s, links pointing at the staging host or localhost, missing media files.
- Prints one PASS/FAIL line per path. Usage: `BASE_DEV=https://<project>.pages.dev node scripts/parity.mjs /path/ /other/` (`BASE_LIVE` defaults to the old production origin).
- Human review of the PNGs with the rule **"improve, don't copy bad spacing"**: same content/order/links/CTAs, nothing missing, no horizontal scroll at 390px, tap targets ≥ 44px, readable contrast. One line per page in `parity-out/NOTES.md`: "matches", "improved: ...", or "worse: ..." (never push "worse").
- Run it on the four key page types first (page, post, landing page, location), then ~5% of every bulk batch plus every page the SEO diff flags.

---

## 9. Rules for AI coding agents (drop into `AGENTS.md`)

Keep `AGENTS.md` under ~60 lines and move detail into skills (`.agents/skills/<name>/SKILL.md`: `theme`, `content-model`, `migration`, `parity-check`, `cloudflare-deploy`, `islands`). Agents load the matching skill before working.

```md
# ACME site

Static Astro site on Cloudflare Pages. Repo main auto-deploys to https://<project>.pages.dev.

## Stack (decided, do not re-litigate)
Astro static output; Content Collections + Zod (.md posts, .mdx everything else); auto-injected MDX primitives
(src/components/mdx/index.ts: Section, Columns, Col, Card, IconCard, Button, Faq, FaqItem, FormEmbed, Stars, VideoFacade, Icon;
add more only when needed); Tailwind v4 (@tailwindcss/vite, typography) + DaisyUI v5; ONE src/styles/global.css theme;
no islands (interactivity = small vanilla inline scripts); forms = third-party embeds (FormEmbed).

## Hard rules
1. SEO exact on migrations: same URLs, titles, descriptions, canonicals, OG, schema, redirects. seo.head is written by scripts only.
2. The old production site is never changed; access to it is GET-only.
3. Do not copy bad spacing from an old design. Improve it.
4. Secrets never enter the repo, logs or output. Do not print .env or auth variables.
5. No wrangler login, no global wrangler, no manual deploys: Cloudflare builds from GitHub.

## Template rules
- Left-align headlines and body by default; center only where the design deliberately centers.
- Header/footer by collection: src/lib/chrome.ts (CHROME_BY_COLLECTION); add every new collection there.
- FAQ = <Faq> + <FaqItem q>; questions = body paragraph type, bold only; answers = default paragraphs. Stars = <Stars />.
- Card sections = <IconCard> inside <Columns align="stretch"> (heading as = outline level; bottom link via link/href).
- Textures tile the full section height; map pins = inline FA icons via getIcon; CTA buttons side by side on desktop; nav dropdowns open high.

## Workflow
Push straight to main. Gate EVERY push: npx astro check && npm run build.
Then: git pull --rebase origin main && git push origin main. Small commits; one owner per path.
```

### 9.1 Do / Don't

**Do**
- Read the matching skill/section first (theme → section 4, blocks → section 5, collections → section 6).
- Build pages only from the registered blocks plus Markdown; add a one-off block as plain HTML/Tailwind inside the MDX when it appears once or twice.
- Use tokens (`text-brand-dk`, `bg-surface-3`, `var(--radius-box)`) and the type variables; add a token before adding a hex.
- Use `<Icon name="...">` / `getIcon()` for every icon (and map pin); unknown icon names fail the build on purpose.
- Give every image `alt`, `width`, `height`, and `loading`.
- Use real heading levels for the outline and the `as`/`level` props for visual independence.
- Keep tap targets ≥ 44px and test at 390px and 1440px.
- Run the gate before every push; verify the staging URL after deploy.
- Prefer native HTML (`details`, CSS scroll-snap) → vanilla inline script → (last resort) a Preact island: files in `src/islands/`, exposed through a thin `.astro` wrapper in `mdx/`, `client:visible` by default, server-rendered fallback text for SEO.

**Don't**
- Don't create a second stylesheet, a `tailwind.config.js`, or a second theme.
- Don't put margins/padding on content in MDX beyond small local `mt-*`; the blocks own spacing.
- Don't center text by default, and don't use centered "★" text instead of `<Stars />`.
- Don't hand-build cards, accordions or FAQs with ad-hoc divs (use `IconCard`, `Faq/FaqItem`; there is no Accordion).
- Don't write inline styles or arbitrary hex values in components.
- Don't put header/footer markup in MDX or choose chrome per file.
- Don't edit `seo.head`, `url` or ids by hand in a migrated site.
- Don't print secrets, touch DNS/production, force-push, or deploy by hand.
- Don't use `client:load` unless an interaction must work instantly.

### 9.2 WordPress → Astro converter (approach in brief)

Used when migrating an existing WordPress/Gutenberg site (read-only against the old site):

1. **Pull** (`scripts/sync-wp.mjs`, Node 22, no deps, resumable, idempotent): REST `GET /wp/v2/<rest_base>?context=edit&per_page=100&page=N&status=publish` for pages, posts and custom post types; `context=edit` returns `content.raw` with `<!-- wp:... -->` block comments. Cache raw JSON in a gitignored cache folder. Credentials via environment variable only (an application-password `user:password` string), never printed or committed. Skip drafts. Use each item's own `link` as `url`.
2. **SEO preservation:** most SEO plugins expose a ready-made head (for example `aioseo_head`); store it verbatim in `seo.head` and inject it unchanged. Allowed edits: none (optionally strip generator comments/meta, and flag it).
3. **Convert** (`scripts/wp-to-mdx.mjs`): parse blocks with `@wordpress/block-serialization-default-parser` and map:
   - `group`/`cover` (full width) → `<Section bg=...>` (nearest variant; never copy pixel padding)
   - `columns` → `<Columns cols=N>` (+ `<Col>` only for mixed content); equal widths unless clearly 2:1
   - heading / paragraph / list / quote / image / table / separator → plain Markdown
   - `buttons` → `<Button>`; `spacer` → dropped (spacing comes from `Section`)
   - `details` / accordion / FAQ blocks → `<Faq>` + `<FaqItem q>` (`level="h3"` when the old page used headings)
   - form embed HTML → `<FormEmbed formId=...>`
   - star rows → `<Stars />`; icon + heading + text columns → `<IconCard>` (kicker link moves to the card bottom as `link/href`)
   - unknown block → `{/* TODO block:<name> */}` plus its inner HTML, logged to an "unmapped" file; never drop content silently. Goal: unmapped count trends to 0 per type before a bulk run.
   - Strip WP centering classes/inline styles, and layout-only `<br>` (keep `<br>` only where the break is content).
   - Escape `{ } <` for MDX; run `npx astro check` on every batch.
4. **Media:** download only referenced files into `public/<same path as old site>` so absolute URLs, OG images and hotlinks keep working after cutover (GET, concurrency ≤ 4, skip existing).
5. **Redirects:** export the old site's redirect rules → `scripts/gen-redirects.mjs` → `public/_redirects` (+ 410 middleware).
6. **Order of work:** the four key page types first (page, post, landing page, location), get them passing parity with the template rules, **get owner approval on those four**, then bulk-convert per type, each batch its own commit after the gate.
7. **URL check:** add a build/CI check that the set of output URLs equals the set of old URLs.

---

## 10. Quick reference

| I want to... | Do this |
|---|---|
| Change brand colors | Edit palette in the DaisyUI theme block **and** `@theme` (4.1, 4.2) |
| Add a section background | `<Section bg="soft" art="bg-[url(/img/bg/x.webp)] bg-repeat bg-[length:1500px_auto] bg-top">` |
| Two equal columns of cards | `<Columns cols={2} align="stretch"><IconCard .../>...</Columns>` |
| Buttons in a row | `<div class="x-btns mt-8"><Button .../><Button variant="line" .../></div>` |
| New page type | Add a collection (6.1) + folder; map chrome (6.2); add to `getStaticPaths` (6.3) |
| New block component | One file in `components/mdx/`, register in `index.ts`, 2-3 props, one-line comment |
| New icon | `<Icon name="icon-name" />` (FA6 name, `far:` regular, `fab:` brands); typo = build error |
| Retire a URL | 301 in `_redirects`, or add path to `GONE_PATHS` for 410 |
| Ship | `npx astro check && npm run build` → `git pull --rebase origin main && git push origin main` |
