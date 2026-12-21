// production-only gate: a production build ships no drafts and no placeholders (.claude/rules/quality-gates.md).
// No page carries the draft marker, no page the registry calls "draft" was built, and no page shows a
// placeholder (an element with data-needs, from src/components/site/Needs.astro: a fact or capture the
// slash.markets team still has to give). Deploy previews (SHOW_DRAFTS=true) show drafts and placeholders on
// purpose, so there the gate only lists the placeholders, as warnings.
import { isDraftPage } from "./lib.mjs";

const needsCount = ($) => $("[data-needs]").length;

export default function productionOnly(ctx) {
  const errors = [];
  const warnings = [];
  if (ctx.showDrafts) {
    for (const page of ctx.pages) {
      const n = needsCount(page.$);
      if (n) warnings.push(`${page.path}: ${n} placeholder${n === 1 ? "" : "s"} to fill before it can go live`);
    }
    return { errors, warnings };
  }
  const registry = new Map(ctx.registry.map((e) => [e.path, e]));
  for (const page of ctx.pages) {
    if (isDraftPage(page.$)) errors.push(`${page.path}: a draft is in the production build`);
    if (registry.get(page.path)?.status === "draft")
      errors.push(`${page.path}: the registry says "draft", but the page is in the production build`);
    const n = needsCount(page.$);
    if (n) errors.push(`${page.path}: ${n} placeholder${n === 1 ? "" : "s"} (data-needs) in the production build`);
  }
  return { errors, warnings };
}
