# slash.markets website

The marketing website for slash.markets, served at https://slash.markets: an Astro static site on Netlify. Every page is server-rendered HTML. The product itself runs at https://app.slash.markets and is not in this repo.

**Read [CLAUDE.md](CLAUDE.md) before changing anything.** It holds the rules for people and AI agents (`AGENTS.md` links to it), and `.claude/rules/` has the detail for each topic. What to build next is in [docs/site-build-plan.md](docs/site-build-plan.md).

## Run it

You need Node 24 (`.nvmrc`). Then:

| Command | What it does |
|---|---|
| `npm install` | Install the pinned dependencies |
| `npm run dev` | Local dev server at http://localhost:4321 |
| `npm run build` | Build to `dist/`, then run every gate. Fails on any error |
| `SHOW_DRAFTS=true npm run build` | Build the way deploy previews do: drafts shown, every page `noindex` |
| `npm run preview` | Serve the built `dist/` |
| `npm run check` | Type check (`astro check`) |
| `npm run test` | Unit tests, including the gate tests |
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier, as CI runs it (`npm run format` fixes) |
| `npm run test:e2e` | Browser checks on the build in `dist/`, at 1440, 390 and 320 px: overflow, console errors, axe and the CSP. Build first |
| `npm run test:lighthouse` | Lighthouse CI's mobile budgets on a production build in `dist/`. Run `npm run build` first |
| `npm run icons` | Draw `favicon.ico`, `apple-touch-icon.png` and `logo-512.png` from the logo mark; commit what it writes |


## Where things live

```
src/pages/            routes: the homepage, the four hubs and their articles, /disclaimer, /privacy, /terms,
                      /404, sitemap.xml, robots.txt, llms.txt and rss.xml
src/data/pages.ts     the route registry: every page's URL, title, description, H1, intro, status and sign-off
src/data/facts.json   product facts (data delay, markets, integrations): never type these into a page
src/config/site.ts    the domain, brand strings and site-wide IDs
src/content.config.ts the collection schemas: SEO limits and the sign-off rule
src/content/          articles (guides/, best/, rules/, compare/), legal text, authors.json, faq.yaml
src/layouts/          Base (head and footer), Article and Hub templates
src/components/       Seo.astro (every head tag, structured data and analytics), Fact.astro, Breadcrumbs.astro
src/lib/              graph.ts (JSON-LD), facts.ts, content.ts
src/styles/tokens.css the colour tokens, from the homepage
public/               files served as-is: the homepage's assets and scripts, /brand/ and /brand-guidelines/
scripts/gates/        build gates that run after every build, with their tests
compliance/allow.json approved exceptions to the compliance word lists (Sahil approves each one)
.claude/commands/     /new-guide, /new-best, /new-rules, /new-compare and /seo-check
design/legacy-v1/     the previous homepage's files, kept for reference and not deployed
ops/                  the waitlist's Google Apps Script backend
docs/                 the site build plan and the starter code
```

The homepage is generated from the design mockup (the markets-hero repo). `node scripts/port-home-v3.mjs ../markets-hero` writes `src/home/` and `public/home-v3/`; `src/pages/index.astro` adds the head. Change the mockup and re-run the script; never edit the output by hand.

## Gates and CI

`npm run build` runs `scripts/gates/run.mjs` on `dist/` after `astro build`, so a rule that breaks fails the build locally, in CI and on Netlify alike. The gates check URLs and links, head tags, structured data, the sitemap, em dashes in `src/`, banned compliance phrases and warning words, product facts, the freshness of rules pages, and that no draft reaches production. See `.claude/rules/quality-gates.md`.

To publish an article, add one Markdown file to its collection with `draft: true`, check it on the deploy preview, then add Sahil's `signoff` and set `draft: false`. `.claude/rules/content-model.md` has the fields and the flow.

GitHub Actions (`.github/workflows/ci.yml`) runs the type check, the tests and both builds on every pull request.

## Deploys

Netlify builds `main` with `npm run build` and publishes `dist/`. Every pull request gets a deploy preview that shows drafts and sends `noindex`. Work on a branch and open a pull request; never push to `main`.

## Waitlist to Google Sheet

The waitlist form (`#waitform` on the homepage) posts to a Google Apps Script web app bound to a Google Sheet.

- **Front end:** `public/waitlist.js`, a framework-free ES module. It also sends the Google Analytics `sign_up` event when a sign-up succeeds.
- **Backend:** `ops/waitlist-apps-script.gs`. Paste it into the Sheet's Apps Script editor and deploy it as a web app with access for "Anyone".
- **Endpoint:** the deployed `/exec` URL is in the form's `data-endpoint` (in `src/pages/index.astro`) and in `src/config/site.ts`.
- **Storage:** a honeypot field (`company`) stops bots, and duplicates are removed on the server. Columns: timestamp, email, source, page, referrer, user_agent.

## Licences

Third-party licences are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). No open-source licence covers the slash.markets brand, copy or artwork.
