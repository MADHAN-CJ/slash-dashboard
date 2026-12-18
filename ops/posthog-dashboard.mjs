// Creates (or refreshes) the website's own PostHog dashboard, "slash.markets", beside the
// "app.slash.markets" and Dhan MCP ones. Project 693413 is shared by all three, so every website
// insight filters on $host = slash.markets.
//
// Needs a PERSONAL API key (phx_…; PostHog → Settings → Personal API keys, scopes insight:write,
// dashboard:write, query:read) in POSTHOG_PERSONAL_API_KEY. Never commit it. Optional:
// POSTHOG_PROJECT_ID (693413), POSTHOG_DASHBOARD_NAME (slash.markets), POSTHOG_HOST (https://us.posthog.com).
// Idempotent: the dashboard is matched by name and created if missing; insights are matched by name
// across the project (so a tile is moved here, never duplicated). Each query is dry-run through
// /query/ before it is saved, so a bad query fails here, not as a broken tile.
//
//   POSTHOG_PERSONAL_API_KEY=phx_… node ops/posthog-dashboard.mjs            # create or update
//   POSTHOG_PERSONAL_API_KEY=phx_… node ops/posthog-dashboard.mjs --dry-run  # query check only

const KEY = process.env.POSTHOG_PERSONAL_API_KEY;
const PROJECT = process.env.POSTHOG_PROJECT_ID || "693413";
const DASHBOARD_NAME = process.env.POSTHOG_DASHBOARD_NAME || "slash.markets";
const HOST = (process.env.POSTHOG_HOST || "https://us.posthog.com").replace(/\/$/, "");
const DRY = process.argv.includes("--dry-run");
if (!KEY) {
  console.error("POSTHOG_PERSONAL_API_KEY is not set (a personal key, phx_…, not the project key)");
  process.exit(1);
}

const SITE = { key: "$host", value: ["slash.markets", "www.slash.markets"], operator: "exact", type: "event" };
// Tiles were first added to the app dashboard under this prefix (18 Dec 2026); the script finds and moves them.
const OLD_PREFIX = "Website · ";

function event(name, math = "total", extra = {}) {
  return { kind: "EventsNode", event: name, name, math, properties: [SITE], ...extra };
}
function trends(series, { breakdown, display = "ActionsLineGraph", interval = "day", dateFrom = "-30d" } = {}) {
  const source = {
    kind: "TrendsQuery",
    series,
    interval,
    dateRange: { date_from: dateFrom },
    trendsFilter: { display },
  };
  if (breakdown) source.breakdownFilter = { breakdown, breakdown_type: "event", breakdown_limit: 10 };
  return { kind: "InsightVizNode", source };
}
function funnel(series, { dateFrom = "-30d", windowDays = 7 } = {}) {
  return {
    kind: "InsightVizNode",
    source: {
      kind: "FunnelsQuery",
      series,
      dateRange: { date_from: dateFrom },
      funnelsFilter: { funnelWindowInterval: windowDays, funnelWindowIntervalUnit: "day", funnelVizType: "steps" },
    },
  };
}

const INSIGHTS = [
  ["Visitors per day", trends([event("$pageview", "dau")])],
  ["Pageviews per day", trends([event("$pageview")])],
  ["Top pages (30d)", trends([event("$pageview")], { breakdown: "$pathname", display: "ActionsBarValue" })],
  ["Traffic sources (30d)", trends([event("$pageview", "dau")], { breakdown: "$referring_domain", display: "ActionsBarValue" })],
  ["AI referrals by source", trends([event("ai_referral")], { breakdown: "ai_source", display: "ActionsBar" })],
  ["Waitlist joins per day", trends([event("waitlist_joined")], { display: "ActionsBar" })],
  [
    "Visitor to waitlist funnel (7d window)",
    funnel([event("$pageview"), event("waitlist_joined")]),
  ],
  [
    "Clicks through to the app",
    trends([event("$autocapture", "total", { properties: [SITE, { key: "href", value: "app.slash.markets", operator: "icontains", type: "element" }] })], {
      display: "ActionsBar",
    }),
  ],
  ["Device type (30d)", trends([event("$pageview", "dau")], { breakdown: "$device_type", display: "ActionsPie" })],
];

async function api(path, init = {}) {
  const res = await fetch(`${HOST}/api/projects/${PROJECT}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${init.method || "GET"} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

// The dashboard, by name; created when missing.
const dashboards = await api(`/dashboards/?limit=300`);
let dash = dashboards.results.find((d) => d.name === DASHBOARD_NAME && !d.deleted);
if (!dash && !DRY) {
  dash = await api(`/dashboards/`, {
    method: "POST",
    body: JSON.stringify({ name: DASHBOARD_NAME, description: "The marketing website at slash.markets. Every tile filters on $host = slash.markets.", pinned: true }),
  });
  console.log(`Created dashboard "${dash.name}" (#${dash.id})`);
} else if (dash) {
  console.log(`Dashboard "${dash.name}" (#${dash.id}) exists`);
} else {
  console.log(`Dashboard "${DASHBOARD_NAME}" would be created`);
}

// Existing insights across the project, by current name or by the old prefixed name.
async function findInsight(name) {
  for (const n of [name, OLD_PREFIX + name]) {
    const found = await api(`/insights/?search=${encodeURIComponent(n)}&limit=50`);
    const hit = found.results.find((i) => i.name === n && !i.deleted);
    if (hit) return hit;
  }
  return null;
}

let ok = 0;
for (const [name, query] of INSIGHTS) {
  const dry = await api(`/query/`, { method: "POST", body: JSON.stringify({ query: query.source }) });
  const rows = Array.isArray(dry.results) ? dry.results.length : "?";
  console.log(`  dry-run ok  ${name}  (${rows} series)`);
  if (DRY) continue;
  const existing = await findInsight(name);
  if (existing) {
    // dashboards: [dash.id] moves the insight here and off any other dashboard.
    await api(`/insights/${existing.id}/`, { method: "PATCH", body: JSON.stringify({ name, query, dashboards: [dash.id] }) });
    console.log(`  ${existing.name === name ? "updated" : "moved  "}     ${name} (#${existing.id})`);
  } else {
    const made = await api(`/insights/`, { method: "POST", body: JSON.stringify({ name, query, dashboards: [dash.id] }) });
    console.log(`  created     ${name} (#${made.id})`);
  }
  ok++;
}
if (!DRY) {
  await api(`/dashboards/${dash.id}/?refresh=true`);
  console.log(`${ok} insights saved. ${HOST}/project/${PROJECT}/dashboard/${dash.id}`);
}
