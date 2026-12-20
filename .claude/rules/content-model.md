---
paths:
  - "src/content/**"
  - "src/content.config.ts"
  - "src/lib/**"
---

# Content model: collections, fields and how to write an entry

Content lives in `src/content/` as Markdown with YAML frontmatter. The schemas live in `src/content.config.ts`. They enforce the SEO limits, the required substance and the compliance sign-off, so a bad entry fails the build instead of going live.

## Collections

| Collection | Folder | URL | What goes in it | Required beyond the shared fields |
|---|---|---|---|---|
| `guides` | `src/content/guides/` | `/guides/<slug>` | Connect-your-AI guides and explainers | `group` (`connect-your-ai`, `options-data`, `mcx`, `methods`); optional `useCase`, `checkedOn` (shown as "Facts checked on") and `sources` (`name`, `url`, optional `note`) |
| `best` | `src/content/best/` | `/best/<slug>` | Best lists of products (never securities) | `reviewedOn`, `items` (at least 3: `name`, `url`, `summary` up to 200 characters, `ours`). An `ours: true` item needs no `url`: the template links slash.markets itself |
| `rules` | `src/content/rules/` | `/rules/<slug>` | Market rules and facts | `checkedOn`, `sources` (at least 1 official source on nseindia.com, nseindia.in, bseindia.com, mcxindia.com or sebi.gov.in; the schema checks) |
| `compare` | `src/content/compare/` | `/compare/<slug>` | Comparisons, reviews, pricing and alternatives pages | `reviewedOn`, `products` (`name`, `url`, `ours`; an `ours: true` product needs no `url`) |
| `useCases` | `src/content/use-cases/` | `/use-cases/<slug>` | The 5 day-one use cases | `seoTitle`, `order`, `job` (one line for cards), `sub`, `problem` (the trader's words), `today` and `withUs` (2 to 4 points each), `prompts` (2 to 3: a real `output` or `image` with `caption` and `dataDate`, or `needs` until captured), `limits`, `faqs` (3 to 5), `next` |
| `worksWith` | `src/content/works-with/` | `/works-with/<slug>` | Setup pages for integrations | `integration` (a published page needs its status in `facts.json` to be `live`), `seoTitle`, `answer`, `points`; `steps` or `stepsNeed`; optional `askFirst`, `troubleshooting`, `faqs` |
| `legal` | `src/content/legal/` | `/privacy`, `/terms`, `/disclaimer` | Legal text, `.md` or `.mdx` (for `<Fact>`) | `lastUpdated`. The page's title, description, H1 and status come from the registry |
| `faqs` | `src/content/faq.yaml` | `/faq` | The 12 to 15 site questions | `q` ends with "?"; `a` is 2 to 3 sentences; `order`, `group` (`what-it-is`, `data-and-markets`, `safety-and-compliance`, `price-and-access`), optional `link`, `home` and `needs` |
| `authors` | `src/content/authors.json` | bylines | Authors, keyed by id | `name`, `type` (Person or Organization), `role`; optional `sameAs`, a one-line `bio` and a `credentials` line |

**Where the 90-article list maps**
- "Connect AI guide" and "Explainer" go to `guides`.
- "Best list" goes to `best`.
- "Rules" goes to `rules`.
- "Comparison" goes to `compare`.

## Shared article fields (`guides`, `best`, `rules`, `compare`)

| Field | Rule | Used for |
|---|---|---|
| `title` | up to 70 characters | the H1 |
| `seoTitle` | up to 60 characters, optional. Required when `title` is over 60 | the `<title>` when it differs from the H1 |
| `description` | 70 to 160 characters | the meta description |
| `answer` | 80 to 320 characters | the short answer under the H1: two plain lines that answer the page's question. Also used in llms.txt and RSS |
| `keyTakeaways` | optional: 2 to 5 points of 20 to 220 characters (guides use 5) | the "Key takeaways" in the short-answer box |
| `peopleAlsoAsk` | optional: 3 to 6 questions of 10 to 120 characters, each ending in "?" | the first heads the short-answer box; all of them form the "People also ask" list near the end, each linked to the heading or FAQ with the same words |
| `keyTakeaways` | optional: 2 to 5 strings of 20 to 220 characters | the "Key takeaways" box under the byline, one plain point each |
| `publishedAt` | date | the release date: production publishes the entry from this day (India time), once it is signed off |
| `updatedAt` | date, optional | only for real content changes, not typo fixes |
| `author` | an id from `authors.json` | byline and Article schema |
| `faqs` | up to 8 `{ q, a }`; `a` is 40 to 500 characters, and in guides 60 to 80 words that stand alone | FAQ block and FAQPage schema |
| `draft` | true or false | drafts render only on deploy previews |
| `signoff` | `{ by, on }` | Sahil's compliance sign-off. Required before `draft: false` |

## Writing an entry

- **Format.** Use `.md` by default. Use `.mdx` only when you need a component.
  - In `.mdx`, a `{` or `}` in prose breaks the build (it is read as code). Escape it as `\{` and `\}`, or keep that text in `.md`. We confirmed this on Astro 7.4.13.
- **Quote frontmatter text.** Put double quotes around `title`, `seoTitle`, `description` and `answer`, each on one line. An unquoted value containing ": " (colon and space) breaks the YAML parser and fails the build (confirmed on Astro 7.4.13). The `meta` gate also fails an unquoted one, because it reads these fields to compare them with the built page.
- **No `#` heading in the body.** The template renders the H1 from `title`. Start body headings at `##`; they become the table of contents.
- **Prompts and outputs** use fenced blocks with the languages `prompt` and `output`. Add a caption line with the data date underneath:

  ````md
  ```prompt
  Show me where call open interest is building for this expiry.
  ```

  ```output
  The largest call build-up is at 26,500.
  ```

  Sample data, 12 Nov 2026.
  ````

- **Figures and callouts** (`src/components/article/`, available in `.mdx` without an import, like `<Fact>`). The content team's reference guides set the bar: 3 or more figures and 1 or 2 callouts per article, except that setup steps are never a figure (below).
  - `<StepPath>` (a sequence such as a method, a routine or a timeline: `steps` of `{ label, note? }`, optional `outcome`), `<Compare>` (two sides: `left` and `right`, each `{ title, note?, items }`) and `<Tiles>` (`tiles` of `{ title, text }`). Each takes `id` (written first: a kebab-case anchor prefixed by the guide, such as `kite-order-answers`), `n` (number figures in reading order), `title` and `caption`.
  - Every caption names its source and the date it was read.
  - **Setup steps are text, never a figure** (decided 10 Dec 2026). Write them as a numbered list: readers copy URLs and settings from them, and engines quote them. Keep figures for comparisons and data, and screenshots for evidence (what an AI answered, dated) or for a screen the reader must act on.
  - `<Callout>` (`type` is `note` or `warning`, optional `title`) sets apart the one line a reader must not miss. Reuse a sentence from the text rather than repeating it.
  - `<PromptCard>` (prompt-led guides only): `n`, a verb-first `title`, the `prompt` as we ran it, then `check`, `done`, `wrong` and `takes`, shown as Check it against, Done when, If it goes wrong and Takes. It is text, not a numbered figure. Its anchor is `prompt-<n>`, so the routine can link each step to its prompt.
  - All of it is server-rendered text, with no client JavaScript and no images.
- **Images.**
  - Put them next to the entry or in `src/assets/`, so Astro optimises them.
  - Use descriptive file names (`nifty-oi-by-strike.webp`) and alt text that says what the image shows.
  - Screenshots show sample or past data, with the date.
  - **Screenshots** go in `src/assets/guides/<slug>/` and on the page through `<Screenshot src={...} alt="..." caption="..." />`, with the file imported at the top of the `.mdx`. Crop to what matters, cover personal data with a solid box (never a blur), and give the app, the plan, and the date and time in the caption.
  - **Figures** (`StepPath`, `Compare`, `Tiles`) are drawn in HTML and served as images. After adding or changing one, run `npm run figures`. Commit `src/assets/figures/figures.json` and the PNGs of the figures whose text changed, and restore the others with `git checkout`: the capture redraws every figure, with small pixel shifts. The build fails when a figure's text no longer matches its PNG.
  - **Share cards.** Run `npm run og` after adding an article or changing a title, and commit the JPEG it writes to `public/og/<hub>/<slug>.jpg`.
- **Product facts.** Never type the data delay, prices, markets or integration status into an article.
  - In `.mdx`, write `<Fact name="data.delayMinutes" />`. Articles and legal pages get the component without an import. Lists read as prose (`analytics.optionChain` gives "PCR, max pain and OI walls"), `link` turns an email into a mailto link, and an unknown name fails the build.
  - In `.md`, describe the feature in words that carry no number that can change.
- **Year in titles.** Allowed ("in 2027"). Never in the slug.

## The guide template (frozen 4 Dec 2026)

Article #1, `src/content/guides/zerodha-kite-mcp.mdx`, is the reference guide. It passed both content reviews (`quality-gates.md`, "Content review before sign-off") and was frozen at commit `d8dc412`. New guides follow its pattern, and `/new-guide` starts one from it.

- **The top.**
  - The intro's first sentence is the answer, in bold.
  - Then say who the guide is for, what we checked ourselves and when, and link the hub.
  - If slash.markets appears later, the intro discloses that we build it.
  - `answer` is the short answer to `peopleAlsoAsk[0]`. Five `keyTakeaways` sit under it.
  - When slash.markets does the job the page is about, `answer` names it, with the disclosure in the same sentence ("slash.markets, which we make"; `compliance.md`). Pages about another product, or about a market rule, leave it out (Sahil, 9 Dec 2026).
- **Sections.**
  - Use question-shaped `##` headings, each opening with a bold one-sentence answer.
  - Explain in prose. Keep lists for steps, sets of items and checklists.
- **First-hand evidence.**
  - Test the product yourself and date what you saw. Screenshots name the app, plan, date and time in the caption. Prompt and output blocks get a dated caption.
  - Say plainly what you didn't test, for example "We placed no order, so we haven't seen the approval form ourselves."
  - When a vendor's own pages disagree with its product, show both, dated, as #1's `Compare` figure does.
- **Figures.** Use 2 to 4, for comparisons and data, each with an `id`, a number and a caption naming its source and date. The setup steps are a numbered list in the text, never a figure.
- **One `PullQuote`.** Choose a line worth quoting on its own, and keep it away from the sentence it restates.
- **Sources.**
  - Every fact from someone else's page gets a `sources` entry, with the date you read it in the note. Name and date third-party guides too.
  - Quote fewer than 15 words at a time. Never copy another site's steps: write what you clicked, in your own words.
- **Product claims** come from `facts.json` through `<Fact>`, including how the app answers and what it never does. A claim that isn't there goes to the content team to confirm first.
- **Where slash.markets fits.**
  - Disclose first: "We build slash.markets".
  - Lead with what slash.markets does that the other routes don't. Never open by saying the reader can do without it (Sahil, 9 Dec 2026).
  - Then say where the other products do better.
  - Back each difference with `facts.json` or a dated capture, and show only app output that matches the official source (`compliance.md`, "slash.markets' own errors").
- **The end.**
  - A troubleshooting list of named failure modes, each with its fix.
  - A checklist where every step ends "Done when" and a check the reader can make.
- **FAQs** are 60 to 80 words and stand alone, because engines quote them without the page.
- **State each point fully once.** Elsewhere, refer back to it instead of restating it. Both reviews mark repetition down.

## The rules template (frozen 5 Dec 2026)

Rules page #27, `src/content/rules/nifty-expiry-day.mdx`, is the reference rules page. It passed both content reviews (`quality-gates.md`, "Content review before sign-off") and was frozen at commit `2df90be`. New rules pages follow its pattern, and `/new-rules` starts one from it. It keeps the guide template's top, question-shaped sections, single `PullQuote`, stand-alone FAQs and "state each point fully once". What differs:

- **Every rule from an official source.**
  - Every rule, date and time comes from a SEBI, NSE, BSE or MCX circular, notice or page. Link it where the page states it, and quote the rule's own words where they matter, fewer than 15 at a time.
  - Its `sources` note gives the issue date, what it supports and the date you read it: `"17 Jun 2025. Tuesday for contracts expiring from 1 September 2025. Read 5 Dec 2026"`.
  - Keep a copy of each document you read, outside the repo, for the stricter review.
- **Proof from the exchange's own records.** When a holiday or a circular moved a date, show it in the exchange's data, such as that day's F&O results file (bhavcopy) or the contracts it lists, not in news. Tell the reader how to repeat the check.
- **Sections, in this order.** Each `##` heading is a question traders ask, and each section opens with a bold one-sentence answer.
  1. The rule now, with a table by index or contract.
  2. How it changed: a dated `StepPath` timeline (Figure 1), and why older pages still say otherwise.
  3. Exceptions, such as holidays, with every case from the last full year (Figure 2).
  4. The dates ahead, with a column saying whether the exchange lists each one yet. Until the exchange publishes that year's holidays, say so in a warning `Callout`.
  5. The timing rule, with a worked example on a named date (Figure 3: before and after a change).
  6. What AI engines said, from the content team's latest tracking run for the page's questions: the run's date and time, which engines got each question right, how many citations were official, and what the reader should check instead.
  7. "How do you check … yourself?": numbered steps on the exchange's own pages, each ending "Done when", including what to do before the official list is out.
  8. "Ask slash.markets": disclose first, use `<Fact>` for what the app covers, and show one prompt with the output captured in the app. The caption gives the date, the time and whether you were logged in with Kite. Show only output that matches the official source, and mark any cut line with […] (`compliance.md`, "slash.markets' own errors").
- **No forecasts.** State the rule and its dates. Never say what to trade or where a price is going.
- **Freshness.** Re-check every fact on the release day and update `checkedOn`. Once a worked example's date has passed, put it in the past tense and check it against that day's records. After release, "Rules pages stay current" below applies.

## The explainer template (frozen 5 Dec 2026)

Explainer #21, `src/content/guides/option-chain-analysis.mdx`, is the reference explainer. It passed both content reviews (`quality-gates.md`, "Content review before sign-off") in four rounds and was frozen at commit `55acdc1`. An explainer teaches a market concept on real exchange data, then shows how to get an AI to do the work. Explainers live in `guides` (group `options-data`, `mcx` or `methods`), and `/new-guide` starts one from #21. They keep the guide template's top, question-shaped sections, single `PullQuote`, stand-alone FAQs and "state each point fully once". What differs:

- **Questions from tracking.** `peopleAlsoAsk` and the `##` headings use the content team's tracked prompts for the topic, in their words. Each gets a heading or an FAQ.
- **At a glance.** Under the first `##`, a two-column table of what the official source shows: where it is, what it lists, units, time stamp, limits and reuse terms. Its header row gives the date you read it.
- **One worked example on a named past date.**
  - Take it from the exchange's own record, such as that day's F&O results file. Quote a short excerpt, about seven rows, state its units and any conversion, and match it against the exchange's page.
  - Label every derived figure as our arithmetic, and keep the script behind it in the evidence folder.
  - Add a "rebuild it yourself" block: the file, the filters, a spreadsheet formula and a "Done when" with the exact result.
- **Readings, not rules** (`compliance.md`, "Forecasts"). When traders read a number as a level or a direction, quote who reads it which way, with a date, and give the opposite reading. Never say where the market goes, and never test how often an indicator was right.
- **Sections after the explainer's own questions, in this order:**
  1. "What can't … tell you?": the limits, with the one line a reader must not miss in a warning `Callout`. No trader-loss statistics (`compliance.md`).
  2. One technical question the worked example raises, answered with its working shown in a table (in #21, why call and put IVs differ at the same strike).
  3. What AI engines said: as in the rules template, from the content team's latest tracking run.
  4. Can AI do it?
     - A bold answer that names slash.markets, as ours, when the app does the job.
     - A dated `Tiles` figure of the routes, slash.markets among them, with what each costs and returns.
     - A numbered practice run on a file readers can still download, with a prompt and the figures to check its answer against.
     - One captured run in a named chat AI, with the app, model, plan, date and time, and where it matched or missed.
  5. "Ask slash.markets": disclose first, use `<Fact>`, and show one capture on the same data date as the worked example.
     - Check it against the official file, and show only what matches it.
     - Never show or quote the app's errors, tries or retries (`compliance.md`, "slash.markets' own errors").
     - Mark cuts with […].
  6. "If your numbers don't match": named failure modes, each with its fix.
  7. A checklist with "Done when" on every step, ending with a routine to repeat.
- **Figures.** Four:
  - a `StepPath` for the method;
  - a `Compare` for a confusion between two sources or units;
  - a `Compare` for a change between two dates;
  - a `Tiles` for the routes.
- **Evidence.** Keep the exchange files, page reads, scripts, AI answers and app captures outside the repo, for the stricter review. #21's are in the content team's private handoffs folder.

## The prompt-led guide template (frozen 8 Dec 2026)

Prompt-led guide #19, `src/content/guides/nifty-open-interest-chart.mdx`, is the reference. It passed both content reviews in their second round on 8 Dec 2026 and was frozen at commit `f6fb166`. A prompt-led guide teaches one job a trader does with AI on live data, as 3 to 5 numbered prompts, each checked against an exchange record. Its benchmark is the content team's reference playbook chapters: their numbered plays, the reader's artifact and "Where this failed for us". Prompt-led guides live in `guides` (group `options-data`, `mcx` or `methods`), and `/new-guide` starts one from #19. They keep the guide template's top, question-shaped sections, single `PullQuote`, stand-alone FAQs and "state each point fully once", and the explainer template's questions from tracking and "Readings, not rules". What differs:

- **The top ends with an outcome line:** what the reader will have by the end, such as "four prompts to run through a trading day, with the figure on NSE's page that each one should match".
- **One named day, at two times.** Work the "today" question on a named trading day from the exchange's own records at two times: a timed read of its page, with the "As on" stamp, and that evening's results file. Show the same contract at both times in a `Compare` figure.
- **Prompt cards.** 3 to 5 `<PromptCard>`s in reading order, each the prompt as we ran it, with:
  - **Check it against:** the exchange page or file field its answer must match;
  - **Done when:** a check the reader can make;
  - **If it goes wrong:** a failure a reader may meet with any AI, named, and its fix, never our app's own errors;
  - **Takes:** the time it took when we ran it, or an estimate labelled as one.
  - A `StepPath` before the cards shows the routine in order. Say which prompts we ran and when, and never present a prompt as run before it was.
- **At least one prompt run live** in market hours and checked against the exchange's page at the same minute. The others may run on a past day's file.
- **Sections, in this order:**
  1. "Where can I see …?": a dated table of places (the exchange, brokers, analytics sites, a chat AI) with what each shows, its cost and its unit. Other products' facts come from their own pages, dated (`compliance.md`).
  2. "How do I read …?": the method, on the named day's official table.
  3. The "today" question on the named day, at two times (above).
  4. "N prompts that …": the `StepPath` and the cards.
  5. "What can't … tell you?": the limits, the readings (who reads them which way, and the opposite reading) and the `PullQuote`. No trader-loss statistics (`compliance.md`).
  6. What AI engines said, from the content team's latest tracking run, counted from the verbatim answers.
  7. "Is there an AI tool for …?": a bold answer that names slash.markets, as ours; a dated `Tiles` figure of the routes, slash.markets among them, with what each costs and how it gets the baseline; a practice run on a file readers can still download; and one captured run in a named chat AI with a screenshot of what it drew.
  8. "Ask slash.markets": disclose first, `<Fact>` for what the app covers, its answers to the prompts checked against the exchange's file, and a `Compare` of its answer and the official figures. Show only output that matches; never its errors (`compliance.md`).
  9. "Where this failed for us": one first-person account of a mistake we made as testers, never one the app made, scoped to what the evidence shows, with the lesson in bold.
  10. "If your numbers don't match": named failure modes, each with its fix.
  11. "Your … routine": a timed checklist with "Done when" on every step, each step linked to its prompt card, plus a free path for a reader with no data tool. It is the reader's artifact.
- **Figures.** Four: a `Compare` of one contract at two times, the routine's `StepPath`, the routes' `Tiles`, and a `Compare` of our app's answer and the official file. A screenshot of what a chat AI drew is evidence, not a numbered figure.
- **Evidence.** As for explainers, plus the timed page reads, the measured run times and every app and chat-AI capture with its tries, outside the repo. #19's are in the content team's private handoffs folder.

## Drafts and sign-off (the publishing flow)

1. **The content team drafts.** It opens a pull request adding the entry with `draft: true`. The commands in `.claude/commands/` (`/new-guide`, `/new-best`, `/new-rules`, `/new-compare`) start one from the current schema, and `/seo-check` reviews it.
2. **Preview.** Netlify builds a deploy preview with `SHOW_DRAFTS=true`. The draft shows there with a "Draft" banner and `noindex`, and it is listed on its hub with a "Draft" tag. A signed-off entry whose release date is still ahead shows there too, with a "Scheduled: goes live on <date>" banner and a "Scheduled for <date>" tag. Production never builds drafts, and the sitemap, RSS and llms.txt never list drafts or scheduled entries, even on previews.
3. **Review.** The content team runs its two content reviews and reviews against the sign-off checklist (`.claude/rules/quality-gates.md`), then Sahil reviews the preview.
4. **Sign-off.** In the same pull request, add `signoff: { by: "Sahil", on: 2026-12-02 }`, set `draft: false`, and set `publishedAt` to the release date. The content team or Madhan merge it, and production publishes it on that date.

The build refuses `draft: false` without `signoff`. An entry also needs its hub to be live: the URL gate fails an article whose hub page isn't built.

## Release dates (scheduled publishing, from 5 Dec 2026)

Articles go live on their `publishedAt` date, not on the day they merge. That lets a batch merge once Sahil has signed it off, and go out a few at a time.

- **The rule.** Production builds an entry once it is signed off (`draft: false`) and its `publishedAt` has arrived in India time. One rule in `src/lib/release.ts` decides it for the article pages, hubs, related links, the sitemap, RSS and llms.txt.
- **The morning build.** `.github/workflows/scheduled-publish.yml` rebuilds production every day at 06:00 IST, so an article appears on its date with no merge that day. To publish at once, run the workflow by hand from the Actions tab.
- **Links to articles not out yet** show as plain text, and become links on the day the target goes live (`src/components/article/ArticleLink.astro`). Only `.mdx` entries get this, so link other articles from `.mdx`.
- **Before merging** articles with future dates, run `npm run build:calendar`. It builds production as of today and as of every release date ahead, and fails if any of those builds would. CI runs it too.
- **Rules pages** that wait more than a week for their date: re-check the facts against the source before the date, and update `checkedOn`.

## Rules pages stay current

- **`checkedOn`** is the date someone last checked the facts against the official source. Both the page and the /rules hub show it.
- **Staleness.** The build warns when a rules page's `checkedOn` is more than 60 days old. Re-check it, update `checkedOn`, and update `updatedAt` only if something changed.
- **When SEBI, NSE, BSE or MCX change a rule,** update the affected pages first, before new work.

## Fill-themselves rules

- **Hubs** list entries automatically. Never hand-edit a hub to add one.
- **Use-case links.** A guide with `useCase: option-chain` appears on `/use-cases/option-chain` automatically.
- **llms.txt, RSS and the sitemap** include every published entry automatically.

## Authors

- Articles are bylined to Raunaq Vaisoha (`author: raunaq`), starting with articles #1 and #2 (decided 28 Nov 2026). `markets-team` is the slash.markets team, for anything without a named author.
- Real people get an `authors.json` entry with their `sameAs` profile links and a one-line `bio`, which they approve. The byline under the title shows the name and role, then one `credentials` line: the bio's facts without the name or role, so nothing is said twice. The full `bio` is kept in `authors.json` but not shown on articles.
  - Exception for #1 and #2 (decided 4 Dec 2026, because Raunaq is unavailable): Sahil reviewed Raunaq's bio on PR #5, and Sahil's sign-off is enough to publish. Raunaq reads both articles when available.
- A Person author's structured data uses the `@id` `https://slash.markets/about#<id>`, the same node as the founder in the Organization. The team author refers to the one Organization.

## Core-page copy (use cases, works-with, FAQ)

- **Facts in braces.** Text fields in `use-cases`, `works-with` and `faq.yaml` write product facts as `{data.delayMinutes}` or `{kite.access}`; `fillFacts()` in `src/lib/facts.ts` fills them when the page builds, and an unknown name fails the build. `{integrations.coming}` and `{integrations.live}` list the integrations by status.
- **Real outputs only.** A prompt's `output` or `image` is a capture from the app, checked against the exchange's record, with a caption giving the date, the time and whether it was logged in with Kite (`compliance.md`). Until one exists, `needs` says what's missing: the page shows a placeholder, and production refuses it.
- **Placeholders in pages.** Use `<Needs text="..." />` (`src/components/site/Needs.astro`) for anything the slash.markets team still has to give. Never write a guess in its place.

## Adding a collection

Only together with:
- its hub page;
- a registry entry;
- a template;
- a schema;
- a line in the table above.
