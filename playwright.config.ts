import { defineConfig, devices } from "@playwright/test";

// End-to-end tests: exercise real pages in a real browser against a running
// dev server. Network calls to the backend are mocked per-test with
// page.route(), so this never needs a live backend.
export default defineConfig({
  testDir: "./tests/e2e",
  // Compiles each route once before any test runs — see the file's own comment.
  globalSetup: "./tests/e2e/support/warm-routes.ts",
  // Headroom for what warming can't cover (a chunk a test is the first to load, CI cores shared by
  // two workers): the defaults are 30s per test and 5s per assertion.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  // Was serial (fullyParallel: false, workers: 1) to avoid flakiness, but
  // that made the suite too slow. Every test here mocks the network per-test
  // via page.route() and gets its own isolated browser context, so there's
  // no real shared state forcing serial execution — the flakiness seen
  // under workers: 1 (timing-sensitive fake-clock/redirect tests, retried
  // and passing) was resource contention on the CI runner, not a
  // parallelism bug. Capped at 2 workers in CI (typical shared-runner core
  // count) rather than fully unbounded, to keep that contention in check;
  // full auto-detected parallelism locally.
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // The HTML reporter auto-opens a browser tab after the run when not in
  // CI — useful as an artifact in CI, an unwanted interruption locally.
  reporter: process.env.CI ? "html" : "list",
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // Port 3001 avoids clashing with a local Docker web on :3000
    // (reuseExistingServer would otherwise hit stale/bound containers).
    command: "npm run dev -- --port 3000",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_BASE_URL:
        process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api",
      NEXT_PUBLIC_SITE_URL:
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001",
    },
  },
});
