import { expect, test } from "@playwright/test";

import { isCustomerFacingPath } from "../../lib/customer-routes";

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
});
