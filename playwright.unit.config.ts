import { defineConfig } from "@playwright/test";

// Unit tests: plain TypeScript logic (zod schemas, endpoint helpers, error
// formatting). No browser, no dev server — these run in Node and should
// stay fast. Keep anything that needs a DOM or a rendered page out of here
// and in tests/e2e instead.
export default defineConfig({
  testDir: "./tests/unit",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
});
