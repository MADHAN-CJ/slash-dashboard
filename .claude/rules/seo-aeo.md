---
paths:
  - "src/pages/**"
  - "src/layouts/**"
  - "src/components/seo/**"
  - "src/lib/graph.ts"
  - "src/data/pages.ts"
---

# SEO and AI-search (AEO) rules

Two audiences read every page: people, and AI engines (ChatGPT, Gemini, Perplexity, Claude, Google AI Overviews). Many AI crawlers do not run JavaScript, so what they need must be in the HTML the server sends. Astro builds static HTML, so this holds as long as nobody renders text with client-side code.

## Head tags: `src/components/seo/Seo.astro`

Every page renders `<Seo>` exactly once. Pages never write their own title, canonical, Open Graph or JSON-LD tags.

- **`<title>` and meta description.** Use the registry or frontmatter values exactly. Title up to 60 characters; description 70 to 160.
- **Canonical.** An absolute `https://slash.markets/...` URL with no trailing slash, built from `Astro.site`.
  - `noindex` pages get `noindex, nofollow` and no canonical.
- **Open Graph and Twitter.**
  - `og:url` equals the canonical.
  - `og:image` is absolute and the file must exist. The default is `/og/default.jpg`, a self-hosted copy of today's card, until Sunny's design arrives.
  - Articles have their own card from 4 Dec 2026. `npm run og` writes it to `public/og/<hub>/<slug>.jpg` (1200 by 630, the title on the v2 look), and `Article.astro` uses it when it exists, as `og:image` and as the Article's `image`. Core pages get theirs in Phase 4.
  - `og:site_name` is "slash.markets", `og:locale` is `en_IN`, and the card is `summary_large_image`.
- **Verification tags.** Rendered only when `PUBLIC_GSC_VERIFICATION` or `PUBLIC_BING_VERIFICATION` is set (DNS verification also works).
- **Icons.** The SVG logo mark (`SITE.logo`) is the main icon, with `/favicon.ico` (16, 32 and 48 px) for browsers and crawlers that ask for it, and `/apple-touch-icon.png` (180 px on white). `npm run icons` draws both from the logo mark; commit what it writes.
- **Other.** An RSS `alternate` link to `/rss.xml`, and analytics (below).

## Structured data: `src/lib/graph.ts`

- **One block per page.** Each page has exactly one `<script type="application/ld+json">` holding one `@graph`, built only with the functions in `graph.ts` and written out with `serialize()`. `serialize()` escapes `<` so content can never break out of the tag.
- **Organization and WebSite** appear on every page:
  - `@id` `https://slash.markets/#organization` (Organization)
  - `@id` `https://slash.markets/#website` (WebSite)
  - Other nodes point at them by `@id`. Never create a second Organization node.
- **Node types per page:**
  - Home: SoftwareApplication.
  - FAQ and use-case pages: FAQPage.
  - Inner pages: BreadcrumbList.
  - Articles: Article, with author and publisher, plus an ImageObject for each figure: its caption, and every word it shows as `description` (`Article.astro` builds them through `imageObject()` in `graph.ts`). A Person author has the `@id` `https://slash.markets/about#<id>` (the same node as the founder in the Organization), with `jobTitle` and `sameAs`. The team author is a reference to the Organization, never a second Organization node.
  - Hubs: CollectionPage.
  - Best lists and comparisons: ItemList.
  - FAQPage questions and answers must appear on the page as written. The `schema` gate checks it.
  - About: AboutPage, plus a Person node per founder.
- **Organization logo.** `/logo-512.png` (512 by 512, on white, from `npm run icons`), with its width and height. The `schema` gate fails a logo that isn't a file in `dist/`.
- **Missing facts.** `legalName` stays out of the Organization until the company entity is confirmed in `facts.json`.
- **No Review or AggregateRating markup** for other companies' products.
- **Why FAQ markup at all.** Google shows FAQ rich results for very few sites and no longer shows HowTo. We mark FAQs up for AI engines and accuracy, not for search-result features.

## Sitemap, robots.txt, llms.txt, RSS

- **`/sitemap.xml`** (`src/pages/sitemap.xml.ts`) is built from the same registry and collections that build the pages.
  - Only released articles and indexable pages appear in it: no drafts, no article whose release date is ahead, and no `noindex` page, even on deploy previews. The same goes for llms.txt and RSS.
  - `lastmod` comes from `updatedAt`, then `publishedAt`; rules pages use `checkedOn`; legal pages use `lastUpdated`.
  - Use cases and works-with pages use `updatedAt`, or else the later of `publishedAt` and the last commit to their entry file. Other registry pages use the last commit to their own `.astro` file (and `/faq` to `faq.yaml`), as the day it reached the branch in India (`src/lib/lastmod.ts`). A page that lists entries (a hub, `/use-cases`, `/works-with`) also counts the newest date it shows. Shared files (layouts, components, `facts.json`, the registry) don't count.
  - Never the build date. Without the full git history (a shallow clone), those pages get no `lastmod`.
- **`/robots.txt`** (`src/pages/robots.txt.ts`) allows everything and names the AI crawlers explicitly in their own allow groups.
  - It also points to the sitemap.
  - To hide a page, use `noindex`, never `Disallow`: a disallowed page can still be indexed, because crawlers cannot see its noindex.
- **`/brand/` and `/brand-guidelines/`** get `X-Robots-Tag: noindex` from `netlify.toml`.
- **`/llms.txt`** lists, in plain Markdown:
  - the one-line description;
  - the compliance line;
  - every live core page, use case and works-with page;
  - every published article with its `answer`.
- **`/rss.xml`** is one feed for all four article hubs.

## Page furniture that AI engines quote

- **Answer first.** The opening two lines say plainly what the page is or does. For articles this is the `answer` field, rendered under the H1.
- **The short-answer box** (articles). The first `peopleAlsoAsk` question is its heading, followed by the `answer` and the key takeaways. A guide's intro also opens with the answer in bold.
- **People also ask** (articles). The list near the end links each question to the heading or FAQ with the same words.
- **Figures as images.** Each figure is a picture for engines that read images, and keeps every word in its alt text and in a hidden text copy for engines that read text. Its caption stays live text.
- **One pull quote** per guide: a line worth quoting on its own.
- **Real prompts and outputs**, dated, using sample or past data.
- **A FAQ block** with FAQPage schema where the page has questions.
- **Freshness dates.** "Checked on" for rules pages; "Reviewed on" for best lists and comparisons.
- **Navigation.** Breadcrumbs on every inner page, and links to the matching use case and related guides.
- **Consistent description.** The one-line description is used word for word wherever slash.markets is described in one sentence.
- **Consistent name.** Titles, descriptions, structured data, `og:site_name` and llms.txt write the name as slash.markets, never the "/markets" word mark (CLAUDE.md, hard rule 1). Engines learn the name we use most, and we want them to learn the one people can type.

## Internal links

- Use descriptive anchor text that names the target. Never "click here".
- Links use clean URLs: no trailing slash and no `.html`. The URL gate fails otherwise.
- Every article links:
  - up to its hub;
  - to at least one core page;
  - to related articles where they exist.

## Analytics

- **Google Analytics 4 from day 1, production only.**
  - `PUBLIC_GA4_ID` is set only for Netlify's production context, so deploy previews and local builds send nothing.
  - The tag loads `async`.
- **Events:**
  - `ai_referral`, with the source host, when a visit comes from an AI engine (chatgpt.com, perplexity.ai, claude.ai, gemini.google.com, copilot.microsoft.com).
  - `sign_up` (`method: "waitlist"`) when the waitlist form succeeds. Mark it as a key event in GA4.
- **PostHog (US Cloud), production only, from 18 Dec 2026**, beside GA4.
  - `PUBLIC_POSTHOG_KEY` (the project API key, a public value) is set only for Netlify's production context, in `netlify.toml`. Unset, `Seo.astro` adds nothing, so deploy previews, local builds and the browser checks never load it.
  - PostHog's loader stub is inline in `Seo.astro` (hashed by the CSP like every inline script). The script and every event go to our own `/ingest` path, which `netlify.toml` proxies to PostHog, so the CSP needs no PostHog hosts and ad-blockers see first-party requests. The trailing-slash edge function leaves `/ingest/` alone.
  - What it records: pageviews and page leaves, clicks (autocapture; it never records what is typed into a field), the referrer, device and browser, and the approximate location PostHog works out from the IP address. Session recording, heatmaps, dead clicks and surveys are off. Visitors stay anonymous (`person_profiles: "identified_only"`; nothing on this site identifies anyone).
  - **Shared visitor id with the app (from 28 Dec 2026):** `persistence: "localStorage+cookie"`, `cross_subdomain_cookie: true` and `cookieWinsOnConflict: true`, the same three options as the app's `instrumentation-client.ts`. The id cookie sits on `.slash.markets`, so when a visitor signs up in the app its `identify()` links their visits here (and the UTM tags they arrived with) to the account. Keep the three options identical on both sides; the privacy pages of both describe this.
  - Events: `ai_referral` (same rule as GA4) and `waitlist_joined` (`source`, `duplicate`) when the waitlist form succeeds.
  - The project (693413) is shared with app.slash.markets and the Dhan MCP. The website has its own dashboard, "slash.markets" (#2526116), beside "app.slash.markets"; every tile filters on `$host = slash.markets`. `ops/posthog-dashboard.mjs` creates or refreshes it with a personal API key that is never committed.
- **No other trackers** without Sahil's OK. The privacy page lists everything collected.

## Search Console and Bing

- The content team verifies both and submits `/sitemap.xml`.
- The content team checks indexing as each page goes live, and requests indexing for new core pages.
- On each release day, the content team requests indexing in Search Console (URL inspection) for every article that went live that morning. Google's Indexing API is only for job postings and livestreams, so it isn't used.
