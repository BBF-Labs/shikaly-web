import { expect, test } from "@playwright/test";

import { isCustomerFacingPath, isTillPath, isTillSyncPath } from "../../lib/customer-routes";

test.describe("customer-facing routes", () => {
  test("never stream business alerts on pages customers see", () => {
    for (const path of ["/display", "/shop/SHKLY-1", "/pay", "/pay/abc", "/payment/callback", "/d/123"]) {
      expect(isCustomerFacingPath(path)).toBe(true);
    }
  });

  test("still stream them on the business's own pages", () => {
    for (const path of ["/pos", "/dashboard", "/dashboard/feedback", "/download", "/", "/login", "/dashboards"]) {
      expect(isCustomerFacingPath(path)).toBe(false);
    }
    expect(isCustomerFacingPath(null)).toBe(false);
  });

  test("only the till's own pages count as the till", () => {
    for (const path of ["/till", "/till/pair", "/pos", "/pos/sync", "/pos/shift/open"]) {
      expect(isTillPath(path)).toBe(true);
    }
    for (const path of ["/", "/pricing", "/about", "/dashboard", "/tills", "/posts", "/login"]) {
      expect(isTillPath(path)).toBe(false);
    }
    expect(isTillPath(null)).toBe(false);
  });

  test("public pages never flush the till's outbox", () => {
    for (const path of ["/till", "/pos", "/pos/sync", "/dashboard", "/dashboard/devices"]) {
      expect(isTillSyncPath(path)).toBe(true);
    }
    for (const path of ["/", "/pricing", "/about", "/login", "/display", "/pay/abc", "/dashboards"]) {
      expect(isTillSyncPath(path)).toBe(false);
    }
  });
});
