import { expect, test } from "@playwright/test";

import { getSafeRedirectUrl, handleAuthFailure } from "@/lib/auth-redirect";
import { ROUTES } from "@/lib/constants";

test.describe("getSafeRedirectUrl", () => {
  test("accepts valid internal paths", () => {
    expect(getSafeRedirectUrl("/dashboard")).toBe("/dashboard");
    expect(getSafeRedirectUrl("/dashboard/inventory?filter=low")).toBe("/dashboard/inventory?filter=low");
    expect(getSafeRedirectUrl("/admin")).toBe("/admin");
    expect(getSafeRedirectUrl("/pos")).toBe("/pos");
    expect(getSafeRedirectUrl(ROUTES.SIGN_UP_STORE)).toBe(ROUTES.SIGN_UP_STORE);
  });

  test("rejects external domains and protocol-relative URLs", () => {
    expect(getSafeRedirectUrl("//evil.com")).toBeNull();
    expect(getSafeRedirectUrl("/\\evil.com")).toBeNull();
    expect(getSafeRedirectUrl("https://evil.com")).toBeNull();
    expect(getSafeRedirectUrl("http://localhost:3000")).toBeNull();
    expect(getSafeRedirectUrl("javascript:alert(1)")).toBeNull();
  });

  test("rejects authentication pages to avoid redirect loops", () => {
    expect(getSafeRedirectUrl(ROUTES.SIGN_IN)).toBeNull();
    expect(getSafeRedirectUrl(`${ROUTES.SIGN_IN}?expired=1`)).toBeNull();
    expect(getSafeRedirectUrl(ROUTES.SIGN_UP)).toBeNull();
    expect(getSafeRedirectUrl(ROUTES.MFA)).toBeNull();
    expect(getSafeRedirectUrl(ROUTES.CASHIER_PIN_SIGN_IN)).toBeNull();
  });

  test("handles empty and null values gracefully", () => {
    expect(getSafeRedirectUrl(null)).toBeNull();
    expect(getSafeRedirectUrl(undefined)).toBeNull();
    expect(getSafeRedirectUrl("")).toBeNull();
    expect(getSafeRedirectUrl("   ")).toBeNull();
  });
});

test.describe("handleAuthFailure", () => {
  test("generates sign in URL with redirect and expired parameters", () => {
    const destination = handleAuthFailure({
      redirectUrl: "/dashboard/inventory",
      expired: true,
    });

    expect(destination).toBe(`${ROUTES.SIGN_IN}?redirect=%2Fdashboard%2Finventory&expired=1`);
  });

  test("omits expired flag when explicitly false", () => {
    const destination = handleAuthFailure({
      redirectUrl: "/admin",
      expired: false,
    });

    expect(destination).toBe(`${ROUTES.SIGN_IN}?redirect=%2Fadmin`);
  });

  test("falls back to bare sign in URL when redirect is unsafe", () => {
    const destination = handleAuthFailure({
      redirectUrl: "https://external.com",
      expired: false,
    });

    expect(destination).toBe(ROUTES.SIGN_IN);
  });
});
