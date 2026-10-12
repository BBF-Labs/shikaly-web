import { defineConfig } from "@playwright/test";

// Architecture/boundary checks: plain Node/fs scans of the file tree, no
// browser, no dev server — enforcing the rules in .ai/rules/*.md rather than
// runtime behavior. Kept separate from the unit config so a naming/structure
// violation reads distinctly from a broken schema or store action.
export default defineConfig({
  testDir: "./tests/architecture",
  testMatch: /\.tests\.ts$/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
});
