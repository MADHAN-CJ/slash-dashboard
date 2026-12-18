---
description: Start a guide (a connect-your-AI guide or an explainer) as a draft in src/content/guides/
argument-hint: <slug> <group> <what the guide answers, plus the content team's title, description and FAQ questions if you have them>
---

Start a new guide for slash.markets from: $ARGUMENTS

Read `CLAUDE.md`, `.claude/rules/content-model.md` (above all "The guide template") and `.claude/rules/compliance.md` first. Then read the reference guide, `src/content/guides/zerodha-kite-mcp.mdx`, in full, and follow its pattern. The content team supplies the title, description, H1 and FAQ questions. Use the ones in the arguments; if any are missing, ask for them instead of inventing them.

**Explainers.** An explainer teaches a market concept on real exchange data, then shows how to get an AI to do the work. For one, also read "The explainer template" in `content-model.md` and the reference explainer, `src/content/guides/option-chain-analysis.mdx`, in full. Follow its section order in step 3 instead of the connect-your-AI order, and its "Readings, not rules" line in `compliance.md`. Start an evidence folder outside the repo before you write: the exchange files, page reads, scripts, AI answers and app captures go there.

**Prompt-led guides.** A prompt-led guide teaches one job a trader does with AI on live data, as 3 to 5 numbered prompts, each checked against an exchange record. For one, also read "The prompt-led guide template" in `content-model.md` and the reference, `src/content/guides/nifty-open-interest-chart.mdx`, in full, including its `PromptCard`s. Follow its section order in step 3. Run at least one prompt live in market hours, with the exchange's page read at the same minute, and tell the person you work for before any app capture. Time every run: the cards say how long each took.

## 1. The file

- `src/content/guides/<slug>.md`. The slug is the file name: 3 to 6 lowercase words joined by hyphens, with no year. It becomes `/guides/<slug>`.
- Use `.mdx` for any guide with figures, screenshots or product facts (`<Fact>`, see below), which is almost every guide. In `.mdx`, escape `{` and `}` in prose as `\{` and `\}`.

## 2. The frontmatter

Copy this, fill every field, and delete the optional lines you don't use. Keep `title`, `seoTitle`, `description` and `answer` in double quotes on one line: the build checks it.

```yaml
---
title: ""           # the H1, up to 70 characters. Over 60 needs a seoTitle
seoTitle: ""        # optional: the <title>, up to 60 characters
description: ""     # the meta description, 70 to 160 characters
answer: ""          # 80 to 320 characters: two plain lines that answer the page's question. Shown under the H1, and in llms.txt and RSS
keyTakeaways:       # 5 points of 20 to 220 characters, shown in the short-answer box under the byline
  - ""
peopleAlsoAsk:      # 3 to 6 questions people type, each ending in "?". The first heads the short-answer box (the answer above answers it); all form the "People also ask" list near the end. Give each one a heading or FAQ with the same words
  - ""
publishedAt: 2026-12-02   # the go-live date
updatedAt: 2026-12-09     # optional: only for real content changes
author: raunaq      # raunaq or markets-team (src/content/authors.json)
group: connect-your-ai    # connect-your-ai, options-data, mcx or methods
useCase: option-chain     # optional: option-chain, alerts, pre-market-brief, python or check-my-study
checkedOn: 2026-11-28     # optional: when you checked other products' facts. Shows "Facts checked on"
sources:            # every fact from someone else's page needs one
  - name: ""
    url: ""
    note: ""        # what the source supports, and the date you read it ("read 4 Dec 2026")
faqs:               # up to 8. q ends with "?"; a is 60 to 80 words (under the 500-character cap) and stands alone
  - q: ""
    a: ""
draft: true         # stays true until Sahil signs off
---
```

## 3. The body

- Follow "The guide template" in `content-model.md`, in this order:
  1. a bold answer as the intro's first sentence, and an `answer` that names slash.markets, as ours, when the app does the page's job;
  2. question-shaped sections, each opening with a bold one-sentence answer;
  3. first-hand, dated evidence, and a plain note of what you didn't test;
  4. "where slash.markets fits", disclosed first, leading with what it does, then fair about where others do better;
  5. troubleshooting;
  6. a checklist with "Done when" on every step.
- For an explainer, follow "The explainer template" instead, in this order:
  1. the same top;
  2. the "at a glance" table under the first heading;
  3. the explainer's own questions, from the content team's tracked prompts, around one worked example on a named past date, with a "rebuild it yourself" block;
  4. "What can't … tell you?";
  5. one technical question the worked example raises, with its working shown;
  6. what AI engines said;
  7. can AI do it, with slash.markets among the routes and a practice run on a file readers can still download;
  8. "Ask slash.markets", showing only output that matches the official file;
  9. "If your numbers don't match";
  10. a checklist with "Done when" on every step.
- For a prompt-led guide, follow "The prompt-led guide template" instead, in this order:
  1. the same top, ending with an outcome line;
  2. "Where can I see …?", a dated table of places with cost and unit;
  3. "How do I read …?" on the named day's official table;
  4. the "today" question on the named day, at two times, with a `Compare`;
  5. "N prompts that …": a `StepPath`, then 3 to 5 `<PromptCard>`s;
  6. "What can't … tell you?", with the readings and the `PullQuote`, and no trader-loss statistics;
  7. what AI engines said;
  8. "Is there an AI tool for …?": an answer naming slash.markets, routes `Tiles` with slash.markets among them, a practice run on a downloadable file, one captured chat-AI run;
  9. "Ask slash.markets", showing only output that matches the official file;
  10. "Where this failed for us";
  11. "If your numbers don't match";
  12. "Your … routine", a timed checklist with "Done when", linking each step to its prompt.
- No `#` heading: the template renders the H1. Start at `##`; the `##` headings become the contents box.
- Show real prompts and outputs in fenced blocks, with a caption line under the output:

  ````md
  ```prompt
  Show me where call open interest is building for this expiry.
  ```

  ```output
  The largest call build-up is at 26,500.
  ```

  Sample data, 12 Nov 2026.
  ````

- Setup blocks (JSON, commands) go in fenced code blocks. They scroll sideways on phones.
- Figures and callouts (`.mdx`, no import needed): aim for 3 or more figures and 1 or 2 callouts; a setup guide may have 2, because its steps are text. Give each figure an `id` first (kebab-case, prefixed by the guide: `kite-order-answers`), number figures in reading order with `n`, and give each a caption with its source and date.
  - `<StepPath id="" n={1} title="" steps={[{ label: "", note: "" }]} outcome="" caption="" />` for a method, a routine or a timeline. Setup steps are a numbered list in the text, never a figure;
  - `<Compare id="" n={2} title="" left={{ title: "", note: "", items: [""] }} right={{ ... }} caption="" />` for two sources, plans or paths;
  - `<Tiles id="" n={3} title="" tiles={[{ title: "", text: "" }]} caption="" />` for a small set, such as who sees what;
  - `<Callout type="warning" title="">…</Callout>` (or `type="note"`) for the line a reader must not miss;
  - `<PullQuote>…</PullQuote>`, once, for a line worth quoting on its own, away from the sentence it restates;
  - `` <PromptCard n={1} title={`…`} prompt={`…`} check={`…`} done={`…`} wrong={`…`} takes={`…`} /> `` for each prompt in a prompt-led guide. Its fields are plain text, so put links in the paragraph around it; link a step to a card with `#prompt-1`;
  - `<Screenshot src={file} alt="" caption="" />` for a capture, with `import file from "../../assets/guides/<slug>/<name>.png";` at the top. Caption it with the app, plan, date and time, and cover anything personal with a solid box.
  - Put quotes with double quotes inside backtick strings: `` items: [`Support article: "All operations are read-only."`] ``.
  - Figure text is plain text, and browsers may break a line after a hyphen. Write a command flag in a figure with non-breaking hyphens (`‑‑transport`); code blocks keep normal ones.
  - After adding or changing a figure, run `npm run figures`. Keep only the PNGs whose text changed and restore the rest with `git checkout`. Then run `npm run og` for the share card.
- Product facts: never type the data delay, markets, prices, integration status or what the app does. In `.mdx`, write `<Fact name="data.delayMinutes" />` (no import needed). Other names: `data.exchanges`, `access.price`, `alerts.how`, `alerts.lasts`, `kite.account`, `kite.access`, `kite.logout`, `analytics.optionChain`, `agent.answerTabs`, `company.emails.hello` (add `link` for a mailto link). In `.md`, describe the feature without a number that can change. A claim that isn't in `facts.json` goes to the content team to confirm before it's written.
- Links: link at least one live core page, and related guides that exist. Check `src/data/pages.ts`: link only pages whose status is `live`, or published entries. A link to anything else fails the URL gate in production. The breadcrumb links the hub for you.

## 4. Compliance

- Write the name as `slash.markets`, lowercase, even at the start of a sentence. Never "/markets", "Slash" or "Slash Markets".
- Banned phrases fail the build (list in `compliance.md`): watch for "target price" (write "the second trigger"), "buy call" (write "buy a call option") and "guaranteed". The single words "tips", "signals" and "recommendation(s)" raise a warning: write "analysis" instead.
- No forecasts and no returns. Examples use sample or past data, dated. Never show a real user's name, account, trades or P&L.
- Say slash.markets places no orders and has read-only access wherever a reader could wonder. Alerts "can be delayed".
- Never show or quote slash.markets' own errors: error messages, retries, the agent's notes to itself, wrong labels or figures (`compliance.md`, "slash.markets' own errors").
- Mark integrations that aren't live as "coming", or leave them out (`src/data/facts.json`). The build flags a sentence that names slash.markets with a coming integration.
- Name only competitors the slash.markets team approved (Kite MCP and Dhan MCP so far). Say where they do better, and give each fact a source and the date you checked it.
- No em dashes.

## 5. Check and stop

1. `npm run check`, then `SHOW_DRAFTS=true npm run build`. Both must pass. Open `/guides/<slug>` with `npm run dev` or in the deploy preview, at 1440, 390 and 320 px.
2. `npm run build` (production) must pass, without the draft.
3. Report the file, the build results and anything you couldn't fill. Don't commit, push or open a pull request unless the person you work for asks.

Going live, later: the content team runs its two content reviews (`quality-gates.md`), and both must pass. Then Sahil reviews the preview, then the same pull request adds `signoff: { by: "Sahil", on: <date> }` and sets `draft: false`. The `/guides` hub must be live first.
