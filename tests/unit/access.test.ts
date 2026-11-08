import { expect, test } from "@playwright/test";

import type { IAuthority } from "@/interface";
import {
  canAdjustStock,
  canManagePayouts,
  canSetUpBusiness,
  canViewSalesReports,
  canViewShifts,
  isTillOnly,
  seesAllBranches,
} from "@/lib";

const authority = (role: string, permissions: string[], branchId: string | null = null): IAuthority[] => [
  { id: role, role, scope: { business_id: "biz-1", branch_id: branchId }, permissions },
];

const OWNER = authority("Owner", ["*"]);
const MANAGER = authority("Manager", ["reports.view", "inventory.view", "inventory.adjust", "pos.shifts.view", "staff.view"]);
const CASHIER = authority("Cashier", ["pos.checkout", "pos.shifts.open", "pos.sales.create"], "branch-1");
const STOCK_CLERK = authority("Stock Clerk", ["inventory.view", "inventory.adjust", "inventory.transfer"]);
const REPORT_VIEWER = authority("Auditor", ["reports.view"]);

test.describe("permission helpers", () => {
  test("the wildcard holder passes every check", () => {
    expect(canViewSalesReports(OWNER)).toBe(true);
    expect(canManagePayouts(OWNER)).toBe(true);
    expect(canViewShifts(OWNER)).toBe(true);
  });

  test("a manager sees what their permissions allow and nothing more", () => {
    expect(canViewSalesReports(MANAGER)).toBe(true);
    expect(canAdjustStock(MANAGER)).toBe(true);
    expect(canManagePayouts(MANAGER)).toBe(false);
  });

  test("a custom role with only reports.view sees reports and nothing else", () => {
    expect(canViewSalesReports(REPORT_VIEWER)).toBe(true);
    expect(canAdjustStock(REPORT_VIEWER)).toBe(false);
    expect(canViewShifts(REPORT_VIEWER)).toBe(false);
    expect(canSetUpBusiness(REPORT_VIEWER)).toBe(false);
  });

  test("a role name never grants anything: a role called Manager with no permissions sees nothing", () => {
    const hollow = authority("Manager", []);
    expect(canViewSalesReports(hollow)).toBe(false);
    expect(canManagePayouts(hollow)).toBe(false);
  });

  test("missing authorities deny everything", () => {
    expect(canViewSalesReports(undefined)).toBe(false);
    expect(canViewSalesReports(null)).toBe(false);
    expect(seesAllBranches(undefined)).toBe(false);
  });
});

test.describe("till-only and branch scope", () => {
  test("a cashier is till-only; a stock clerk and a manager are not", () => {
    expect(isTillOnly(CASHIER)).toBe(true);
    expect(isTillOnly(STOCK_CLERK)).toBe(false);
    expect(isTillOnly(MANAGER)).toBe(false);
  });

  test("all-branch access follows the scope, not the role", () => {
    expect(seesAllBranches(OWNER)).toBe(true);
    expect(seesAllBranches(CASHIER)).toBe(false);
  });
});
