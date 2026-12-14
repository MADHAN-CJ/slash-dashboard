// Browser checks (npm run test:e2e; .claude/rules/quality-gates.md, "CI"). They test the build in dist/, served by
// `astro preview` the way Netlify serves it (clean URLs). Build first: `npm run build`, or
// `SHOW_DRAFTS=true npm run build` to include drafts, as CI does.
import { defineConfig } from "@playwright/test";

const PORT = 4321;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.e2e.ts", // not *.spec.ts or *.test.ts, which Vitest (npm run test) would pick up
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  // Google Chrome as installed, like the image scripts (scripts/images/lib.mjs): GitHub's runners ship with it, so
  // nothing extra is downloaded. Set PW_BUNDLED=1 to use Playwright's own Chromium (`npx playwright install chromium`).
  use: { baseURL: `http://localhost:${PORT}`, browserName: "chromium", channel: process.env.PW_BUNDLED ? undefined : "chrome" },
  // The three widths every page is checked at (CLAUDE.md, hard rule 9).
  projects: [
    { name: "1440", use: { viewport: { width: 1440, height: 900 } } },
    { name: "390", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } },
    { name: "320", use: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  ],
  webServer: {
    // --ignore-lock keeps the server in the foreground: Astro 7 sends `astro preview` to the background when it
    // detects an AI agent, and Playwright would lose track of it.
    command: `npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
  },
});
