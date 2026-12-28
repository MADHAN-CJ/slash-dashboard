// budgets gate (.claude/rules/quality-gates.md, "Budgets"): what each built page makes a visitor download, first-party
// code only. Third-party scripts such as Google Analytics don't count. Lighthouse CI checks the speed budgets.
//
// - JavaScript, gzipped: inline scripts a browser runs, plus our script files and every module they import.
// - CSS, gzipped: our stylesheets plus inline <style> blocks.
// - HTML: the page's own file, raw.
// - Images: no image file in dist/ over 200 KB.
import { gzipSync } from "node:zlib";
import { posix } from "node:path";

const KB = 1024;
export const BUDGETS = { js: 15 * KB, jsTools: 60 * KB, css: 30 * KB, html: 150 * KB, image: 200 * KB };

// Pages whose JavaScript isn't counted, each with its reason (quality-gates.md, "Exceptions").
export const JS_EXEMPT = new Map([["/", "the homepage's animated demos (scripts/port-home-v3.mjs)"]]);
// Pages with their own CSS budget, each with its reason.
export const CSS_BUDGET = new Map([["/", { max: 55 * KB, reason: "the homepage's eleven animated sections, ported as designed" }]]);

const RUNS = new Set(["", "text/javascript", "application/javascript", "module"]);
const IMAGE = /\.(png|jpe?g|webp|avif|gif|svg|ico)$/i;
// Static and dynamic imports of relative or root paths: import x from "./a.js", import "./a.js", import("./a.js").
const IMPORTS = /(?:\bimport\s*(?:[\w*{}\s,$]+\s*from\s*)?|\bimport\s*\(\s*)["'`]((?:\.{1,2}\/|\/)[^"'`]+)["'`]/g;

const kb = (bytes) => `${(bytes / KB).toFixed(1)} KB`;
const gz = (buf) => gzipSync(buf).length;

// A same-site URL in a page as a dist/ file path ("/_astro/a.js" is "_astro/a.js"), or null for other sites.
function localFile(ref, fromPath, site) {
  if (!ref) return null;
  let u;
  try {
    u = new URL(ref, new URL(fromPath, site));
  } catch {
    return null;
  }
  if (u.origin !== new URL(site).origin) return null;
  return decodeURIComponent(u.pathname).replace(/^\//, "");
}

// A script file and every module it imports, each once (a page that loads two chunks sharing a third pays once).
function scriptFiles(entry, read, seen) {
  if (seen.has(entry)) return;
  const buf = read(entry);
  if (!buf) return;
  seen.set(entry, buf);
  for (const m of buf.toString("utf8").matchAll(IMPORTS)) {
    const next = m[1].startsWith("/") ? m[1].slice(1) : posix.normalize(posix.join(posix.dirname(entry), m[1]));
    scriptFiles(next.split(/[?#]/)[0], read, seen);
  }
}

/** What one page costs: gzipped JS and CSS, raw HTML, and the biggest files behind each. */
export function measure(page, ctx) {
  const { $ } = page;
  const read = ctx.readDist ?? (() => null);
  let js = 0;
  let css = 0;
  const files = new Map();
  $("script").each((_, el) => {
    const type = ($(el).attr("type") ?? "").trim().toLowerCase();
    if (!RUNS.has(type)) return;
    const src = $(el).attr("src");
    if (src === undefined) js += gz(Buffer.from($(el).text(), "utf8"));
    else {
      const f = localFile(src, page.path, ctx.site);
      if (f) scriptFiles(f.split(/[?#]/)[0], read, files);
    }
  });
  const scripts = [...files].map(([file, buf]) => ({ file, size: gz(buf) }));
  js += scripts.reduce((n, s) => n + s.size, 0);

  const sheets = [];
  $('link[rel~="stylesheet"]').each((_, el) => {
    const f = localFile($(el).attr("href"), page.path, ctx.site)?.split(/[?#]/)[0];
    const buf = f && read(f);
    if (buf) sheets.push({ file: f, size: gz(buf) });
  });
  $("style").each((_, el) => (css += gz(Buffer.from($(el).text(), "utf8"))));
  css += sheets.reduce((n, s) => n + s.size, 0);

  const biggest = (list) => list.sort((a, b) => b.size - a.size)[0];
  return { js, css, html: Buffer.byteLength(page.html, "utf8"), biggestScript: biggest(scripts), biggestSheet: biggest(sheets) };
}

export default function budgets(ctx) {
  const errors = [];
  for (const page of ctx.pages) {
    const m = measure(page, ctx);
    const tools = page.path === "/tools" || page.path.startsWith("/tools/");
    const jsBudget = tools ? BUDGETS.jsTools : BUDGETS.js;
    if (!JS_EXEMPT.has(page.path) && m.js > jsBudget) {
      const big = m.biggestScript ? ` (largest file: /${m.biggestScript.file}, ${kb(m.biggestScript.size)})` : "";
      errors.push(`${page.path}: JavaScript is ${kb(m.js)} gzipped, over the ${kb(jsBudget)} budget${big}`);
    }
    const cssBudget = CSS_BUDGET.get(page.path)?.max ?? BUDGETS.css;
    if (m.css > cssBudget) {
      const big = m.biggestSheet ? ` (largest file: /${m.biggestSheet.file}, ${kb(m.biggestSheet.size)})` : "";
      errors.push(`${page.path}: CSS is ${kb(m.css)} gzipped, over the ${kb(cssBudget)} budget${big}`);
    }
    if (m.html > BUDGETS.html) errors.push(`${page.path}: the HTML is ${kb(m.html)}, over the ${kb(BUDGETS.html)} budget`);
  }
  for (const file of [...(ctx.files ?? [])].filter((f) => IMAGE.test(f)).sort()) {
    const buf = (ctx.readDist ?? (() => null))(file);
    if (buf && buf.length > BUDGETS.image)
      errors.push(`/${file}: image is ${kb(buf.length)}, over the ${kb(BUDGETS.image)} budget (compress it, or resize it)`);
  }
  return { errors, warnings: [] };
}
