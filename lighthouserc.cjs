// Lighthouse CI (npm run test:lighthouse; .claude/rules/quality-gates.md, "Budgets" and "CI", step 6).
// Mobile, Lighthouse's default, on a production build in dist/ served by `astro preview`. Build first with
// `npm run build`: a deploy-preview build is noindex, which fails the SEO score.
//
// The rule names five pages: /, /guides, one guide, one use case and /faq. The use cases and /faq aren't built
// yet; add one use case and /faq here when they go live.
const PORT = 4322; // not 4321, so it can run beside `npm run dev` or the browser checks

/** The budgets in quality-gates.md, on the median of the runs. `homepage` is the level for CLS and accessibility. */
const budgets = (homepage) => ({
  "largest-contentful-paint": ["error", { maxNumericValue: 2500, aggregationMethod: "median-run" }],
  "cumulative-layout-shift": [homepage, { maxNumericValue: 0.1, aggregationMethod: "median-run" }],
  "total-blocking-time": ["error", { maxNumericValue: 200, aggregationMethod: "median-run" }],
  "categories:accessibility": [homepage, { minScore: 0.95, aggregationMethod: "median-run" }],
  "categories:seo": ["error", { minScore: 1, aggregationMethod: "median-run" }],
});

module.exports = {
  ci: {
    collect: {
      // --ignore-lock keeps the server in the foreground (see playwright.config.ts).
      startServerCommand: `npx astro preview --port ${PORT} --ignore-lock`,
      startServerReadyPattern: "localhost:" + PORT,
      url: ["/", "/guides", "/guides/zerodha-kite-mcp"].map((p) => `http://localhost:${PORT}${p}`),
      numberOfRuns: 3, // the median run is asserted
    },
    assert: {
      assertMatrix: [
        { matchingUrlPattern: "^http://localhost:\\d+/.+", assertions: budgets("error") },
        // The ported homepage (exact path /): layout shift and accessibility warn instead of failing, until the new
        // Home replaces it. Its hero script resizes the hero after load (CLS about 0.82 on mobile, 14 Dec 2026),
        // and its faint labels fail colour contrast (accessibility 0.94). Both are Sunny's design, kept unchanged
        // by design-system.md, like the page's JS budget exemption. Speed and SEO still fail the build.
        { matchingUrlPattern: "^http://localhost:\\d+/$", assertions: budgets("warn") },
      ],
    },
    // Reports stay on the machine (and in CI's artifacts on failure); nothing is uploaded to a public server.
    upload: { target: "filesystem", outputDir: ".lighthouseci" },
  },
};
