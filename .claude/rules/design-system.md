---
paths:
  - "src/**/*.astro"
  - "src/styles/**"
  - "src/components/**"
  - "src/layouts/**"
  - "public/**"
---

# Design system: how slash.markets looks and how pages are built

## Sources of truth, in order

1. **The live homepage** (ported to `src/pages/index.astro` in Phase 1). Its `:root` tokens and components are the current design.
2. **Sunny's designs** for the shared template and the new pages, as they arrive.
3. **`BRAND_GUIDELINES.md`** for typography, colour, components, imagery, motion and voice.
   - **Caveat:** its "Where to edit" table and several components (watch alerts, setup tabs, FAQ footer, floating nav, dithered videos) describe the previous homepage. Those files now sit in `design/legacy-v1/` and are not deployed.
   - Where the guide and the live homepage disagree, the homepage wins.
   - **Naming beats both.** CLAUDE.md hard rule 1 overrides the guide's "Identity and inline /markets" section and the homepage's inline badge: text always says slash.markets.
   - Sunny updates the guide in Phase 4.

Preserve the style. Do not introduce a dashboard look, a dark terminal theme, a blue or purple SaaS gradient, stock photos of trading desks, or a grid of identical feature cards. The one exception is the v2 look below.

## The v2 look: the whole site, from 4 Dec 2026

- **Decision.** The user decided on 4 Dec 2026 that the whole site moves to the v2 dark look of the app and the homepage (since 1 Dec): articles first, then hubs, legal pages and `/404` the same day. Sunny reviews it on the preview (questionnaire q10). The light tokens below stay as the opt-out.
- **How.** `Base.astro` uses `theme="v2"` by default; `theme="light"` keeps the old look for a page that needs it (none does today). `src/styles/theme-v2.css` sets `html[data-theme="v2"]` and remaps the light token names (`--ink`, `--head`, `--muted`, `--line`, `--soft`, `--warm`, `--yellow` and the three font variables) to v2's values, so the templates' CSS works in both looks.
- **Values.** Every colour and font comes from `public/home/tokens.css` and `public/home/home.css`: Timeless Sans for text, Source Serif 4 for headings, the system monospace for code. Never invent new ones there either.
- **Code blocks.** Shiki writes both colour sets: `github-light` inline and `github-dark` as `--shiki-dark` (`astro.config.mjs`), so code suits either look.
- **Review.** Sunny reviews the v2 article template, and the figures built in it, on the deploy preview.

## Tokens (from the homepage `:root`)

| Token | Value | Use |
|---|---|---|
| `--ink` | `#20251b` | body text |
| `--head` | `#161816` | headings |
| `--muted` | `#62675f` | secondary text |
| `--line` | `#e4e7dc` | borders |
| `--soft` | `#fbfbf8` | soft panels |
| `--warm` | `#f7f6f2` | warm surfaces, popups |
| `--btn` | `#171a17` | primary button |
| `--yellow` | `#f6d64d` | selected states, user prompts |
| `--yellow-ink` | `#c9a514` | lines drawn on charts |
| `--up` / `--down` | `#3f8f6b` / `#cf5a4b` | chart candles only |

New pages read these from `src/styles/tokens.css`, lifted unchanged from the homepage in Phase 2 (`Base.astro` imports it). Never invent new colours. Pastels belong to imagery and existing feature surfaces, never body text.

## Type

- **Exactly three families**, self-hosted through Astro's fonts API (`fontProviders.local()` in `astro.config.mjs`):
  - Libre Baskerville 500 (`--font-serif`) for headlines;
  - Onest 400 to 600 (`--font-sans`) for body and UI;
  - Departure Mono 400 (`--font-mono`) only inside terminal and code content.
- **Loading.** Add `<Font cssVariable="--font-serif" preload />` and the same for `--font-sans` in the layout head.
- **Google Sans** belongs to the Pixel study in `/brand/` only.
- **Sizes and spacing** follow the guide:
  - Hero: `clamp(32px, 4.2vw, 64px)`.
  - Body: `clamp(16px, 1.5vw, 19px)`, line height 1.7.
  - Buttons: 16px, weight 400.
  - Descriptions: `text-wrap: pretty`.

## Layout

- **Content width.** The homepage uses `max-width: 1280px`; the guide says 1360px. Sunny decides for the shared template (open item).
- **Gutters:** `clamp(24px, 3.5vw, 48px)` on desktop, 16 to 24px on mobile.
- **Breakpoints:** reuse the existing 680, 900 and 980px. No new breakpoint system.
- **Section gaps:** 80 to 112px on desktop, 48 to 64px on mobile.

## The core-page frame and sections (T30, 16 Dec 2026)

Core pages share one structure, in the v2 look. Sunny reviews them on the deploy preview; her shared template, when it arrives, replaces these values.

- **Frame.** `src/layouts/Page.astro`: breadcrumb, kicker, a two-part H1 (`accent` sets the part after the colon in the muted colour), sub line, an optional date line ("Checked on", "Updated", "Data shown from") and "Sign up free". It sits in Base's wide `main` (1160 px). Hubs (`Hub.astro`) and legal pages (`Legal.astro`, reading width 760 px) use it too. Base adds a "Skip to content" link.
- **Menu** (`SiteNav.astro`): Product, Resources and Company menus, each listing only built pages, plus "Connect your AI", Sign in and Sign up. A menu with nothing built is left out. On phones every menu folds into one sheet.
- **Footer** (`src/components/site/Footer.astro`): the logo and the one-line description, columns for Product, Use cases, Resources and Company (built pages only), a short "Important information" text and the legal links. The copyright line shows once `company.legalName` is set in `facts.json`. Home keeps its own footer until its rebuild.
- **Sections** (`src/components/site/`): `Section` (eyebrow, H2, lede), `AnswerPlate` (the short answer and key points; its paragraph is the page's speakable text), `CardGrid` (with an optional `StatusChip`), `LinkRows` ("Go deeper"; leaves out pages that aren't built), `Steps` (numbered text steps with `step-<n>` anchors for HowTo), `DataTable` (scrolls inside itself on phones), `FaqList`, `PromptOutput` (a real prompt and output with its dated caption), `FactsStrip`, `CtaBand` (the closing "Sign up free") and `Needs`.
- **`Needs`** is the placeholder for a fact or capture the slash.markets team still has to give. It shows on previews, dashed in peach, and the production-only gate fails any production page that still has one.

## Components to reuse

- **Primary button.** `.button`: a pill (`border-radius: 999px`), dark fill, Onest 16px/400, with the Tabler arrow-up-right icon. One main action per section.
- **The word mark is visual only.** "/markets" appears only as the logo and in images (`public/assets/icons/`). Never set it as text in prose, headings, buttons or alt text. Write slash.markets as plain text instead (CLAUDE.md, hard rule 1). The rename removed the homepage's inline badge from all copy. The CSS slash (`.sl`) now appears only in the nav logo, whose accessible name is "slash.markets". Don't use it anywhere else.
- **Glass surfaces:** 74% fill, `backdrop-filter: blur(8px) saturate(1.1)`, a subtle full border. Never a coloured side border.
- **Corners:**
  - buttons and pills fully rounded;
  - cards 12 to 24px;
  - chat and chart cards about 14px;
  - terminals square.
- **Icons:** Tabler for interface icons. Brand marks come from `public/assets/icons/`. No emoji, no hand-drawn substitutes.
- **Prompt and output blocks** (built in `src/layouts/Article.astro`):
  - `pre[data-language="prompt"]` is styled like the yellow user bubble, with the asymmetric corner;
  - `pre[data-language="output"]` sits on the warm surface;
  - both wrap, while code and setup blocks scroll sideways inside themselves;
  - the date caption sits below.
  - Set Shiki to a light theme (`markdown.shikiConfig.theme: "github-light"`) so code blocks match the light brand.

## JavaScript

- **No JavaScript by default.** Content pages, hubs and core pages ship no client scripts apart from analytics.
- **Homepage scripts.** They come from the design mockup through `scripts/port-home-v3.mjs`. Never edit `public/home-v3/` or `src/home/` by hand.
- **New interaction** (mobile menu, popups) is a small vanilla `<script>` in its component.
  - No React, Vue or Svelte.
  - No WebGL in the shared header or footer.
- **Motion.**
  - Respect `prefers-reduced-motion`: show the finished state without needing a replay.
  - Pause animation when it is offscreen or the tab is hidden.

## Astro 7 gotchas (all confirmed on 7.4.13, 25 Nov 2026)

- **Whitespace.** Keep `compressHTML: true` in the config. Astro 7's default (`"jsx"`) drops spaces between inline elements: the homepage's "Nasdaq 5m 15m" became "Nasdaq5m15m".
- **Porting legacy CSS and JS.** Use `<style is:inline>` and `<script is:inline>`. Astro's scoped styles do not reach elements that scripts create at runtime (the homepage draws its charts with JavaScript). It would also bundle the scripts differently.
- **Strict compiler.** Astro 7's Rust compiler rejects unclosed tags and invalid nesting, such as a `<div>` inside a `<p>`. Write valid HTML.
- **Markdown processor.** Sätteri is now the default, and it adds heading ids itself. Remark and rehype plugins need `@astrojs/markdown-remark`, so avoid them unless a feature really needs one.

## Images

- **New images** go through `astro:assets` (`<Image>` and `<Picture>`):
  - WebP or AVIF, with explicit width and height;
  - lazy-loaded below the fold;
  - descriptive file names and alt text.
- **Legacy images.** Homepage images stay in `public/assets/` at their current paths until the new Home lands.
- **Article figures** (`StepPath`, `Compare`, `Tiles`) are drawn in HTML and served as images, as the content team's reference guides do (decided 4 Dec 2026).
  - `npm run figures` (`scripts/images/figures.mjs`) captures each one at 2x in a 1280 px window and at 390 px for phones. The page shows WebP through `<picture>`, with the phone image below 560 px.
  - Every word stays on the page as alt text and a visually hidden copy, and the caption stays live text.
  - Keep each PNG under 200 KB.
  - Figure text is plain, and browsers break lines after hyphens, so a command flag in a figure uses non-breaking hyphens (U+2011). Code blocks keep normal ones.
- **Screenshots** of other products (`<Screenshot>`):
  - PNG in `src/assets/guides/<slug>/`, shown as WebP at up to 672 px.
  - Crop to what matters, and cover personal data with a solid box, never a blur. No account data at all.
  - Put the app, the plan, the date and the time in the caption.
- **Share cards.** `npm run og` (`scripts/images/og.mjs`) draws each article's 1200 by 630 card in the v2 look.
  - It writes "slash.markets" as text: the logo mark is drawn for light backgrounds.
  - It shows no date, because shared cards are cached.
- **Art direction:** soft pastel surfaces, organic curves, gentle light, quiet text areas. Reuse approved WebP assets rather than generating new art.

## Every visual change is checked

- **Widths:** 1440, 390 and 320 px. No horizontal scroll, no edge-stuck cards, no clipped text.
- **Interaction:** visible focus, keyboard navigation, popup dismissal with focus returning to the trigger, and reduced motion.
- **Console:** no errors and no missing assets.
