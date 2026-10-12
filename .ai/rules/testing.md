# Testing

## Requirements for every change

- Cover the behavior you changed with a test in whichever suite actually exercises it — pure
  logic (a schema, a mapper, a store action) gets a unit test; a user-facing flow gets an e2e spec.
  Test the changed behavior and its important failure modes; don't pad the change with tests for
  things it didn't touch.
- Run the affected tests locally and confirm they pass before committing — `npm run test:unit`,
  `npm run test:e2e`, `npm run test:architecture`, or `npm run test` for all three (the full list
  of checks is in `tooling.md`).
- A change shouldn't break an existing test as a side effect. See `changes.md` for what actually
  warrants changing an existing test versus what doesn't, and how to handle it when it's
  warranted — don't delete, skip, or loosen a test just to make the suite green again.

## Linting counts as a test

`npm run lint` (ESLint) isn't a separate concern from the rest of this file — it's a fast,
deterministic check on the code itself, same as a unit test is a fast, deterministic check on
behavior. It catches a class of bugs (unused variables that mask a missed wire-up, hook dependency
mistakes, unreachable code) before anything is even run, and it's the first thing CI checks (see
`ci.md`) — a lint failure fails the build before `build`/`test` even start, exactly like a broken
type would. Run `npm run lint` locally and confirm it's clean before committing, same discipline as
the test suites above.

## Unit vs. e2e

Both suites run on Playwright Test, but as two separate configs/projects — don't mix them.

- **`tests/unit/`** (`playwright.unit.config.ts`) — plain TypeScript logic, no browser: schemas,
  error mapping, endpoint catalogs, store actions, storage helpers. Run with `npm run test:unit`.
- **`tests/e2e/`** (`playwright.config.ts`) — real pages in a real browser, against a real `next
  dev` server that Playwright starts itself. The backend is never live: every network call is
  mocked per-test with `page.route()`. Run with `npm run test:e2e`.
- **`tests/architecture/`** (`playwright.architecture.config.ts`) — static checks over the source
  tree, no browser: no component calls a query, mutation or route action hook, reads the auth/scope
  store, touches the query cache or calls `useRouter` (pages own all of that, no allowlist),
  `app/` holds only route files, no component calls `setFilterValue`, flat
  `hooks/`/`services/`/`lib/`, every dashboard route declares `noindex` in its page or layout, `cn` comes
  from `@/lib/utils`, a folder with an `index.ts` barrel is imported through it from outside the
  folder (`naming.md`, "Imports"), and only the mock-backed pages import `@/mock`. Run
  with `npm run test:architecture`.
- A file that needs a DOM or a rendered page belongs in `tests/e2e/`, not `tests/unit/` — the unit
  config has no browser project configured, so anything requiring `page` there won't run
  meaningfully.

**Gotcha: reaching an authenticated dashboard route in a test means mocking `GET
/v1/me/authorities` too, not just whatever endpoint issued the tokens.** `app/(dashboard)/layout.tsx`
fires `useAuthoritiesQuery` (for the header's role label) the instant `isAuthenticated` flips true —
which is immediately after any login/MFA-verify test sets a fake `access_token`/`refresh_token` via
its own `page.route()` mock. Left unmocked, that request hits the real backend with the fake bearer,
gets a real 401, the equally-fake refresh token fails the same way, and `utils/axios.ts`'s response
interceptor does a hard `window.location.replace("/auth/login?expired=1")` — a real navigation that
wins the race against the SPA's own `router.push("/executive")`, landing the test back on
`/auth/login` well after the assertion's 5s timeout starts. This flakes rather than fails outright —
it depends on the test environment actually reaching the real backend fast enough for the 401
round-trip to land before Playwright's assertion times out, so it can pass locally/offline and fail
in CI (or vice versa). `tests/e2e/support/dashboard-auth.ts` exports `mockAuthoritiesEndpoint`
(for a spec whose own login/MFA mock sets the tokens — see `login.spec.ts`/`mfa.spec.ts`) and
`signInForDashboard` (which additionally seeds `localStorage` directly, skipping the login UI
entirely — see any spec under "Dashboard component coverage" below). Any test whose flow ends by
asserting a `/executive` (or other dashboard) URL needs one of these. The layout also reads `GET /v1/me/profile` for the
header's name; `mockDashboardSummaryEndpoints` mocks it (`DEFAULT_PROFILE`, "Akua Owusu"), so a spec
that finds the header by name looks for that.

**Gotcha: `next dev` compiles a route on its first request, and that compile counts against
whichever test asks first.** With two CI workers sharing the cores it can outlast `page.goto`'s 30s or
the 5s `toHaveURL` after a login redirect, so a test fails (or flakes) on timing, not behavior — and
more so as routes are added. `tests/e2e/support/warm-routes.ts` (the config's `globalSetup`) requests
every static route once, in turn, before the run, and `playwright.config.ts` gives tests 60s and
assertions 10s. A new static route goes in the warm-up list; don't paper over a timing failure with a
`waitForTimeout` or a longer timeout in the one spec that tripped.

**Gotcha: a test that fills and submits a form straight after `page.goto` can beat hydration.**
Before React hydrates, the form has no `onSubmit`, so the click is a native submit: the page reloads
as `/auth/login?email=…&password=…` and the next `toHaveURL` sees the wrong URL. Use `gotoHydrated`
(`tests/e2e/support/hydration.ts`) for a page whose first step is to submit a form — it waits for React's
`__reactProps$…` marker on the `<form>` — instead of a longer timeout or a sleep.

## Dashboard component coverage

Every component under `components/dashboard/` renders from plain props (mock arrays imported into
an `app/(dashboard)/**/page.tsx`, not a fetch the component owns itself — see architecture.md's
"Components are pure by default"), so there's nothing to unit-test in isolation and no
jsdom/`@testing-library/react` setup in this project to do it with anyway (`tests/unit/` is
plain-Node-logic only, per "Unit vs. e2e" above). Coverage instead lives at the page level: one e2e
spec per `app/(dashboard)/**/page.tsx` route (`executive-dashboard.spec.ts`,
`revenue-dashboard.spec.ts`, `ratepayers.spec.ts`, `properties.spec.ts`), each using
`signInForDashboard` and then asserting the real rendered behavior of every dashboard component that
page composes — stat card deltas/links, a chart card's rendered labels/totals and any interactive
toggle, a `DataTableCard`'s pagination/filtering/row-selection. A new dashboard component gets
covered by adding to (or creating) the spec for whichever page renders it, not a standalone
component-test file.

Two things worth knowing before adding to one of these specs:

- **Recharts content only reaches the accessibility tree/DOM text once the SVG has actually
  rendered** — an assertion made too early in the same synchronous block can see an empty
  `application` role with no text yet. `expect(locator).toBeVisible()`/`getByText(...)` already
  auto-retry until Playwright's default timeout, so this is a non-issue as long as assertions go
  through those (not a one-shot `page.locator(...).textContent()` read) — see architecture.md's own
  Recharts-animation gotcha for the same underlying cause.
- **A `Select`'s trigger accessible name is whatever it's currently displaying**, so
  `page.getByRole("combobox", { name: "..." })` is ambiguous whenever two selects on the page
  happen to show the same value (e.g. two independent filters both defaulted to `"all"`). Scope to
  a container first — the specific `[data-slot="card"]`/`[data-slot="data-table-toolbar"]`, or a
  filter's own label `<span>` via `.locator("..")` to its parent — the same way a card's title text
  is used to scope past `CardTitle` not being a semantic heading (see "reusable data tables" in
  architecture.md).

## Faker

Use `@faker-js/faker` only for "give me a plausible-but-irrelevant value" fixtures — e.g. a test
needs *a* valid name/email/phone where the exact value doesn't matter. Don't use it for:

- Validator boundary tests — these test specific edge cases ("must contain a digit", "exactly 6
  characters") that need deliberately chosen values, not random ones.
- e2e assertions tied to a mocked response — the test already controls both the `page.route()`
  mock and the assertion against it; a literal, readable value keeps that pairing obvious.

## CI

See `ci.md` for how these three npm scripts are wired into `.github/workflows/web-ci.yml`.

## Related

- `architecture.md` — directory layout.
- `data-fetching.md` — what `page.route()` in an e2e spec is standing in for.
- `changes.md` — what warrants changing an existing test, and how to handle it.
