// Adds (or refreshes) the slash.markets website tiles on the shared PostHog dashboard, the way the
// app.slash.markets and Dhan MCP tiles were added. Project 693413 is shared by all three, so every
// website insight filters on $host = slash.markets.
//
// Needs a PERSONAL API key (phx_…; PostHog → Settings → Personal API keys, scopes insight:write,
// dashboard:write, query:read) in POSTHOG_PERSONAL_API_KEY. Never commit it. Optional:
// POSTHOG_PROJECT_ID (693413), POSTHOG_DASHBOARD_ID (2433606), POSTHOG_HOST (https://us.posthog.com).
// Idempotent: insights are matched by name on the dashboard. Each query is dry-run through /query/
// before it is saved, so a bad query fails here, not as a broken tile.
//
//   POSTHOG_PERSONAL_API_KEY=phx_… node ops/posthog-dashboard.mjs            # create or update
//   POSTHOG_PERSONAL_API_KEY=phx_… node ops/posthog-dashboard.mjs --dry-run  # query check only

const KEY = process.env.POSTHOG_PERSONAL_API_KEY;
const PROJECT = process.env.POSTHOG_PROJECT_ID || "693413";
const DASHBOARD = process.env.POSTHOG_DASHBOARD_ID || "2433606";
const HOST = (process.env.POSTHOG_HOST || "https://us.posthog.com").replace(/\/$/, "");
const DRY = process.argv.includes("--dry-run");
if (!KEY) {
  console.error("POSTHOG_PERSONAL_API_KEY is not set (a personal key, phx_…, not the project key)");
  process.exit(1);
}

const SITE = { key: "$host", value: ["slash.markets", "www.slash.markets"], operator: "exact", type: "event" };
const PREFIX = "Website · ";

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

const dash = await api(`/dashboards/${DASHBOARD}/`);
console.log(`Dashboard "${dash.name}" has ${dash.tiles.length} tiles`);
const byName = new Map(dash.tiles.filter((t) => t.insight).map((t) => [t.insight.name, t.insight]));

let ok = 0;
for (const [short, query] of INSIGHTS) {
  const name = PREFIX + short;
  const dry = await api(`/query/`, { method: "POST", body: JSON.stringify({ query: query.source }) });
  const rows = Array.isArray(dry.results) ? dry.results.length : "?";
  console.log(`  dry-run ok  ${name}  (${rows} series)`);
  if (DRY) continue;
  const existing = byName.get(name);
  if (existing) {
    await api(`/insights/${existing.id}/`, { method: "PATCH", body: JSON.stringify({ query }) });
    console.log(`  updated     ${name} (#${existing.id})`);
  } else {
    const made = await api(`/insights/`, { method: "POST", body: JSON.stringify({ name, query, dashboards: [Number(DASHBOARD)] }) });
    console.log(`  created     ${name} (#${made.id})`);
  }
  ok++;
}
if (!DRY) {
  await api(`/dashboards/${DASHBOARD}/?refresh=true`);
  console.log(`${ok} insights saved. ${HOST}/project/${PROJECT}/dashboard/${DASHBOARD}`);
}
