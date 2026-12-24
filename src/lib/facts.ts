import { z } from "astro/zod";
import raw from "../data/facts.json";

const Facts = z.object({
  description: z.string().min(80).max(240),
  descriptionLocked: z.boolean(),
  access: z.object({ status: z.enum(["waitlist", "open"]), price: z.string() }),
  // delayMinutes and exchanges describe the free delayed feed. liveWithKite: a Kite login gives live data,
  // so copy may call data live (or real-time) only for readers who log in with Kite (compliance.md, Claims).
  // pastOptionPrices: prices of option contracts that have expired, which a backtest needs. Kite serves only
  // contracts still trading. "coming": from NSE directly (Sahil, 24 Dec 2026). Reads in
  // a sentence: "Past option prices from NSE are <Fact name="data.pastOptionPrices" /> to slash.markets".
  data: z.object({
    delayMinutes: z.number().int().positive(),
    exchanges: z.array(z.string()).min(1),
    liveWithKite: z.boolean(),
    pastOptionPrices: z.enum(["live", "coming"]),
  }),
  // Seen in the app on 3 and 4 Dec 2026 (the watch set-up, the Watchers view, the account panel and the
  // option chain answers) and confirmed by the content team. Each value reads inside a sentence:
  // "slash.markets <Fact name="alerts.how" />". Copy that mentions alerts also says they can be delayed.
  alerts: z.object({ how: z.string().min(20), lasts: z.string() }),
  // kite.data: what a Kite login adds to the NSE-only delayed feed (Sahil, 9 Dec 2026): "it reads <Fact name="kite.data" />".
  kite: z.object({ account: z.string(), logout: z.string(), access: z.string().min(20), data: z.string().min(20) }),
  // indicators and charts: the founders' answers, added by the content team on 16 Dec 2026 (T30) for
  // /markets-covered; Anil or Raunaq to reconfirm. Anything else is computed in the Python sandbox.
  analytics: z.object({
    optionChain: z.array(z.string()).min(1),
    indicators: z.array(z.string()).min(1),
    charts: z.array(z.string()).min(1),
  }),
  // The tabs each answer in the app shows, seen on 3 Dec 2026 and confirmed by the content team:
  // "then shows the result in <Fact name="agent.answerTabs" /> tabs".
  agent: z.object({ answerTabs: z.array(z.string()).min(1) }),
  integrations: z.array(z.object({ id: z.string(), name: z.string(), status: z.enum(["live", "coming"]) })),
  company: z.object({
    legalName: z.string().nullable(),
    emails: z.object({ hello: z.email(), privacy: z.email() }),
  }),
  founders: z.array(z.object({ id: z.string(), name: z.string(), sameAs: z.array(z.url()) })),
  sameAs: z.array(z.url()),
});

// Parsed once at import: a bad facts file fails the build with a clear message.
export const facts = Facts.parse(raw);
export const liveIntegrations = facts.integrations.filter((i) => i.status === "live");

// A fact as text, for pages and data files that can't use <Fact>: lists read as prose ("NSE, BSE and MCX").
// An unknown name fails the build, as <Fact> does.
export function factText(name: string): string {
  let value: unknown = facts;
  for (const key of name.split(".")) {
    if (value === null || typeof value !== "object" || !(key in value)) throw new Error(`fact "${name}" is not in src/data/facts.json`);
    value = (value as Record<string, unknown>)[key];
  }
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value) && value.every((x) => typeof x === "string"))
    return value.length < 2 ? value.join("") : `${value.slice(0, -1).join(", ")} and ${value.at(-1)}`;
  throw new Error(`fact "${name}" is not text, a number or a list of words`);
}

// Fills {data.delayMinutes}-style names in copy kept in content files (use cases, FAQs), so no product fact is
// typed into them (CLAUDE.md, hard rule 5). Braces that hold no fact name are left alone.
// Two names that aren't keys in facts.json: the integrations marked coming, and those marked live, as prose.
const names = (status: "live" | "coming") => facts.integrations.filter((i) => i.status === status).map((i) => i.name);
const prose = (v: string[]) => (v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} and ${v.at(-1)}`);
const VIRTUAL: Record<string, () => string> = {
  "integrations.coming": () => prose(names("coming")),
  "integrations.live": () => prose(names("live")),
};
export const fillFacts = (text: string) =>
  text.replace(/\{([a-zA-Z][\w.]*)\}/g, (_, name: string) => (VIRTUAL[name] ? VIRTUAL[name]() : factText(name)));

// The integrations that are live, and those still coming, as prose.
export const comingIntegrations = facts.integrations.filter((i) => i.status === "coming");
