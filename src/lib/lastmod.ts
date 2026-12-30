// Last-modified dates for the sitemap's pages that have no date of their own in frontmatter (.claude/rules/seo-aeo.md).
// The date is the day, in India, that the last commit changing the page's own source files reached this branch
// (`git log --first-parent`, so a pull request counts from its merge: the day the live page changed).
// Never the build date: without git, or in a shallow clone (where the oldest commit would stand in for older
// changes), the page gets no date at all. Netlify clones the full history, so production has it.
// Plain functions with no Astro imports.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

let fullHistory: boolean | undefined;
const hasFullHistory = () =>
  (fullHistory ??= (() => {
    const r = spawnSync("git", ["rev-parse", "--is-shallow-repository"], { encoding: "utf8" });
    return r.status === 0 && r.stdout.trim() === "false";
  })());

// en-CA writes dates as YYYY-MM-DD.
const indiaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

/** The date of the last commit on this branch that changed any of these files, as midnight UTC like frontmatter dates. */
export function lastCommitDate(files: string[]): Date | undefined {
  const paths = files.filter((f) => existsSync(f));
  if (!paths.length || !hasFullHistory()) return undefined;
  const r = spawnSync("git", ["log", "-1", "--first-parent", "--format=%ct", "--", ...paths], { encoding: "utf8" });
  const seconds = Number(r.stdout.trim());
  if (r.status !== 0 || !seconds) return undefined;
  return new Date(`${indiaDay.format(new Date(seconds * 1000))}T00:00:00Z`);
}

/** The latest of these dates, ignoring missing ones. */
export function latest(...dates: (Date | undefined)[]): Date | undefined {
  const known = dates.filter((d): d is Date => d instanceof Date);
  return known.length ? new Date(Math.max(...known.map(Number))) : undefined;
}

/** A registry page's own source: its .astro file under src/pages (/x is x.astro or x/index.astro). */
export const pageFiles = (path: string) => {
  const base = path === "/" ? "index" : path.slice(1);
  return [`src/pages/${base}.astro`, `src/pages/${base}/index.astro`];
};
