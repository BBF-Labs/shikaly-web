/**
 * Playwright `globalSetup`: requests every static route once, in turn, so `next dev` has compiled it
 * before a test needs it.
 *
 * `next dev` compiles a route on its first request. Left to the tests, that compile lands inside
 * whichever test visits the route first — with two CI workers competing for the same cores it can
 * outlast a `page.goto` or the 5s `toHaveURL` after a login redirect, and the test fails for reasons
 * that have nothing to do with the behavior it checks. Doing it up front, one route at a time, takes
 * the compile out of the tests. Best effort: a route that errors or times out here is simply left for
 * the test to hit.
 */
const ROUTES = [
  "/",
  "/login",
  "/signup",
  "/verify",
  "/dashboard",
  "/portal",
];

const ROUTE_TIMEOUT_MS = 120_000;

export default async function warmRoutes(): Promise<void> {
  const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";
  for (const route of ROUTES) {
    try {
      await fetch(new URL(route, baseURL), { signal: AbortSignal.timeout(ROUTE_TIMEOUT_MS) });
    } catch {
      // Left for the test that needs it.
    }
  }
}
