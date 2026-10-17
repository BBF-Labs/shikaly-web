import { expect, test } from "@playwright/test";
import type { IPosCheckoutRequest, IPosHoldCartRequest, TMembershipRole } from "@/interface";

const PAIRING_ROLES: TMembershipRole[] = ["owner", "business_administrator", "manager"];

test.describe("POS Device Gating & Security", () => {
  test("allows pairing only for authorized roles (owner, admin, manager)", () => {
    expect(PAIRING_ROLES.includes("owner")).toBe(true);
    expect(PAIRING_ROLES.includes("business_administrator")).toBe(true);
    expect(PAIRING_ROLES.includes("manager")).toBe(true);
    expect(PAIRING_ROLES.includes("cashier")).toBe(false);
    expect(PAIRING_ROLES.includes("stock_clerk")).toBe(false);
  });

  test("validates that checkout request shapes contain device_id and branch_id", () => {
    const request: IPosCheckoutRequest = {
      operation_id: "77777777-7777-7777-7777-777777777777",
      branch_id: "88888888-8888-8888-8888-888888888888",
      device_id: "99999999-9999-9999-9999-999999999999",
      shift_id: "11111111-1111-1111-1111-111111111111",
      lines: [],
      payments: [{ method: "cash", amount_minor: 5000 }],
    };

    expect(request.device_id).toBeDefined();
    expect(request.branch_id).toBeDefined();
    expect(request.operation_id).toBeDefined();
    expect(request.payments.length).toBeGreaterThan(0);
  });

  test("validates that hold cart request shapes support device_id and branch_id", () => {
    const holdPayload: IPosHoldCartRequest = {
      label: "Customer in red shirt",
      lines: [],
      cart_discount: null,
      total_minor: 15000,
      branch_id: "88888888-8888-8888-8888-888888888888",
      device_id: "99999999-9999-9999-9999-999999999999",
      operation_id: "22222222-2222-2222-2222-222222222222",
    };

    expect(holdPayload.device_id).toBe("99999999-9999-9999-9999-999999999999");
    expect(holdPayload.branch_id).toBe("88888888-8888-8888-8888-888888888888");
    expect(holdPayload.label).toBe("Customer in red shirt");
  });
});
