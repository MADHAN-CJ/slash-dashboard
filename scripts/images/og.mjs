// Makes a share card (og:image) for every article: a 1200 x 630 JPEG at public/og/<hub>/<slug>.jpg, in the v2
// look. Article.astro uses it when it exists, else the default card. Run it after adding an article or changing
// a title, and commit what it writes; the Netlify build never runs it.
//
//   npm run og
//
// It builds the site with SHOW_DRAFTS=true (so drafts get cards too), reads each article's H1 from dist/, and
// draws the card in Chrome. Run `npm run build` afterwards. The card writes the name as slash.markets (CLAUDE.md,
// hard rule 1); the logo mark is drawn for light backgrounds, so it stays off this dark card. It shows no date,
// because shared cards are cached.
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { load } from "cheerio";
import { browser, build, dist, root, serve } from "./lib.mjs";

const HUBS = { guides: "Guide", best: "Best list", rules: "Rules", compare: "Comparison" };
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const card = ({ title, kind, hub }, origin) => `<!doctype html>
<html><head><meta charset="utf-8"><base href="${origin}/">
<style>
  @font-face { font-family: "SS4"; src: url("/home/fonts/SourceSerif4-latin.woff2") format("woff2"); font-weight: 200 900; }
  @font-face { font-family: "TS"; src: url("/home/fonts/TimelessSans-SansRegular.otf"); font-weight: 400; }
  @font-face { font-family: "TS"; src: url("/home/fonts/TimelessSans-SansMedium.otf"); font-weight: 500; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; background: #0f1114; color: #f5f7fa; font-family: "TS", system-ui, sans-serif; }
  .card { width: 1200px; height: 630px; padding: 64px 72px; display: flex; flex-direction: column; border-top: 6px solid #3d6bff; }
  .brand { font-size: 30px; font-weight: 500; letter-spacing: -0.01em; }
  .kind { margin-top: 64px; font-size: 22px; font-weight: 500; letter-spacing: 0.14em; text-transform: uppercase; color: #8cb8ff; }
  h1 { margin-top: 18px; font-family: "SS4", Georgia, serif; font-weight: 500; font-size: 66px; line-height: 1.1; letter-spacing: -0.015em;
       display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; text-wrap: balance; }
  .foot { margin-top: auto; display: flex; justify-content: space-between; font-size: 24px; color: #a9b1bd; }
</style></head>
<body><div class="card">
  <div class="brand">slash.markets</div>
  <p class="kind">${esc(kind)}</p>
  <h1>${esc(title)}</h1>
  <div class="foot"><span>slash.markets/${esc(hub)}</span><span>Research and education only</span></div>
</div></body></html>`;

build({ SHOW_DRAFTS: "true" });

const articles = [];
for (const hub of Object.keys(HUBS)) {
  const dir = join(dist, hub);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".html"))) {
    const $ = load(readFileSync(join(dir, f), "utf8"));
    const title = $("h1").first().text().trim();
    if (title) articles.push({ hub, slug: f.replace(/\.html$/, ""), title, kind: HUBS[hub] });
  }
}
if (!articles.length) throw new Error("No article pages in dist/. Nothing to draw.");

const { server, origin } = await serve(dist);
const chrome = await browser();
try {
  const context = await chrome.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto(`${origin}/`);
  for (const a of articles) {
    await page.setContent(card(a, origin), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const outDir = join(root, "public/og", a.hub);
    mkdirSync(outDir, { recursive: true });
    const file = join(outDir, `${a.slug}.jpg`);
    await page.screenshot({ path: file, type: "jpeg", quality: 86 });
    console.log(`public/og/${a.hub}/${a.slug}.jpg  ${a.title}`);
  }
  await context.close();
} finally {
  await chrome.close();
  server.close();
}
console.log(`\n${articles.length} cards. Now run: npm run build`);
