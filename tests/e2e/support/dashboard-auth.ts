import type { Page } from "@playwright/test";

import { seedAuthTokens } from "./local-storage";

/**
 * A `GET /v1/me/authorities` response shaped like the real "Business
 * Administrator" seeded test account. Business Administrator is the broadest seeded
 * role (covers payments/billing/finance, and iam, among others).
 */
const AUTHORITIES_RESPONSE = {
  status: true,
  code: "OK",
  message: "OK",
  data: {
    authorities: [
      {
        role: "Business Administrator",
        scope: { business_id: "biz-1", branch_id: null },
        permissions: [
          "payments.payment-intents.create",
          "payments.receipts.resend",
          "billing.assessments.create",
          "billing.billing-runs.run",
          "finance.journal-batches.post",
          "gis.geometries.capture",
          "gis.geometries.return",
          "iam.roles.manage",
        ],
        valid_from: "2026-01-01T00:00:00Z",
        valid_to: null,
      },
    ],
    delegation: null,
  },
  recovery_hint: null,
};

/**
 * Same shape as `AUTHORITIES_RESPONSE`, but with `business_id`/`branch_id`
 * both `null` — a platform-scoped caller.
 */
const NATIONAL_ADMINISTRATOR_AUTHORITIES_RESPONSE = {
  status: true,
  code: "OK",
  message: "OK",
  data: {
    authorities: [
      {
        role: "System Administrator",
        scope: { business_id: null, branch_id: null },
        permissions: [
          "payments.payment-intents.create",
          "payments.receipts.resend",
          "billing.assessments.create",
          "billing.billing-runs.run",
          "finance.journal-batches.post",
          "gis.geometries.capture",
          "gis.geometries.return",
          "iam.roles.manage",
        ],
        valid_from: "2026-01-01T00:00:00Z",
        valid_to: null,
      },
    ],
    delegation: null,
  },
  recovery_hint: null,
};

/** Same shape as `AUTHORITIES_RESPONSE`, but with zero authority records — for exercising the "signed in, but not authorized for anything" path. */
const EMPTY_AUTHORITIES_RESPONSE = {
  status: true,
  code: "OK",
  message: "OK",
  data: { authorities: [], delegation: null },
  recovery_hint: null,
};

/** Register the shared authorities route with a test-specific authority list. */
export async function mockAuthoritiesResponse(
  page: Page,
  response: unknown,
  delayMs = 0,
): Promise<void> {
  await page.route("**/v1/me/authorities", async (route) => {
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: typeof response === "string" ? response : JSON.stringify(response),
    });
  });
}

/**
 * Shaped like the real "Revenue Collector" seeded test account — zone-
 * scoped, holding only the `payments.*` permissions that role actually has.
 * Satisfies `/revenue`'s `permissionPrefixes` gate but not `/properties`'s
 * (`gis.*`) — for exercising a *partial* deny, narrower than
 * `EMPTY_AUTHORITIES_RESPONSE`'s "denied everywhere" case.
 */
const REVENUE_COLLECTOR_AUTHORITIES_RESPONSE = {
  status: true,
  code: "OK",
  message: "OK",
  data: {
    authorities: [
      {
        role: "Cashier",
        scope: { business_id: "biz-1", branch_id: "branch-1" },
        permissions: ["payments.payment-intents.create", "payments.receipts.resend"],
        valid_from: "2026-01-01T00:00:00Z",
        valid_to: null,
      },
    ],
    delegation: null,
  },
  recovery_hint: null,
};

/**
 * Mocks `GET /v1/me/authorities`, which `(dashboard)/layout.tsx` fires the
 * instant it sees `isAuthenticated` (real login/MFA flows set that from
 * their own mocked responses — see `login.spec.ts`/`mfa.spec.ts`). Skipping
 * this mock is exactly the flake documented in `.ai/rules/testing.md`'s
 * "reaching an authenticated dashboard route" gotcha: the real backend 401s
 * the fake bearer token, the fake refresh token fails the same way, and the
 * axios interceptor's hard `window.location.replace("/auth/login?expired=1")`
 * throws the page back to the login screen out from under whatever the test
 * is asserting.
 */
export async function mockAuthoritiesEndpoint(page: Page): Promise<void> {
  await mockAuthoritiesResponse(page, AUTHORITIES_RESPONSE);
}

/**
 * Same as `mockAuthoritiesEndpoint`, but the caller has zero authority
 * records — for exercising `lib/authorization.ts`'s `ROUTE_ACCESS` deny
 * path (a signed-in caller who isn't authorized for any of today's
 * `anyAuthority`-gated routes). Call this instead of `mockAuthoritiesEndpoint`
 * (not in addition to it — the later `page.route` registration wins).
 */
export async function mockEmptyAuthoritiesEndpoint(page: Page): Promise<void> {
  await mockAuthoritiesResponse(page, EMPTY_AUTHORITIES_RESPONSE);
}

/**
 * Same as `mockAuthoritiesEndpoint`, but shaped like the real "Revenue
 * Collector" seeded account — authorized for `/revenue` but not
 * `/properties` (see `REVENUE_COLLECTOR_AUTHORITIES_RESPONSE`'s doc
 * comment). Call this instead of `mockAuthoritiesEndpoint`.
 */
export async function mockRevenueCollectorAuthoritiesEndpoint(page: Page): Promise<void> {
  await mockAuthoritiesResponse(page, REVENUE_COLLECTOR_AUTHORITIES_RESPONSE);
}

/**
 * Same as `mockAuthoritiesEndpoint`, but platform-scoped (both
 * `business_id`/`branch_id` null). Registered
 * after `signInForDashboard`'s own `mockAuthoritiesEndpoint` wins the same
 * way `mockEmptyAuthoritiesEndpoint` does (Playwright resolves multiple
 * `page.route` matches in reverse registration order) — call this, then
 * `page.reload()`, since the authorities query is already cached
 * client-side from the initial `beforeEach` navigation.
 */
export async function mockSystemAdministratorAuthoritiesEndpoint(page: Page): Promise<void> {
  await mockAuthoritiesResponse(page, NATIONAL_ADMINISTRATOR_AUTHORITIES_RESPONSE);
}

/**
 * `GET /v1/businesses` — wrapped in the standard `IApiEnvelope`.
 */
const BUSINESSES_LIST = [
  {
    id: "biz-1",
    code: "BIZ1",
    name: "Acme Retail Ghana",
    status: "active",
    branches_count: 1,
    created_at: null,
    updated_at: null,
  },
  {
    id: "biz-2",
    code: "BIZ2",
    name: "Star Wholesale",
    status: "active",
    branches_count: 1,
    created_at: null,
    updated_at: null,
  },
];

const BUSINESS_BRANCHES: Record<string, unknown[]> = {
  "biz-1": [
    {
      id: "branch-1",
      business_id: "biz-1",
      code: "ACCRA-MAIN",
      name: "Accra Central Branch",
      status: "active",
      created_at: null,
      updated_at: null,
    },
  ],
  "biz-2": [
    {
      id: "branch-2",
      business_id: "biz-2",
      code: "KUMASI-MAIN",
      name: "Kumasi Branch",
      status: "active",
      created_at: null,
      updated_at: null,
    },
  ],
};

/**
 * Mocks the Business/Branch tenancy endpoints.
 */
export async function mockTenancyEndpoints(page: Page): Promise<void> {
  await page.route("**/v1/businesses*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: true,
        code: "OK",
        message: "OK",
        data: BUSINESSES_LIST,
        recovery_hint: null,
      }),
    });
  });
  await page.route(/\/v1\/branches(?:\?|$)/, async (route) => {
    if (route.request().method() !== "GET") {
      return route.fallback();
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: true,
        code: "OK",
        message: "OK",
        data: Object.values(BUSINESS_BRANCHES).flat(),
        recovery_hint: null,
      }),
    });
  });
  await page.route("**/v1/businesses/*/branches*", async (route) => {
    const segments = new URL(route.request().url()).pathname.split("/");
    const businessId = segments[segments.length - 2];
    const branches = BUSINESS_BRANCHES[businessId] ?? [];
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: true,
        code: "OK",
        message: "OK",
        data: { branches_count: branches.length, branches },
        recovery_hint: null,
      }),
    });
  });
}

/**
 * `GET /v1/ratepayers` — 14 rows shaped like the real (thin) `PartyResource`
 * (`services/ratepayers.service.ts`/`.ai/rules/data-fetching.md`'s
 * "Ratepayers registry API is thinner than the reference design" note): no
 * contact/balance/zone/verification fields, since the live endpoint doesn't
 * return any. Rows 1–2 share the "Akosua ..." name prefix (for the search
 * test), a mix of `party_type`/`status` values (for the Type/Status filter
 * tests), and 14 total at 8-per-page (for the pagination test) — the same
export const DEFAULT_PROFILE = {
  id: "user-me",
  email: "akua.owusu@shikaly.com",
  phone_number: "0244000100",
  display_name: "Akua Owusu",
  status: "active",
  mfa_state: "enabled",
  requires_mfa: false,
};

/**
 * Seeds a fake, already-authenticated session directly into localStorage
 * plus authorities and tenancy endpoints.
 */
export async function signInForDashboard(page: Page): Promise<void> {
  await seedAuthTokens(page);
  await mockAuthoritiesEndpoint(page);
  await mockTenancyEndpoints(page);
}

