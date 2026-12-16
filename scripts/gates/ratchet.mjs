// The warning ratchet (.claude/rules/quality-gates.md, "Warning ratchet"): each gate's warning count may not rise
// above quality/baseline.json. CI's production build turns it on (GATES_RATCHET=true); Netlify's builds and the
// morning build don't, so a page that ages past a warning can't stop a deploy.
//
// GATES_RATCHET=update rewrites the baseline from this build: run it after fixing warnings, and commit the lower
// counts in the same pull request.

/** Warnings per gate that rose above the baseline, and those that fell below it. A gate not listed counts as 0. */
export function compare(counts, baseline) {
  const rises = [];
  const drops = [];
  for (const [gate, count] of Object.entries(counts)) {
    const base = baseline[gate] ?? 0;
    if (count > base) rises.push({ gate, count, base });
    else if (count < base) drops.push({ gate, count, base });
  }
  return { rises, drops };
}

/** The baseline file's contents for these counts. */
export function baselineFile(counts) {
  return (
    JSON.stringify(
      {
        about:
          "Warnings per gate in the production build. CI fails if a count rises (scripts/gates/ratchet.mjs). After fixing warnings, run GATES_RATCHET=update npm run build and commit the lower counts.",
        warnings: counts,
      },
      null,
      2,
    ) + "\n"
  );
}
