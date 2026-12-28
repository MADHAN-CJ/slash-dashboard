// Route registry: every page that is an .astro file. Collections own their own entries.
// Drives header and footer links, the sitemap, llms.txt and the URL, meta and sign-off gates.
// The content team supplies title, description, h1 and the hub intros; copy them in exactly as given.
// Plain TypeScript with no Astro imports: the build gates import this file directly with Node.
export type PageEntry = {
  path: string; // clean URL, no trailing slash
  title: string; // <title>, max 60 characters
  description: string; // meta description, 70 to 160 characters
  h1: string;
  label?: string; // short name for nav links and breadcrumbs; defaults to the h1
  intro?: string; // hubs: the 2 to 3 line intro under the H1, shown even before the first article
  note?: string; // /best: how the lists are made and kept current
  nav: "header" | "footer" | "both" | "none";
  status: "planned" | "draft" | "live"; // draft: built on deploy previews only, never in production
  signoff?: { by: string; on: string }; // required when status is "live"
  noindex?: boolean;
};

const CARRIED_OVER = { by: "carried over unchanged from the old site", on: "2026-11-25" };
// The live-copy rename changed the text of /, /privacy, /terms and /404 (slash.markets in place of the old word mark).
// Before it merges, record Sahil's sign-off here: { by: "Sahil", on: "<date>" }.
const RENAMED = CARRIED_OVER;
// Sahil's sign-off on /disclaimer and /guides, relayed by the content team on 28 Nov 2026.
const SAHIL_28_NOV = { by: "Sahil", on: "2026-11-28" };
// Sahil's sign-off on the /privacy, /terms and /disclaimer changes of 24 Dec 2026, relayed by Madhan the same day.
const SAHIL_24_DEC = { by: "Sahil", on: "2026-12-24" };
// The /rules hub went live with the four launch rules pages: Sahil's review of 9 Dec 2026, recorded by the content team on 10 Dec.
const SAHIL_10_DEC = { by: "Sahil", on: "2026-12-10" };
// /compare and /best go live with their first articles: /compare with kite-mcp-vs-dhan-mcp (19 Dec 2026), /best with
// best-ai-tools-indian-stock-market (21 Dec). The content team's go-live call of 18 Dec 2026, from the team's yes to comparison
// pages. Registry pages have no release date, so each hub is live from the merge. Before it merges, record Sahil's
// sign-off here: { by: "Sahil", on: "<date>" }.
const HUBS_GO_LIVE = { by: "the content team, with the team's yes to comparison pages; Sahil signs off on PR #12", on: "2026-12-18" };

// T30 (16 Dec 2026): the content team's drafted titles, descriptions and H1s for the new core pages, built as drafts.
// They wait for a yes in the plan's "Site pages: structure" tab, then Sahil's sign-off before going live.
// Mandar's go of 21 Dec 2026 (the only decision-maker on slash.markets): titles, descriptions and H1s as drafted, and the
// first T30 pages live: /how-it-works, /use-cases, /markets-covered, /works-with and /faq (the stored-data question held back).
const MANDAR_21_DEC = { by: "Mandar", on: "2026-12-21" };
// /how-it-works and /about (20 Dec 2026): drafted by the content team from facts.json and published captures; /about keeps
// placeholders for the founders' letter, Anil's card, the photos and the company name, which the slash.markets team gives.

// The new homepage's copy and claims, as in the design mockup.
const HOME_V3 = { by: "Madhan", on: "2026-12-28" };
export const PAGES: PageEntry[] = [
  {
    path: "/",
    title: "slash.markets: ask about Indian markets in Claude or ChatGPT",
    description:
      "Ask about Indian markets in plain English, set alerts and build dashboards with Claude or ChatGPT. Read-only. Data is delayed 15 minutes.",
    h1: "Ask the market. Get alerts. Build dashboards.",
    nav: "none",
    status: "live",
    signoff: HOME_V3,
  },
  {
    path: "/how-it-works",
    title: "How it works: from question to answer \u00b7 slash.markets",
    description:
      "How slash.markets answers a market question: it reads Indian market data, runs Python in a sandbox next to it, and returns an answer, a chart and the code.",
    h1: "How slash.markets works: from your question to an answer",
    label: "How it works",
    nav: "header",
    status: "live",
    signoff: MANDAR_21_DEC,
  },
  {
    path: "/use-cases",
    title: "Use cases: option chain, alerts, briefs \u00b7 slash.markets",
    description:
      "Five jobs Indian traders give slash.markets: option chain analysis, alerts on a position, a pre-market brief, Python on market data and a chart check.",
    h1: "What traders use slash.markets for",
    label: "Use cases",
    nav: "header",
    status: "live",
    signoff: MANDAR_21_DEC,
  },
  {
    path: "/markets-covered",
    title: "Markets covered: NSE, BSE and MCX \u00b7 slash.markets",
    description:
      "The Indian markets slash.markets covers, what needs a Kite login, how delayed the data is without one, and the analytics, indicators and charts it supports.",
    h1: "Markets covered",
    label: "Markets covered",
    nav: "footer",
    status: "live",
    signoff: MANDAR_21_DEC,
  },
  {
    path: "/works-with",
    title: "Works with: connections, live and coming \u00b7 slash.markets",
    description:
      "The apps and accounts slash.markets connects to, each marked live or coming, with what each connection does and a setup page for those that are live.",
    h1: "What slash.markets works with",
    label: "Works with",
    nav: "footer",
    status: "live",
    signoff: MANDAR_21_DEC,
  },
  {
    path: "/security",
    title: "Security and data: read-only access \u00b7 slash.markets",
    description:
      "How slash.markets treats your account and data: read-only access through Kite, no orders, a sandbox with no internet, and no AI training on market data.",
    h1: "Security and data",
    label: "Security",
    nav: "both",
    status: "draft",
  },
  {
    path: "/about",
    title: "About: the founders and the company \u00b7 slash.markets",
    description:
      "Who is behind slash.markets: its founders, Anil Dukkipatty and Raunaq Vaisoha, why they built it, the company that runs it and how to reach the team.",
    h1: "Who builds slash.markets",
    label: "About",
    nav: "footer",
    status: "draft",
  },
  {
    path: "/faq",
    title: "FAQ: data, markets, safety and price \u00b7 slash.markets",
    description:
      "Short answers about slash.markets: what it is, which markets and data it uses, whether it is SEBI registered, whether it can place trades and what it costs.",
    h1: "Questions traders ask about slash.markets",
    label: "FAQ",
    nav: "both",
    status: "live",
    signoff: MANDAR_21_DEC,
  },
  {
    path: "/guides",
    title: "Guides for Indian traders who use AI · slash.markets",
    description:
      "How to use AI with Indian market data: connect your AI to a data source, read option chains and open interest, follow MCX contracts and check your method.",
    h1: "Guides for traders who use AI",
    label: "Guides",
    intro:
      "Connect your AI to Indian market data, then put it to work: read the option chain and open interest, follow MCX contracts and check your own method. Every example uses sample or past data, and shows its date.",
    nav: "both",
    status: "live",
    signoff: SAHIL_28_NOV,
  },
  {
    path: "/best",
    title: "Best trading tools and apps in India · slash.markets",
    description:
      "Ranked lists of trading tools and apps for Indian traders, with prices, limits and who each one suits. We rank products, never stocks.",
    h1: "Best tools for Indian traders",
    label: "Best lists",
    intro:
      "Ranked lists of tools for Indian options and MCX traders: AI assistants, MCP servers, option chain tools and trading apps. Each list judges tools on one job and gives prices, limits and who each one suits. We rank products, never stocks.",
    note: "How we make these lists: we check every tool against its official pages and link the source for each price and feature. Each list shows the date we last reviewed it. We make slash.markets, so when it appears in a list we say so at the top, and we stay accurate about every tool, including each one's real limits.",
    nav: "footer",
    status: "live",
    signoff: HUBS_GO_LIVE,
  },
  {
    path: "/rules",
    title: "F&O and MCX rules: expiry, lot sizes, hours · slash.markets",
    description:
      "Expiry days, lot sizes and trading hours for NSE, BSE and MCX traders, each checked against the official source and dated.",
    h1: "Indian market rules, checked and dated",
    label: "Rules",
    intro:
      "Expiry days, lot sizes and trading hours for NSE, BSE and MCX traders. Each page is checked against the official source, links to it, and shows the date we checked. Rules change often, so look at that date before you rely on a page.",
    nav: "footer",
    status: "live",
    signoff: SAHIL_10_DEC,
  },
  {
    path: "/compare",
    title: "Trading tool reviews and comparisons · slash.markets",
    description:
      "Side-by-side comparisons, reviews and alternatives for trading tools Indian traders use. Every price and feature links its source and shows the date checked.",
    h1: "Trading tools compared",
    label: "Compare",
    intro:
      "Tools Indian traders weigh up, side by side: what each does, what it costs, its limits and who it suits. Every price and feature links its official source and shows the date we checked it. We make slash.markets, so we say so wherever it appears, and we stay accurate about every tool, including each one's real limits.",
    nav: "footer",
    status: "live",
    signoff: HUBS_GO_LIVE,
  },
  {
    path: "/disclaimer",
    title: "Disclaimer · slash.markets",
    description:
      "slash.markets is a charting and analytics application, not a SEBI-registered adviser. It gives no investment advice and places no orders.",
    h1: "Disclaimer",
    label: "Disclaimer",
    nav: "footer",
    status: "live",
    // The content team's text, signed off on 28 Nov. On 4 Dec the market data sentence, this description and the lines
    // about the AI agent changed on the content team's call, without waiting for Sahil; he reviews them on the PR #5 preview.
    signoff: SAHIL_24_DEC,
  },
  {
    path: "/privacy",
    title: "Privacy Policy · slash.markets",
    description:
      "How slash.markets handles personal data collected on this website, in line with India's Digital Personal Data Protection Act, 2023.",
    h1: "Privacy Policy",
    nav: "footer",
    status: "live",
    signoff: SAHIL_24_DEC,
  },
  {
    path: "/terms",
    title: "Terms of Use · slash.markets",
    description:
      "The terms for using the slash.markets website: what it is and is not, how you may use the market data it shows, and that trading decisions are yours.",
    h1: "Terms of Use",
    nav: "footer",
    status: "live",
    signoff: SAHIL_24_DEC,
  },
  {
    path: "/404",
    title: "Page not found · slash.markets",
    description: "This page does not exist. Go back to the slash.markets home page and try again.",
    h1: "Page not found",
    nav: "none",
    status: "live",
    noindex: true,
    signoff: RENAMED,
  },
];

// The four article hubs. Each lists its collection and opens with the intro above.
export const HUB_PATHS = ["/guides", "/best", "/rules", "/compare"];

// Fails the build at import time, like a schema error.
for (const p of PAGES) {
  if (p.status === "live" && !p.signoff) throw new Error(`${p.path} is live without a compliance sign-off in src/data/pages.ts`);
  if (p.status !== "planned" && (!p.title || !p.description || !p.h1))
    throw new Error(`${p.path} needs the title, description and h1 from the content team before it can be built`);
  if (p.status !== "planned" && HUB_PATHS.includes(p.path) && !p.intro)
    throw new Error(`${p.path} is a hub and needs its intro from the content team before it can be built`);
}

export const isPublic = (p: PageEntry, showDrafts: boolean) => p.status === "live" || (showDrafts && p.status === "draft");

// The name used in nav links and breadcrumbs.
export const navLabel = (p: PageEntry) => p.label ?? p.h1;

export function page(path: string): PageEntry {
  const entry = PAGES.find((p) => p.path === path);
  if (!entry) throw new Error(`${path} is missing from src/data/pages.ts`);
  return entry;
}
