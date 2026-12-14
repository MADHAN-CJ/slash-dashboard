// Every built page, at 1440, 390 and 320 px (one Playwright project per width): no sideways scrolling, no console
// errors, and no serious or critical accessibility violations (axe). .claude/rules/quality-gates.md, "CI", step 5.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { builtPages } from "./site";

/**
 * axe rules switched off on a page, each with its reason (.claude/rules/quality-gates.md, "Exceptions").
 * Remove an entry once the page is fixed.
 */
const AXE_EXCEPTIONS: Record<string, { rules: string[]; reason: string }> = {
  "/": {
    rules: ["color-contrast"],
    reason:
      "The ported homepage's faint labels and inactive tabs (e.g. #bidbrk, .opt, .lab2) fall below 4.5:1. " +
      "They are Sunny's design; the new Home replaces the page, like its JS budget exemption.",
  },
};

/** Elements whose right edge passes the viewport: what to fix when a page scrolls sideways. */
async function overflow(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const width = doc.clientWidth;
    if (doc.scrollWidth <= width) return null;
    const culprits: string[] = [];
    for (const el of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > width + 1 && culprits.length < 5) {
        const id = el.id ? `#${el.id}` : "";
        const cls = typeof el.className === "string" && el.className ? `.${el.className.trim().split(/\s+/).join(".")}` : "";
        culprits.push(`${el.tagName.toLowerCase()}${id}${cls} (right edge ${Math.round(r.right)}px)`);
      }
    }
    return { scrollWidth: doc.scrollWidth, width, culprits };
  });
}

for (const path of builtPages()) {
  test(path, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));

    const res = await page.goto(path, { waitUntil: "networkidle" });
    expect(res?.status(), `${path} should load`).toBeLessThan(400);

    expect(await overflow(page), `${path} scrolls sideways`).toBeNull();

    const axe = await new AxeBuilder({ page }).disableRules(AXE_EXCEPTIONS[path]?.rules ?? []).analyze();
    const serious = axe.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id} (${v.impact}): ${v.help}. ${v.nodes.length} element(s), first: ${v.nodes[0]?.target.join(" ")}`);
    expect(serious, `${path} has serious or critical axe violations`).toEqual([]);

    expect(errors, `${path} logged console errors`).toEqual([]);
  });
}
