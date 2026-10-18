import { expect, test, type Page } from "@playwright/test";

// Next.js renders its own (empty) `role="alert"` route announcer, so alerts are found by their text.

import { STORAGE_KEYS } from "@/lib/storage-keys";

import { envelope } from "./support/api-mocks";
import { gotoHydrated } from "./support/hydration";
import { seedLocalStorageEntries } from "./support/local-storage";

/** Answers one backend route with a JSON envelope (or an error body) and records each request body. */
async function mockEndpoint(
  page: Page,
  path: string,
  response: { status?: number; body: string },
): Promise<unknown[]> {
  const bodies: unknown[] = [];
  await page.route(`**${path}`, async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({
      status: response.status ?? 200,
      contentType: "application/json",
      body: response.body,
    });
  });
  return bodies;
}

const errorBody = (message: string) =>
  JSON.stringify({ status: false, code: "ERROR", message, data: null, recovery_hint: null });

test.describe("/login", () => {
  test("shows field errors without calling the backend", async ({ page }) => {
    const bodies = await mockEndpoint(page, "/v1/auth/login", { body: envelope({}) });
    await gotoHydrated(page, "/login");

    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page.getByText("Enter your email or phone number")).toBeVisible();
    await expect(page.getByText("Password is required")).toBeVisible();
    expect(bodies).toHaveLength(0);
  });

  test("moves an MFA login on to /verify with the identifier it was given", async ({ page }) => {
    const bodies = await mockEndpoint(page, "/v1/auth/login", {
      body: envelope({ mfa_required: true, mfa_ticket: "ticket-1", available_factors: ["totp"] }),
    });
    await gotoHydrated(page, "/login");

    await page.getByLabel("Email or phone").fill("+233 24 000 0000");
    await page.getByLabel("Password", { exact: true }).fill("pharmacy2026");
    await page.getByRole("button", { name: "Continue" }).click();

    await expect(page).toHaveURL(/\/verify$/);
    expect(bodies).toEqual([{ identifier: "+233 24 000 0000", password: "pharmacy2026" }]);
  });

  test("shows the backend's reason when sign-in is refused", async ({ page }) => {
    await mockEndpoint(page, "/v1/auth/login", {
      status: 401,
      body: errorBody("Email or password is incorrect."),
    });
    await gotoHydrated(page, "/login");

    await page.getByLabel("Email or phone").fill("ama@pharmacy.com.gh");
    await page.getByLabel("Password", { exact: true }).fill("wrong-password1");
    await page.getByRole("button", { name: "Continue" }).click();

    const alert = page.getByRole("alert").filter({ hasText: "We could not sign you in" });
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("Email or password is incorrect.");
  });

  test("links to sign-up, password reset and cashier PIN sign-in", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("link", { name: "Create an account" })).toHaveAttribute("href", "/signup");
    await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveAttribute(
      "href",
      "/forgot-password",
    );
    await expect(page.getByRole("link", { name: /Cashier\? Sign in with your PIN/ })).toHaveAttribute(
      "href",
      "/login/pin",
    );
  });
});

/** Fills every sign-up field with a valid value and submits. */
async function fillSignUp(page: Page): Promise<void> {
  await page.getByLabel("Full name").fill("Ama Mensah");
  await page.getByLabel("Business name").fill("Mensah Pharmacy");
  await page.getByLabel("Email", { exact: true }).fill("ama@mensahpharmacy.com");
  await page.getByLabel("Phone number").fill("024 000 0000");
  await page.getByLabel("Password", { exact: true }).fill("Pharmacy-2026");
  await page.getByLabel("Confirm password").fill("Pharmacy-2026");
  await page.getByRole("button", { name: "Create account" }).click();
}

const REGISTERED = {
  user: { id: "u-1", name: "Ama Mensah", email: "ama@mensahpharmacy.com", phone: "+233240000000" },
  business_id: "b-1",
  access_token: "access",
  refresh_token: "refresh",
};

test.describe("/signup", () => {
  test("rates the password as it is typed", async ({ page }) => {
    await gotoHydrated(page, "/signup");
    const password = page.getByLabel("Password", { exact: true });

    await password.fill("abc");
    await expect(page.getByText("Weak password")).toBeVisible();
    await password.fill("pharmacy2026");
    await expect(page.getByText("Good password")).toBeVisible();
    await password.fill("Pharmacy-2026");
    await expect(page.getByText("Strong password")).toBeVisible();
  });

  test("sends the account in the backend's field names, then asks for the code", async ({ page }) => {
    const bodies = await mockEndpoint(page, "/v1/auth/register", { body: envelope(REGISTERED) });
    await gotoHydrated(page, "/signup");

    await fillSignUp(page);

    await expect(page).toHaveURL(/\/signup\/verify$/);
    expect(bodies).toEqual([
      {
        name: "Ama Mensah",
        business_name: "Mensah Pharmacy",
        identifier: "ama@mensahpharmacy.com",
        phone: "+233240000000",
        password: "Pharmacy-2026",
        password_confirmation: "Pharmacy-2026",
      },
    ]);
  });

  test("shows live passwords match indicator as confirm password is typed", async ({ page }) => {
    await gotoHydrated(page, "/signup");
    await page.getByLabel("Password", { exact: true }).fill("Pharmacy-2026");
    await page.getByLabel("Confirm password").fill("Pharmacy");
    await expect(page.getByText("Passwords don't match")).toBeVisible();

    await page.getByLabel("Confirm password").fill("Pharmacy-2026");
    await expect(page.getByText("Passwords match")).toBeVisible();
  });

  test("won't send the account when the passwords don't match", async ({ page }) => {
    const bodies = await mockEndpoint(page, "/v1/auth/register", { body: envelope(REGISTERED) });
    await gotoHydrated(page, "/signup");

    await page.getByLabel("Password", { exact: true }).fill("Pharmacy-2026");
    await page.getByLabel("Confirm password").fill("Pharmacy-2027");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page.getByText("The two passwords don't match")).toBeVisible();
    expect(bodies).toEqual([]);
  });

  test("puts the backend's field errors on their fields", async ({ page }) => {
    await mockEndpoint(page, "/v1/auth/register", {
      status: 422,
      body: JSON.stringify({
        status: false,
        code: "VALIDATION_ERROR",
        message: "The given data was invalid.",
        data: null,
        recovery_hint: null,
        field_errors: { identifier: ["This email is already associated with an existing account."] },
      }),
    });
    await gotoHydrated(page, "/signup");

    await fillSignUp(page);

    await expect(
      page.getByText("This email is already associated with an existing account."),
    ).toBeVisible();
  });
});

test.describe("/verify", () => {
  test("says the sign-in expired when there's no pending login", async ({ page }) => {
    const bodies = await mockEndpoint(page, "/v1/auth/mfa/challenge", { body: envelope({}) });
    await gotoHydrated(page, "/verify");

    await page.getByLabel("6-number code from your code app").fill("481203");
    await page.getByRole("button", { name: "Check and continue" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "This sign-in has expired" }),
    ).toBeVisible();
    expect(bodies).toHaveLength(0);
  });

  test("answers the stored ticket with the code and signs in", async ({ page }) => {
    await seedLocalStorageEntries(page, {
      [STORAGE_KEYS.MFA_STATE]: { mfaTicket: "ticket-1", mfaAvailableFactors: ["totp"] },
    });
    const bodies = await mockEndpoint(page, "/v1/auth/mfa/challenge", {
      body: envelope({ access_token: "access-1", refresh_token: "refresh-1" }),
    });
    await gotoHydrated(page, "/verify");

    await expect(page.getByRole("button", { name: "Use passkey" })).toHaveCount(0);
    await page.getByLabel("6-number code from your code app").fill("481203");
    await page.getByRole("button", { name: "Check and continue" }).click();

    await expect(page).toHaveURL(/\/portal$/);
    expect(bodies).toEqual([{ mfa_ticket: "ticket-1", factor: "totp", code: "481203" }]);
  });

  test("switches to a backup code", async ({ page }) => {
    await seedLocalStorageEntries(page, {
      [STORAGE_KEYS.MFA_STATE]: { mfaTicket: "ticket-1", mfaAvailableFactors: null },
    });
    const bodies = await mockEndpoint(page, "/v1/auth/mfa/challenge", {
      status: 422,
      body: errorBody("That backup code has already been used."),
    });
    await gotoHydrated(page, "/verify");

    await page.getByRole("button", { name: "Use a backup code" }).click();
    await page.getByLabel("Backup code").fill("ABCD-1234");
    await page.getByRole("button", { name: "Check and continue" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "That backup code has already been used." }),
    ).toBeVisible();
    expect(bodies).toEqual([{ mfa_ticket: "ticket-1", factor: "recovery_code", code: "ABCD-1234" }]);
  });
});
