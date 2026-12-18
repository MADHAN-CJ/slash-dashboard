---
description: Start a rules page (market rules and facts, checked against an official source) as a draft in src/content/rules/
argument-hint: <slug> <the rule or fact, plus the content team's title, description and FAQ questions if you have them>
---

Start a new rules page for slash.markets from: $ARGUMENTS

Read `CLAUDE.md`, `.claude/rules/content-model.md` (above all "The rules template") and `.claude/rules/compliance.md` first. Then read the reference page, `src/content/rules/nifty-expiry-day.mdx`, in full. The content team supplies the title, description, H1 and FAQ questions; ask for any that are missing.

Rules pages state facts (expiry days, lot sizes, trading hours, margins, taxes) exactly as the official source does, with the date you checked. They never predict prices or say what to trade.

## 1. The file

`src/content/rules/<slug>.mdx` (3 to 6 lowercase words with hyphens, no year: put the year in the title), served at `/rules/<slug>`.

## 2. The frontmatter

Keep `title`, `seoTitle`, `description` and `answer` in double quotes on one line.

```yaml
---
title: ""           # the H1, up to 70 characters, with the year when the rules are dated ("... in 2027"). Over 60 needs a seoTitle
seoTitle: ""        # optional: the <title>, up to 60 characters
description: ""     # 70 to 160 characters
answer: ""          # 80 to 320 characters: the rule itself, plainly, as of checkedOn. It answers peopleAlsoAsk[0]
keyTakeaways:       # 5 points of 20 to 220 characters, each a fact with its date
  - ""
peopleAlsoAsk:      # 5 questions traders ask, from the content team's tracked prompts. The first heads the short-answer box
  - ""
publishedAt: 2026-12-15   # the release date in IST. A signed-off page goes live on this date
author: raunaq      # raunaq or markets-team
checkedOn: 2026-12-05     # when you last checked every fact against its source. Shown on the page and the /rules hub
sources:            # at least 1 from nseindia.com, nseindia.in, bseindia.com, mcxindia.com or sebi.gov.in (the build checks)
  - name: ""        # the document's number and subject, e.g. "NSE circular NSE/FAOP/68589: expiry day moves to Tuesday"
    url: ""         # the exact circular, notice, page or data file you read
    note: ""        # "<issue date>. <what it supports>. Read <date>"
faqs:               # 4 answers of 60 to 80 words, each standing alone
  - q: ""
    a: ""
draft: true
---
```

## 3. The body

- Follow "The rules template" in `content-model.md`, in its section order. No `#` heading: the template renders the H1.
- Quote numbers exactly as the source gives them, and link the circular where you state the rule. When a rule is changing, give both dates.
- Figures (`.mdx`, no import needed): three, as on the reference page. A `StepPath` timeline of the changes, `Tiles` for last year's exceptions and a `Compare` of before and after. Give each an `id` prefixed by the page's topic, a number `n` and a caption naming its sources and the date you read them. Write a time in a figure with a non-breaking space (`3:30 pm`) so it stays on one line on phones.
- After adding or changing a figure, run `npm run figures`. Keep only the PNGs whose text changed and restore the rest with `git checkout`. Then run `npm run og` for the share card.
- The AI-engine section uses the content team's latest tracking run for the page's questions. Give the run's date and time, and quote fewer than 15 words of any answer.
- The "Ask slash.markets" output is captured in the app, never written by hand. Until it is, the page stays a draft. Show only output that matches the official source, and never the app's errors (`compliance.md`).
- Product facts come from `facts.json` through `<Fact>`; section 3 of `.claude/commands/new-guide.md` lists the names.

## 4. Staying current

Re-check every fact on the release day. After that, the build warns when `checkedOn` is more than 60 days old. Re-check against the source, update `checkedOn`, and change `updatedAt` only if the content changed. When SEBI, NSE, BSE or MCX change a rule, update the affected pages before new work.

## 5. Compliance and checks

Follow section 4 and section 5 of `.claude/commands/new-guide.md`. Then run `npm run check`, `SHOW_DRAFTS=true npm run build` and `npm run build`, check `/rules/<slug>` at 1440, 390 and 320 px, and report. Don't commit or push unless asked.

Going live, later: the content team runs its two content reviews (`quality-gates.md`), and both must pass. Then Sahil reviews the preview, and the same pull request adds `signoff: { by: "Sahil", on: <date> }` and sets `draft: false`. The `/rules` hub must be live before the first rules page goes live.
