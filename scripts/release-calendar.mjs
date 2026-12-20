// npm run build:calendar: the production build and its gates, run as of today and as of every release date
// still ahead (each distinct `publishedAt` of a signed-off article). It proves that each scheduled morning build
// will pass, before the articles merge: for example, that no live page links to an article that isn't out yet.
// CI runs it on every pull request (.claude/rules/quality-gates.md). dist/ ends up holding the last date's build.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { releaseDate } from "../src/lib/release.ts";

const COLLECTIONS = ["guides", "best", "rules", "compare"];
const today = releaseDate(process.env.RELEASE_DATE);

// Signed-off articles and their release dates, read from the frontmatter.
const signed = [];
for (const c of COLLECTIONS) {
  const dir = `src/content/${c}`;
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => /\.mdx?$/.test(x))) {
    const block = readFileSync(`${dir}/${f}`, "utf8").match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
    const draft = block.match(/^draft:\s*(true|false)\s*$/m)?.[1] !== "false";
    const date = block.match(/^publishedAt:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1];
    if (!draft && date) signed.push({ path: `/${c}/${f.replace(/\.mdx?$/, "")}`, date });
  }
}

const ahead = [...new Set(signed.map((s) => s.date).filter((d) => d > today))].sort();
const dates = [today, ...ahead];
console.log(
  ahead.length
    ? `Release calendar: today (${today}) and ${ahead.length} release date(s) ahead.`
    : `Release calendar: today (${today}). No release dates ahead.`,
);

let failed = 0;
for (const date of dates) {
  const out = spawnSync("npm", ["run", "build"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, RELEASE_DATE: date, SHOW_DRAFTS: "false" },
  });
  const goingLive = signed.filter((s) => s.date === date).map((s) => s.path);
  const label = `${date}${date === today ? " (today)" : ""}`;
  if (out.status === 0) {
    console.log(`  ✓ ${label}${goingLive.length ? `: ${goingLive.join(", ")}` : ""}`);
  } else {
    failed++;
    console.log(`  ✗ ${label}${goingLive.length ? `: ${goingLive.join(", ")}` : ""}`);
    const log = `${out.stdout ?? ""}${out.stderr ?? ""}`.split("\n").filter((l) => /error|✗|failed/i.test(l));
    for (const line of log.slice(0, 20)) console.log(`      ${line.trim()}`);
  }
}
if (failed) {
  console.error(`\nbuild:calendar: the build fails on ${failed} release date(s). Fix them before merging.`);
  process.exit(1);
}
console.log(`build:calendar: every release date builds. dist/ holds the build as of ${dates.at(-1)}.`);
