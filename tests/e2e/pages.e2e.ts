// Every built page, at 1440, 390 and 320 px (one Playwright project per width): no sideways scrolling, no console
// errors, no serious or critical accessibility violations (axe), and nothing the Content Security Policy in
// dist/_headers would block (src/lib/csp.ts). .claude/rules/quality-gates.md, "CI", step 5.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { builtPages, builtPolicy } from "./site";

const CSP = builtPolicy();

// The build must write the enforced policy: without it, every page below would skip the CSP check.
test("dist/_headers enforces the Content Security Policy", () => {
  expect(CSP?.header, "no Content-Security-Policy in dist/_headers (src/lib/csp.ts)").toBe("content-security-policy");
});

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
  test(path, async ({ page, baseURL }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));

    // Serve each page with the policy Netlify will send (astro preview doesn't read _headers), and record what it
    // blocks. The policy is enforced, so the rest of the checks see the page exactly as visitors do.
    if (CSP) {
      await page.route(
        (url) => url.origin === new URL(baseURL!).origin,
        async (route) => {
          if (route.request().resourceType() !== "document") return route.continue();
          const res = await route.fetch();
          await route.fulfill({ response: res, headers: { ...res.headers(), [CSP.header]: CSP.value } });
        },
      );
      await page.addInitScript(() => {
        const seen: string[] = ((window as unknown as { __csp: string[] }).__csp = []);
        document.addEventListener("securitypolicyviolation", (e) =>
          seen.push(`${e.effectiveDirective} blocks ${e.blockedURI || "inline code"} (${e.sourceFile || "page"}:${e.lineNumber})`),
        );
      });
    }

    const res = await page.goto(path, { waitUntil: "networkidle" });
    expect(res?.status(), `${path} should load`).toBeLessThan(400);

    expect(await overflow(page), `${path} scrolls sideways`).toBeNull();

    const axe = await new AxeBuilder({ page }).disableRules(AXE_EXCEPTIONS[path]?.rules ?? []).analyze();
    const serious = axe.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => `${v.id} (${v.impact}): ${v.help}. ${v.nodes.length} element(s), first: ${v.nodes[0]?.target.join(" ")}`);
    expect(serious, `${path} has serious or critical axe violations`).toEqual([]);

    if (CSP) {
      const csp = await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
      expect(csp, `${path} breaks the Content Security Policy`).toEqual([]);
    }

    expect(errors, `${path} logged console errors`).toEqual([]);
  });
}
