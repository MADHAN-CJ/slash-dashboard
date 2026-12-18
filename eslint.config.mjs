// ESLint (npm run lint; .claude/rules/quality-gates.md, "CI", step 2): JavaScript's and typescript-eslint's
// recommended rules, plus eslint-plugin-astro's for .astro files. Formatting is Prettier's job, not ESLint's.
import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    // Built output, generated types, and files served or kept as-is: the homepage port's legacy scripts in public/,
    // the old homepage in design/legacy-v1/ (not deployed) and the waitlist's Apps Script backend.
    ignores: ["dist/", ".astro/", "node_modules/", ".lighthouseci/", "test-results/", "playwright-report/", "public/", "design/", "ops/"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions: { globals: { ...globals.node } },
    rules: {
      // `_name` marks a parameter or variable that is unused on purpose.
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none" }],
    },
  },
  {
    // Scripts in .astro files run in the browser.
    files: ["**/*.astro", "**/*.astro/*.js", "**/*.astro/*.ts"],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    // The image scripts draw in Chrome: the callbacks they pass to page.evaluate() run in the page.
    files: ["scripts/images/**"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // Google's gtag snippet pushes the `arguments` object itself, which gtag.js expects; a rest array breaks it.
    files: ["src/components/seo/Seo.astro", "src/components/seo/Seo.astro/**"],
    rules: { "prefer-rest-params": "off" },
  },
  {
    // Lighthouse CI reads a CommonJS config.
    files: ["**/*.cjs"],
    languageOptions: { sourceType: "commonjs" },
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
);
