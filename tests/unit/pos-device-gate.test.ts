import { expect, test } from "@playwright/test";
import type { IAuthority, IPosCheckoutRequest, IPosHoldCartRequest } from "@/interface";
import { canAccessBackOffice, canPairTerminal } from "@/lib";

test.describe("POS Device Gating & Security Permissions", () => {
  test("allows pairing only for authorities with sync.devices.manage, wildcard *, or business admin", () => {
    const ownerAuthorities: IAuthority[] = [
      { id: "1", role: "owner", scope: { business_id: "biz-1", branch_id: null }, permissions: ["*"] },
    ];
    const managerAuthorities: IAuthority[] = [
      { id: "2", role: "manager", scope: { business_id: "biz-1", branch_id: "br-1" }, permissions: ["sync.devices.manage", "pos.checkout"] },
    ];
    const cashierAuthorities: IAuthority[] = [
      { id: "3", role: "cashier", scope: { business_id: "biz-1", branch_id: "br-1" }, permissions: ["pos.checkout", "pos.shifts.open"] },
    ];

    expect(canPairTerminal(ownerAuthorities)).toBe(true);
    expect(canPairTerminal(managerAuthorities)).toBe(true);
    expect(canPairTerminal(cashierAuthorities)).toBe(false);
    expect(canPairTerminal(undefined)).toBe(false);
    expect(canPairTerminal([])).toBe(false);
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

  test("allows Back to office access only for authorized authorities", () => {
    const ownerAuthorities: IAuthority[] = [
      { id: "1", role: "owner", scope: { business_id: "biz-1", branch_id: null }, permissions: ["*"] },
    ];
    const adminAuthorities: IAuthority[] = [
      { id: "2", role: "business_administrator", scope: { business_id: "biz-1", branch_id: null }, permissions: ["dashboard.view"] },
    ];
    const cashierAuthorities: IAuthority[] = [
      { id: "3", role: "cashier", scope: { business_id: "biz-1", branch_id: "br-1" }, permissions: ["pos.checkout"] },
    ];

    expect(canAccessBackOffice(ownerAuthorities)).toBe(true);
    expect(canAccessBackOffice(adminAuthorities)).toBe(true);
    expect(canAccessBackOffice(cashierAuthorities)).toBe(false);
    expect(canAccessBackOffice(undefined)).toBe(false);
    expect(canAccessBackOffice([])).toBe(false);
  });
});
