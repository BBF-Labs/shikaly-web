import { expect, test } from "@playwright/test";

import {
  allowedForLimit,
  countActiveDevices,
  countNonBranchLocations,
  countStaffSeats,
  planLimitUsageLabel,
  resolvePlanLimitGuard,
  toPlanLimitError,
} from "@/lib";

test.describe("resolvePlanLimitGuard", () => {
  test("is unknown until both usage and allowance are known", () => {
    expect(resolvePlanLimitGuard("branches", undefined, 1)).toBeNull();
    expect(resolvePlanLimitGuard("branches", 1, undefined)).toBeNull();
  });

  test("reaches the limit when usage meets the allowance", () => {
    expect(resolvePlanLimitGuard("devices", 1, 2)?.reached).toBe(false);
    expect(resolvePlanLimitGuard("devices", 2, 2)?.reached).toBe(true);
    expect(resolvePlanLimitGuard("locations", 0, 0)?.reached).toBe(true);
  });

  test("describes usage and builds the dialog payload", () => {
    const guard = resolvePlanLimitGuard("devices", 2, 2);
    if (!guard) throw new Error("guard expected");
    expect(planLimitUsageLabel(guard)).toBe("2 of 2 tills");
    expect(toPlanLimitError(guard, "free")).toEqual({
      limit_key: "devices",
      current: 2,
      allowed: 2,
      plan_code: "free",
      message: "",
    });
  });
});

test.describe("usage counters", () => {
  test("ignore revoked devices", () => {
    expect(countActiveDevices([{ revoked: false }, { revoked: true }, { revoked: false }])).toBe(2);
  });

  test("count active staff plus pending invitations", () => {
    const staff = [{ status: "active" }, { status: "suspended" }, { status: "active" }] as Parameters<
      typeof countStaffSeats
    >[0]["staff"];
    const invitations = [{ id: "i-1" }] as Parameters<typeof countStaffSeats>[0]["invitations"];
    expect(countStaffSeats({ staff, invitations })).toBe(3);
  });

  test("count only live branchless locations", () => {
    expect(
      countNonBranchLocations([
        { branch_id: null, archived_at: null },
        { branch_id: "b-1", archived_at: null },
        { branch_id: null, archived_at: "2026-01-01" },
        { archived_at: null },
      ]),
    ).toBe(2);
  });
});

test.describe("allowedForLimit", () => {
  const subscription = { branches_limit: 1, devices_limit: 2, staff_limit: 3 };
  test("reads each limit from the right source", () => {
    expect(allowedForLimit("branches", subscription, undefined)).toBe(1);
    expect(allowedForLimit("devices", subscription, undefined)).toBe(2);
    expect(allowedForLimit("staff", subscription, undefined)).toBe(3);
    expect(allowedForLimit("locations", subscription, { entitlements: { max_non_branch_locations: 4 } })).toBe(4);
    expect(allowedForLimit("locations", subscription, undefined)).toBeUndefined();
  });
});
