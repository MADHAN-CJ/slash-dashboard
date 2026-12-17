import { z } from "astro/zod";
import raw from "../data/facts.json";

const Facts = z.object({
  description: z.string().min(80).max(240),
  descriptionLocked: z.boolean(),
  access: z.object({ status: z.enum(["waitlist", "open"]), price: z.string() }),
  // delayMinutes and exchanges describe the free delayed feed. liveWithKite: a Kite login gives live data,
  // so copy may call data live (or real-time) only for readers who log in with Kite (compliance.md, Claims).
  data: z.object({ delayMinutes: z.number().int().positive(), exchanges: z.array(z.string()).min(1), liveWithKite: z.boolean() }),
  // Seen in the app on 3 and 4 Dec 2026 (the watch set-up, the Watchers view, the account panel and the
  // option chain answers) and confirmed by Prefer for the team. Each value reads inside a sentence:
  // "slash.markets <Fact name="alerts.how" />". Copy that mentions alerts also says they can be delayed.
  alerts: z.object({ how: z.string().min(20), lasts: z.string() }),
  // kite.data: what a Kite login adds to the NSE-only delayed feed (Sahil, 9 Dec 2026): "it reads <Fact name="kite.data" />".
  kite: z.object({ account: z.string(), logout: z.string(), access: z.string().min(20), data: z.string().min(20) }),
  analytics: z.object({ optionChain: z.array(z.string()).min(1) }),
  // The tabs each answer in the app shows, seen on 3 Dec 2026 and confirmed by Prefer for the team:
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
