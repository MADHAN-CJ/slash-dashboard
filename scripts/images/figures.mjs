// Makes the PNG twins for article figures (src/lib/figures.ts). Run it after adding or changing a figure, and
// commit what it writes; the Netlify build never runs it.
//
//   npm run figures
//
// 1. Builds the site with FIGURE_RASTER=1 and SHOW_DRAFTS=true, so every figure, drafts included, draws as HTML.
// 2. Serves dist/ and screenshots each [data-figure-shot] at 2x: in a 1280 px window, where the article column
//    is 672 px, and in a 390 px phone window.
// 3. Writes src/assets/figures/<id>.png and <id>-phone.png, warns about any file over 200 KB, deletes PNGs whose
//    figure no longer exists, and writes figures.json: the text hash the build checks, plus the number, title,
//    caption and words that go into the page's JSON-LD.
// 4. Run `npm run build` afterwards: dist/ still holds the drawing build.
//
// Chrome: set CHROME_PATH, or it uses Google Chrome on macOS, else Playwright's own Chromium.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import { browser, build, dist, root, serve } from "./lib.mjs";

const sharp = createRequire(import.meta.url)("sharp");
const OUT = join(root, "src/assets/figures");
const MAX_BYTES = 200 * 1024;
// The same hash as figureHash() in src/lib/figures.ts.
const hash = (alt) => createHash("sha1").update(alt).digest("hex").slice(0, 12);
const VIEWS = [
  { name: "desktop", viewport: { width: 1280, height: 900 }, suffix: "" },
  { name: "phone", viewport: { width: 390, height: 844 }, suffix: "-phone" },
];

build({ FIGURE_RASTER: "1", SHOW_DRAFTS: "true" });

const pages = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".html") && readFileSync(p, "utf8").includes("data-figure-shot")) {
      pages.push(
        `/${relative(dist, p)
          .replace(/\.html$/, "")
          .replace(/(^|\/)index$/, "")}`,
      );
    }
  }
};
walk(dist);
if (!pages.length) throw new Error("No page has a figure with an id. Nothing to capture.");

mkdirSync(OUT, { recursive: true });
const records = {};
const { server, origin } = await serve(dist);
const chrome = await browser();
try {
  for (const view of VIEWS) {
    const context = await chrome.newContext({
      viewport: view.viewport,
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
      colorScheme: "dark",
    });
    const page = await context.newPage();
    for (const path of pages) {
      await page.goto(origin + path, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      for (const el of await page.$$("[data-figure-shot]")) {
        const f = await el.evaluate((n) => ({
          id: n.dataset.figureShot,
          n: Number(n.dataset.figureN),
          title: n.dataset.figureTitle,
          caption: n.dataset.figureCaption,
          alt: n.dataset.figureAlt ?? "",
        }));
        if (!f.alt) throw new Error(`${path}: figure "${f.id}" has no alt text`);
        if (records[f.id] && records[f.id].page !== path)
          throw new Error(`Figure id "${f.id}" is used on ${records[f.id].page} and ${path}`);
        records[f.id] = { hash: hash(f.alt), n: f.n, title: f.title, caption: f.caption, alt: f.alt, page: path };
        const shot = await el.screenshot({ animations: "disabled" });
        const png = await sharp(shot).png({ palette: true, quality: 92, effort: 10, compressionLevel: 9 }).toBuffer();
        writeFileSync(join(OUT, `${f.id}${view.suffix}.png`), png);
        const kb = Math.round(png.length / 1024);
        console.log(`${view.name.padEnd(7)} ${`${f.id}${view.suffix}.png`.padEnd(40)} ${kb} KB`);
        if (png.length > MAX_BYTES) console.warn(`  over the 200 KB image budget (quality-gates.md): ${f.id}${view.suffix}.png`);
      }
    }
    await context.close();
  }
} finally {
  await chrome.close();
  server.close();
}

// PNGs whose figure is gone.
for (const file of readdirSync(OUT).filter((f) => f.endsWith(".png"))) {
  const id = file.replace(/(-phone)?\.png$/, "");
  if (!records[id]) {
    rmSync(join(OUT, file));
    console.log(`removed ${file}: no figure has this id any more`);
  }
}

const sorted = Object.fromEntries(
  Object.keys(records)
    .sort()
    .map((k) => [k, records[k]]),
);
writeFileSync(join(OUT, "figures.json"), `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`\n${Object.keys(records).length} figures on ${pages.length} pages. Now run: npm run build`);
