---
paths:
  - "scripts/**"
  - ".github/**"
  - "package.json"
  - "netlify.toml"
  - "astro.config.mjs"
---

# Quality gates, CI and budgets

Every rule that a machine can check is checked on every build. A rule that lives only in a document gets broken.

## How it runs

- **The build runs the gates.** `npm run build` runs `astro build`, then `node scripts/gates/run.mjs` on `dist/`. Netlify runs the same command, so a deploy fails exactly where a local build fails.
- **Real HTML parsing.** Gates parse HTML with `cheerio`, never with regular expressions.
- **Errors and warnings.** Errors fail the build. Warnings print. In CI's production build, their count per gate is compared with `quality/baseline.json` (the ratchet below).
- **Every gate has tests.** Each has a passing and a failing HTML fixture under `scripts/gates/__tests__/`, run by `npm run test`.

## Gates

| Gate | Checks | Severity |
|---|---|---|
| `urls` | Every built page is in the registry or a collection route (`/guides/`, `/best/`, `/rules/`, `/compare/`, `/use-cases/`, `/works-with/`), and vice versa. Slugs are lowercase with hyphens. Internal links have no trailing slash, no `.html` and no dead target. No link points at a redirected URL. Every URL segment has a page, so an article can't go live before its hub. Every `_redirects` target exists | error |
| `meta` | Exactly one H1. Title and description present and within limits. The built title, description and H1 match the registry, or for articles the entry's frontmatter (`seoTitle` or `title`, `description`, `title`), which must be double-quoted. Canonical is absolute and self-referencing, with no trailing slash. `noindex` pages have no canonical. `og:url` equals the canonical. The `og:image` file exists. `<html lang="en">` | error |
| `schema` | Exactly one `ld+json` block. It parses. Exactly one Organization, with `@id` `https://slash.markets/#organization`, and none nested anywhere else. Its logo, if any, is a file in `dist/`. A WebSite node. No `@id` reference without a matching node. The node types each page kind requires (see `seo-aeo.md`): breadcrumbs on articles and hubs, with a BreadcrumbList wherever breadcrumbs show; an Article with a Person or Organization author and the publisher; ItemList on best lists and comparisons; CollectionPage on hubs. From T30: breadcrumbs, a HowTo and a FAQPage on use cases; breadcrumbs on works-with pages; a CollectionPage with an ItemList on /use-cases and /works-with; a FAQPage on /faq. FAQPage questions and answers appear on the page | error |
| `sitemap` | Every indexable page is in `/sitemap.xml`. No draft (registry status, or the `data-draft` marker on an entry) or `noindex` page is. Every sitemap URL exists in `dist/` | error |
| `compliance` | The banned phrases in `compliance.md`, unless allowed in `compliance/allow.json`. A `/disclaimer` link on every page whenever `/disclaimer` is built (so previews check it before it goes live). A "coming" integration named in the same sentence as slash.markets, without "coming" or "soon" (error on registry pages, warning in articles, so articles can discuss Kite MCP and ChatGPT freely). Placeholder text in production (`TODO`, `TBD`, `Lorem`, `[copy]`). The name (CLAUDE.md, hard rule 1): the "/markets" word mark written as text anywhere (copy, `og:site_name`, structured data, llms.txt, RSS), and "slash markets" in copy | error |
| `compliance-words` | The single words "tips", "signals" and "recommendation(s)", unless allowed in `compliance/allow.json` | warning |
| `facts` | The data delay matches `facts.json` wherever a page states it ("delayed by at least N minutes" and similar): everywhere on registry pages and in llms.txt, and in article sentences that name slash.markets. `llms.txt` uses the current description | error |
| `style` | No em dashes in `src/` (excluding vendored or licensed text) | error |
| `freshness` | A rules page whose "Checked on" date (`checkedOn`) is more than 60 days old, or missing | warning |
| `budgets` | The per-page budgets below: first-party JavaScript and CSS gzipped (a page's own script files plus every module they import), raw HTML, and every image file in `dist/` | error |
| `production-only` | In a production build (no `SHOW_DRAFTS`): no page with the draft marker, no page whose registry status is `draft`, and no placeholder (`data-needs`, from `src/components/site/Needs.astro`). Draft registry pages may sit on `main`; production just doesn't build them. On deploy previews it lists each page's placeholders as warnings | error |

The sign-off and SEO-limit rules are also enforced earlier, by the schemas in `src/content.config.ts` and by the checks at the top of `src/data/pages.ts`.

**Release dates** are checked by `npm run build:calendar`, not by a gate. It runs the production build and every gate as of today and as of each scheduled `publishedAt` ahead (`content-model.md`, "Release dates"), so a scheduled morning build can't fail on its day.

**Figures** are checked during the build, not by a gate. `src/lib/figures.ts` fails a production build when a figure's text no longer matches the PNG made from it (fix: `npm run figures`), and `npm run figures` warns about any PNG over 200 KB.

## Content review before sign-off

- **Two reviews.** The content team reviews every article against its content-quality rubric before Sahil sees it.
  - A first pass grades the page as a reader would.
  - A stricter pass checks every number and claim against its source, and the page's own screenshots.
- **Where the rubric lives.** The content team keeps it and runs the reviews; it isn't in this repo. Its harness also reports specificity, AI tells and instruction density as a cross-check.
- **The bar.** A guide goes to Sahil, or is frozen as a template, only with a PASS from both reviews.
- **After a fix,** run the review again on the new version.
- **Reference.** Article #1 (`zerodha-kite-mcp`) passed both on 4 Dec 2026 (`content-model.md`, "The guide template"). Rules page #27 (`nifty-expiry-day`) passed both on 5 Dec 2026 (`content-model.md`, "The rules template"). Explainer #21 (`option-chain-analysis`) passed both in four rounds on 5 Dec 2026 (`content-model.md`, "The explainer template"). Prompt-led guide #19 (`nifty-open-interest-chart`) passed both in two rounds on 8 Dec 2026 (`content-model.md`, "The prompt-led guide template").

## Budgets (per page, first-party code only)

- **JavaScript:**
  - content pages, hubs and core pages: 15 KB gzipped at most;
  - `/tools` pages: 60 KB at most;
  - the homepage's animated demos are exempt.
- **CSS:** 30 KB gzipped at most; the homepage 55 KB (`CSS_BUDGET` in `scripts/gates/budgets.mjs`). HTML: 150 KB raw at most.
- **Images:** no new image in `dist/` over 200 KB.
- **Lighthouse (mobile)**, measured on `/`, `/guides`, one guide, one use case and `/faq` (`lighthouserc.cjs`; the use case and `/faq` join when they are built):
  - LCP under 2.5 s, CLS under 0.1, TBT under 200 ms;
  - Accessibility 95 or more; SEO 100.
  - The median of three runs counts.

## The brief's sign-off checklist: what checks each item

| # | Checklist item | Checked by |
|---|---|---|
| 1 | H1, SEO title and meta description match what the content team supplied | `meta` gate |
| 2 | The opening two lines say what the page is or does | review (articles must have an `answer`) |
| 3 | The name written "slash.markets" in all text, never the "/markets" word mark (CLAUDE.md, hard rule 1); the one-line description used where it fits | `compliance` gate (the word mark and "slash markets") plus review (the `facts` gate checks the description in llms.txt) |
| 4 | Real prompts and outputs, sample or past data, dated | schema (`prompts` need a `dataDate`) plus review |
| 5 | No banned words or claims | `compliance` and `compliance-words` gates plus review |
| 6 | Nothing claimed that is not live; "coming" items marked | `compliance` gate plus review |
| 7 | Text in the HTML the server sends | static build plus the `meta` gate (H1 in the HTML) |
| 8 | Structured data in place and valid | `schema` gate, plus the Rich Results Test on new page types |
| 9 | Canonical, social card, clean URL, in sitemap.xml | `meta`, `urls` and `sitemap` gates |
| 10 | Linked from the menu or footer, and links to /disclaimer | registry-driven nav plus the `compliance` gate |
| 11 | Works at phone width with no sideways scrolling, and loads fast | Playwright plus Lighthouse CI |
| 12 | Sahil's sign-off recorded | schema and registry checks |

## CI: `.github/workflows/ci.yml`, on every pull request and on `main`

1. `npm ci`
2. `npm run check`, then `npm run format:check` (`prettier --check .`) and `npm run lint` (`eslint .`, with `eslint-plugin-astro`). Prettier formats the code at 140 columns. `.astro` files are formatted with `prettier-plugin-astro`, except the 28 templates listed in `.prettierignore`: there the plugin wraps inline text onto new lines, which adds a visible space before punctuation after a link (format those by hand, with a visual check). `.prettierignore` also leaves out content and docs (prose), `public/`, `design/`, `ops/` and the gate fixtures
3. `npm run test`: unit tests for `src/lib/` and the gate fixtures
4. `npm run build` with `GATES_RATCHET=true`: the production build plus every gate, budgets included, and the warning ratchet. Then `npm run build:calendar`, the same as of every release date ahead, and `SHOW_DRAFTS=true npm run build` to check that drafts build too
5. `npm run test:lighthouse`: Lighthouse CI on the pages above, using the budgets, right after the production build (a drafts build is `noindex`, which fails SEO).
6. `npm run test:e2e`: Playwright against `astro preview`, at 1440, 390 and 320 px, on every page of the deploy-preview build (so drafts are checked too), in the runner's Google Chrome. It checks:
   - no horizontal overflow and no console errors;
   - no serious or critical axe violations;
   - nothing the Content Security Policy in `dist/_headers` blocks (the page is served with the enforced header), and that the build wrote it;
   - the waitlist form validates an empty and a malformed email without sending anything. Not built yet: no page has the form today. Add it with the first page that does.
7. On failure, CI keeps the Playwright results and Lighthouse reports as artifacts for 7 days. Reports are never uploaded to a public server.

On a machine without Google Chrome, run `PW_BUNDLED=1 npm run test:e2e` to use Playwright's own Chromium.

Both tools start `astro preview` with `--ignore-lock`: Astro 7 sends the preview server to the background when it detects an AI agent, and the test runner would lose track of it.

## Exceptions

Each one names the page, the rule and the reason, and goes when the page is fixed.

| Page | Rule | Where | Reason |
|---|---|---|---|
| `/` | axe `color-contrast` | `tests/e2e/pages.e2e.ts` | The ported homepage's faint labels and inactive tabs (12 elements, such as `#bidbrk`, `.opt`, `.lab2`) are below 4.5:1. Sunny's design; the new Home replaces the page |
| `/` | Lighthouse CLS and accessibility warn instead of failing | `lighthouserc.cjs` | The hero script resizes the hero after load (CLS about 0.82 on mobile, 14 Dec 2026), plus the contrast above. Speed and SEO still fail the build |
| `/` | JavaScript budget | `JS_EXEMPT` in `scripts/gates/budgets.mjs` | The homepage's animated demos, ported as designed (`scripts/port-home-v3.mjs`) |
| `/` | CSS budget of 55 KB | `CSS_BUDGET` in `scripts/gates/budgets.mjs` | The homepage's eleven animated sections, ported as designed |
| `/` | The "/markets" word mark in copy | `WORD_MARK_EXEMPT` in `scripts/gates/compliance.mjs` | The user's decision, 23 Dec 2026. The title, description and share tags are still checked |

**Branch protection on `main`** (Madhan sets it): pull requests only, the CI checks above must pass, and one approving review.

## Netlify (`netlify.toml`)

- **Build:** command `npm run build`, publish directory `dist`. Node comes from `.nvmrc` (24).
- **Per-context environment variables:**
  - `[context.deploy-preview.environment]` sets `SHOW_DRAFTS = "true"`.
  - Only `[context.production.environment]` sets `PUBLIC_GA4_ID`, `PUBLIC_POSTHOG_KEY` and the verification IDs.
- **Redirects (proxy):** `/ingest/static/*` and `/ingest/*` are 200-proxied to PostHog US Cloud (`us-assets.i.posthog.com` and `us.i.posthog.com`), in that order and with `force = true`. The static rule must stay first. The edge function below excludes `/ingest/`.
- **Headers:**
  - `/_astro/*`: `Cache-Control: public, max-age=31536000, immutable`.
  - `/assets/*`: one day (legacy files without hashes in their names).
  - `/brand/*` and `/brand-guidelines/*`: `X-Robots-Tag: noindex`.
  - Every path: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` and `X-Frame-Options: DENY`.
  - Netlify already sends HSTS.
  - **Content Security Policy, enforced:** the build writes it to `dist/_headers` (`src/lib/csp.ts`), with a hash for every inline script it wrote. It allows Google Analytics and the waitlist endpoint, and nothing else from other sites; PostHog needs no entry because it goes through `/ingest` on our own origin. Netlify reads `_headers` beside `netlify.toml`. It ran report-only from 14 Dec 2026; on 16 Dec every live page reported nothing, with GA loading, so it now blocks. A new third-party script, font, image or embed needs its origins in `csp.ts` (and the privacy page, `compliance.md`), or the browser blocks it and the browser checks fail.
- **Edge function:** `netlify/edge-functions/trailing-slash.ts` 301s trailing-slash URLs to the clean ones (`site-architecture.md`, "Redirects").
- **Delete `[build.processing] skip_processing`** when moving to Astro.
- **Deploy previews** must send `X-Robots-Tag: noindex` (Netlify's default). Check it on the first preview.
- **The morning build.** `.github/workflows/scheduled-publish.yml` posts to a Netlify build hook for `main` every day at 06:00 IST, so articles go live on their `publishedAt` date. It needs the repository secret `NETLIFY_BUILD_HOOK`, and fails with a clear message without it.

## Warning ratchet

- `quality/baseline.json` stores the warning count per gate in the production build (`scripts/gates/ratchet.mjs`).
- CI fails if any count rises: its production build sets `GATES_RATCHET=true`. Netlify's builds and the morning build don't, so a page that ages past the `freshness` limit can't stop a deploy.
- When you fix warnings, lower the baseline in the same pull request: `GATES_RATCHET=update npm run build` rewrites it from the build.
