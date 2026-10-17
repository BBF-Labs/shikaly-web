import { expect, test } from "@playwright/test";

import type { IAuthority } from "@/interface";
import {
  can,
  canAll,
  canAny,
  hasRole,
  hasPermissionPrefix,
  meetsAccessRequirement,
  resolveEffectiveScope,
  effectiveScopeParams,
  isBusinessAdmin,
  isPlatformOrSystemAdmin,
  SCOPE_ALL_VALUE,
} from "@/lib";

const SAMPLE_AUTHORITIES: IAuthority[] = [
  {
    id: "auth-1",
    role: "manager",
    scope: { business_id: "biz-uuid-1", branch_id: null },
    permissions: [
      "pos.sales.create",
      "pos.sales.refund",
      "inventory.items.read",
      "inventory.adjust",
      "reports.*",
    ],
  },
];

const CASHIER_AUTHORITY: IAuthority[] = [
  {
    id: "auth-2",
    role: "cashier",
    scope: { business_id: "biz-uuid-1", branch_id: "branch-osu-1" },
    permissions: ["pos.sales.create", "pos.receipts.issue"],
  },
];

const PLATFORM_ADMIN_AUTHORITY: IAuthority[] = [
  {
    id: "auth-root",
    role: "system_administrator",
    scope: { business_id: null, branch_id: null },
    permissions: ["*"],
  },
];

test.describe("can & permission evaluation", () => {
  test("returns true for exact permission match", () => {
    expect(can(SAMPLE_AUTHORITIES, "pos.sales.create")).toBe(true);
    expect(can(SAMPLE_AUTHORITIES, "pos.sales.refund")).toBe(true);
  });

  test("returns false for missing permission", () => {
    expect(can(SAMPLE_AUTHORITIES, "staff.roles.update")).toBe(false);
    expect(can(undefined, "pos.sales.create")).toBe(false);
    expect(can([], "pos.sales.create")).toBe(false);
  });

  test("evaluates wildcard permissions (e.g. reports.* matches reports.daily.read)", () => {
    expect(can(SAMPLE_AUTHORITIES, "reports.daily.read")).toBe(true);
    expect(can(SAMPLE_AUTHORITIES, "reports.stock.valuation")).toBe(true);
  });

  test("global wildcard * matches any permission", () => {
    expect(can(PLATFORM_ADMIN_AUTHORITY, "any.arbitrary.permission")).toBe(true);
  });

  test("canAll requires all permissions to be present", () => {
    expect(
      canAll(SAMPLE_AUTHORITIES, ["pos.sales.create", "inventory.adjust"]),
    ).toBe(true);
    expect(
      canAll(SAMPLE_AUTHORITIES, ["pos.sales.create", "staff.roles.update"]),
    ).toBe(false);
  });

  test("canAny succeeds if at least one permission matches", () => {
    expect(
      canAny(SAMPLE_AUTHORITIES, ["nonexistent.perm", "pos.sales.create"]),
    ).toBe(true);
    expect(
      canAny(SAMPLE_AUTHORITIES, ["nonexistent.1", "nonexistent.2"]),
    ).toBe(false);
  });

  test("hasRole checks role name", () => {
    expect(hasRole(SAMPLE_AUTHORITIES, "manager")).toBe(true);
    expect(hasRole(SAMPLE_AUTHORITIES, "cashier")).toBe(false);
    expect(hasRole(undefined, "manager")).toBe(false);
  });

  test("hasPermissionPrefix checks module prefix", () => {
    expect(hasPermissionPrefix(SAMPLE_AUTHORITIES, "pos.")).toBe(true);
    expect(hasPermissionPrefix(SAMPLE_AUTHORITIES, "inventory.")).toBe(true);
    expect(hasPermissionPrefix(SAMPLE_AUTHORITIES, "payouts.")).toBe(false);
  });
});

test.describe("meetsAccessRequirement", () => {
  test("returns true if no access requirement is provided", () => {
    expect(meetsAccessRequirement(SAMPLE_AUTHORITIES, undefined)).toBe(true);
  });

  test("evaluates anyAuthority requirement", () => {
    expect(meetsAccessRequirement(SAMPLE_AUTHORITIES, { anyAuthority: true })).toBe(true);
    expect(meetsAccessRequirement([], { anyAuthority: true })).toBe(false);
    expect(meetsAccessRequirement(undefined, { anyAuthority: true })).toBe(false);
  });

  test("evaluates role requirement", () => {
    expect(
      meetsAccessRequirement(SAMPLE_AUTHORITIES, { roles: ["manager", "owner"] }),
    ).toBe(true);
    expect(
      meetsAccessRequirement(SAMPLE_AUTHORITIES, { roles: ["owner"] }),
    ).toBe(false);
  });

  test("evaluates permissions and permissionPrefixes requirements", () => {
    expect(
      meetsAccessRequirement(SAMPLE_AUTHORITIES, {
        permissionPrefixes: ["pos.", "inventory."],
      }),
    ).toBe(true);
    expect(
      meetsAccessRequirement(SAMPLE_AUTHORITIES, {
        permissionPrefixes: ["billing."],
      }),
    ).toBe(false);
  });
});

test.describe("resolveEffectiveScope", () => {
  test("resolves platform level when business_id and branch_id are null", () => {
    const scope = resolveEffectiveScope(PLATFORM_ADMIN_AUTHORITY);
    expect(scope.level).toBe("platform");
    expect(scope.isAllBranches).toBe(true);
  });

  test("resolves branch level when authority is strictly locked to branch", () => {
    const scope = resolveEffectiveScope(CASHIER_AUTHORITY, "other-branch");
    expect(scope.level).toBe("branch");
    expect(scope.branchId).toBe("branch-osu-1");
    expect(scope.isAllBranches).toBe(false);
  });

  test("resolves business level with all branches when user is business-wide and selects ALL", () => {
    const scope = resolveEffectiveScope(SAMPLE_AUTHORITIES, SCOPE_ALL_VALUE);
    expect(scope.level).toBe("business");
    expect(scope.businessId).toBe("biz-uuid-1");
    expect(scope.branchId).toBeNull();
    expect(scope.isAllBranches).toBe(true);
  });

  test("resolves branch level when business-wide user selects a specific branch", () => {
    const scope = resolveEffectiveScope(SAMPLE_AUTHORITIES, "branch-spintex-2");
    expect(scope.level).toBe("branch");
    expect(scope.businessId).toBe("biz-uuid-1");
    expect(scope.branchId).toBe("branch-spintex-2");
    expect(scope.isAllBranches).toBe(false);
  });

  test("formats effectiveScopeParams properly for API queries", () => {
    const bizScope = resolveEffectiveScope(SAMPLE_AUTHORITIES, SCOPE_ALL_VALUE);
    expect(effectiveScopeParams(bizScope)).toEqual({ business_id: "biz-uuid-1" });

    const branchScope = resolveEffectiveScope(SAMPLE_AUTHORITIES, "branch-spintex-2");
    expect(effectiveScopeParams(branchScope)).toEqual({
      business_id: "biz-uuid-1",
      branch_id: "branch-spintex-2",
    });
  });
});

test.describe("isPlatformOrSystemAdmin & isBusinessAdmin separation", () => {
  const BUSINESS_OWNER_AUTHORITY: IAuthority[] = [
    {
      id: "auth-owner",
      role: "Owner",
      scope: { business_id: "biz-uuid-1", branch_id: null },
      permissions: ["*"],
    },
  ];

  const BUSINESS_ADMIN_AUTHORITY: IAuthority[] = [
    {
      id: "auth-admin",
      role: "Business Administrator",
      scope: { business_id: "biz-uuid-1", branch_id: null },
      permissions: ["admin.*", "inventory.*", "reports.*"],
    },
  ];

  test("identifies dedicated platform operator bootstrap account", () => {
    expect(isPlatformOrSystemAdmin({ email: "admin@shikaly.dev", authorities: [] })).toBe(true);
  });

  test("identifies platform / system administrator with null business scope", () => {
    expect(
      isPlatformOrSystemAdmin({
        email: "operator@shikaly.dev",
        authorities: PLATFORM_ADMIN_AUTHORITY,
      }),
    ).toBe(true);
  });

  test("rejects business owners from platform admin status even with wildcard (*) permissions", () => {
    expect(
      isPlatformOrSystemAdmin({
        email: "owner@retailer.com",
        authorities: BUSINESS_OWNER_AUTHORITY,
      }),
    ).toBe(false);
  });

  test("rejects business administrators from platform admin status", () => {
    expect(
      isPlatformOrSystemAdmin({
        email: "admin@retailer.com",
        authorities: BUSINESS_ADMIN_AUTHORITY,
      }),
    ).toBe(false);
  });

  test("rejects branch staff from platform admin status", () => {
    expect(
      isPlatformOrSystemAdmin({
        email: "cashier@retailer.com",
        authorities: CASHIER_AUTHORITY,
      }),
    ).toBe(false);
    expect(isPlatformOrSystemAdmin(null)).toBe(false);
    expect(isPlatformOrSystemAdmin(undefined)).toBe(false);
  });

  test("isBusinessAdmin recognizes tenant owners and business admins", () => {
    expect(isBusinessAdmin(BUSINESS_OWNER_AUTHORITY)).toBe(true);
    expect(isBusinessAdmin(BUSINESS_ADMIN_AUTHORITY)).toBe(true);
    expect(isBusinessAdmin(PLATFORM_ADMIN_AUTHORITY)).toBe(false);
    expect(isBusinessAdmin(CASHIER_AUTHORITY)).toBe(false);
  });
});

