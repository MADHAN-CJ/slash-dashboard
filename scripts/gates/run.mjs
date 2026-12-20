// Runs every build gate on dist/ after `astro build` (npm run build). Any error fails the build.
// See .claude/rules/quality-gates.md. Node 24 imports the TypeScript registry and site config directly.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PAGES } from "../../src/data/pages.ts";
import { SITE } from "../../src/config/site.ts";
import { ARTICLE_HUBS, PAGE_COLLECTIONS, fileToPath, frontmatter, listFiles, load, parseRedirects } from "./lib.mjs";
import urls from "./urls.mjs";
import meta from "./meta.mjs";
import schema from "./schema.mjs";
import sitemap from "./sitemap.mjs";
import style from "./style.mjs";
import compliance from "./compliance.mjs";
import complianceWords from "./compliance-words.mjs";
import facts from "./facts.mjs";
import freshness from "./freshness.mjs";
import productionOnly from "./production-only.mjs";
import budgets from "./budgets.mjs";
import { baselineFile, compare } from "./ratchet.mjs";

const GATES = {
  urls,
  meta,
  schema,
  sitemap,
  style,
  compliance,
  "compliance-words": complianceWords,
  facts,
  freshness,
  budgets,
  "production-only": productionOnly,
};
const TEXT = /\.(astro|ts|mts|js|mjs|md|mdx|json|ya?ml|css|html|txt)$/;

const dist = process.argv[2] ?? "dist";
const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : null);
if (!existsSync(dist)) {
  console.error(`gates: ${dist}/ does not exist. Run astro build first.`);
  process.exit(1);
}

const files = listFiles(dist);
// Files in public/ are served as-is (/brand/, /brand-guidelines/): they are not built pages.
const asIs = new Set(listFiles("public"));
const pages = files
  .filter((f) => f.endsWith(".html") && !asIs.has(f))
  .map((file) => {
    const html = readFileSync(`${dist}/${file}`, "utf8");
    return { file, path: fileToPath(file), html, $: load(html) };
  });

// Article entries by URL, with the frontmatter fields the meta gate compares (slug = file name).
const entries = new Map();
for (const c of ARTICLE_HUBS) {
  for (const f of listFiles(`src/content/${c}`).filter((f) => /\.mdx?$/.test(f))) {
    const file = `src/content/${c}/${f}`;
    entries.set(`/${c}/${f.replace(/\.mdx?$/, "")}`, {
      file,
      ...frontmatter(readFileSync(file, "utf8"), ["title", "seoTitle", "description", "answer"]),
    });
  }
}

const ctx = {
  site: SITE.url,
  showDrafts: process.env.SHOW_DRAFTS === "true",
  registry: PAGES,
  collectionRoutes: [...ARTICLE_HUBS, ...PAGE_COLLECTIONS].map((c) => `/${c}/`),
  entries,
  facts: JSON.parse(readFileSync("src/data/facts.json", "utf8")),
  brandNames: [SITE.name],
  now: new Date(),
  pages,
  files: new Set(files),
  readDist: (f) => (existsSync(`${dist}/${f}`) ? readFileSync(`${dist}/${f}`) : null),
  redirects: parseRedirects(read(`${dist}/_redirects`) ?? ""),
  sitemap: read(`${dist}/sitemap.xml`),
  llms: read(`${dist}/llms.txt`),
  rss: read(`${dist}/rss.xml`),
  src: listFiles("src")
    .filter((f) => TEXT.test(f))
    .map((f) => ({ file: `src/${f}`, text: readFileSync(`src/${f}`, "utf8") })),
  styleExclude: [],
  allow: JSON.parse(read("compliance/allow.json") ?? "[]"),
};

console.log(`\ngates: ${pages.length} pages in ${dist}/ (${ctx.showDrafts ? "deploy preview: drafts shown" : "production"})`);
let failed = 0;
const counts = {};
for (const [name, gate] of Object.entries(GATES)) {
  const { errors, warnings } = gate(ctx);
  console.log(`  ${errors.length ? "✗" : "✓"} ${name.padEnd(16)} ${errors.length} errors, ${warnings.length} warnings`);
  for (const e of errors) console.log(`      error: ${e}`);
  for (const w of warnings) console.log(`      warning: ${w}`);
  failed += errors.length;
  counts[name] = warnings.length;
}

// The warning ratchet (ratchet.mjs): on in CI's production build only.
const BASELINE = "quality/baseline.json";
const mode = process.env.GATES_RATCHET;
if (mode === "update") {
  mkdirSync("quality", { recursive: true });
  writeFileSync(BASELINE, baselineFile(counts));
  console.log(`ratchet: wrote ${BASELINE}.`);
} else if (mode === "true") {
  const baseline = JSON.parse(read(BASELINE) ?? "{}").warnings ?? {};
  const { rises, drops } = compare(counts, baseline);
  for (const r of rises)
    console.log(`  ✗ ratchet: ${r.gate} has ${r.count} warning(s), up from ${r.base} in ${BASELINE}. Fix the new one(s) above.`);
  for (const d of drops)
    console.log(
      `  ratchet: ${d.gate} is down to ${d.count} from ${d.base}. Lower ${BASELINE} in this pull request (GATES_RATCHET=update npm run build).`,
    );
  if (!rises.length) console.log("  ✓ ratchet: no gate has more warnings than the baseline.");
  failed += rises.length;
}

if (failed) {
  console.error(`\ngates: ${failed} errors. The build fails.`);
  process.exit(1);
}
console.log("gates: all passed.\n");
