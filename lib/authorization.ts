import type {
  IAccessRequirement,
  IAuthority,
  IEffectiveScope,
} from "@/interface";
import { SCOPE_ALL_VALUE } from "./scope-store";

/**
 * True when any of the caller's effective authorities carries the given permission slug,
 * or an authority holds a wildcard matching the permission.
 */
export function hasPermission(
  authorities: IAuthority[] | undefined,
  permission: string,
): boolean {
  if (!authorities || authorities.length === 0) return false;
  return authorities.some((authority) =>
    authority.permissions.some(
      (p) =>
        p === permission ||
        p === "*" ||
        (p.endsWith(".*") && permission.startsWith(p.slice(0, -1))),
    ),
  );
}

/**
 * The standard "can" check for permissions.
 * Evaluates whether the caller holds the given permission.
 */
export function can(
  authorities: IAuthority[] | undefined,
  permission: string,
): boolean {
  return hasPermission(authorities, permission);
}

/**
 * True if the caller can perform ALL specified permissions.
 */
export function canAll(
  authorities: IAuthority[] | undefined,
  permissions: string[],
): boolean {
  if (permissions.length === 0) return true;
  return permissions.every((perm) => can(authorities, perm));
}

/**
 * True if the caller can perform AT LEAST ONE of the specified permissions.
 */
export function canAny(
  authorities: IAuthority[] | undefined,
  permissions: string[],
): boolean {
  if (permissions.length === 0) return true;
  return permissions.some((perm) => can(authorities, perm));
}

/**
 * True when any of the caller's effective authorities has the given role name.
 */
export function hasRole(
  authorities: IAuthority[] | undefined,
  role: string,
): boolean {
  if (!authorities || authorities.length === 0) return false;
  return authorities.some((authority) => authority.role === role);
}

/**
 * True when any of the caller's effective authorities carries a permission
 * starting with the given prefix (e.g. "pos." matches "pos.sales.create").
 */
export function hasPermissionPrefix(
  authorities: IAuthority[] | undefined,
  prefix: string,
): boolean {
  if (!authorities || authorities.length === 0) return false;
  return authorities.some((authority) =>
    authority.permissions.some(
      (permission) => permission.startsWith(prefix) || permission === "*",
    ),
  );
}

/**
 * Checks whether the user's authorities satisfy the given route or component access requirement.
 */
export function meetsAccessRequirement(
  authorities: IAuthority[] | undefined,
  access?: IAccessRequirement,
): boolean {
  if (!access) return true;

  if (access.anyAuthority) {
    return !!authorities && authorities.length > 0;
  }

  if (access.roles && access.roles.length > 0) {
    const hasAnyRole = access.roles.some((role) => hasRole(authorities, role));
    if (!hasAnyRole) return false;
  }

  if (access.permissions && access.permissions.length > 0) {
    const hasAnyPerm = access.permissions.some((perm) => can(authorities, perm));
    if (!hasAnyPerm) return false;
  }

  if (access.permissionPrefixes && access.permissionPrefixes.length > 0) {
    const hasAnyPrefix = access.permissionPrefixes.some((prefix) =>
      hasPermissionPrefix(authorities, prefix),
    );
    if (!hasAnyPrefix) return false;
  }

  return true;
}

/**
 * Resolves the caller's effective tenancy scope across authorities and selected branch.
 * Hierarchies: platform > business (all branches) > branch.
 */
export function resolveEffectiveScope(
  authorities: IAuthority[] | undefined,
  selectedBranchId?: string,
): IEffectiveScope {
  if (!authorities || authorities.length === 0) {
    return {
      level: "business",
      businessId: null,
      branchId: null,
      isAllBranches: false,
    };
  }

  const platformAuthority = authorities.find(
    (a) => a.scope.business_id === null && a.scope.branch_id === null,
  );
  if (platformAuthority) {
    return {
      level: "platform",
      businessId: null,
      branchId: null,
      isAllBranches: true,
    };
  }

  const businessAuthority = authorities.find((a) => a.scope.business_id !== null);
  const businessId = businessAuthority?.scope.business_id ?? null;

  const branchScoped = authorities.find((a) => a.scope.branch_id !== null);
  const userAssignedBranchId = branchScoped?.scope.branch_id ?? null;

  // If user is locked to a specific branch, they cannot switch away from it
  if (userAssignedBranchId) {
    return {
      level: "branch",
      businessId,
      branchId: userAssignedBranchId,
      isAllBranches: false,
    };
  }

  // User is business-wide (e.g. owner or manager with multi-branch access)
  const isAll =
    !selectedBranchId ||
    selectedBranchId === SCOPE_ALL_VALUE ||
    selectedBranchId === "";

  return {
    level: isAll ? "business" : "branch",
    businessId,
    branchId: isAll ? null : selectedBranchId,
    isAllBranches: isAll,
  };
}

/**
 * Converts an effective scope into the query filter parameters sent to backend endpoints.
 */
export function effectiveScopeParams(
  scope: IEffectiveScope,
): { business_id?: string; branch_id?: string } {
  const params: { business_id?: string; branch_id?: string } = {};
  if (scope.businessId) {
    params.business_id = scope.businessId;
  }
  if (scope.branchId && !scope.isAllBranches) {
    params.branch_id = scope.branchId;
  }
  return params;
}

/**
 * Evaluates whether the user holds genuine Platform Administrator or System Administrator authorities.
 *
 * NOTE: The platform admin redirect and console access are reserved strictly for platform and system
 * administrators. Business admins and business owners hold wildcard or administrative permissions
 * strictly within their tenant (`scope.business_id !== null`) and must always route to the business portal.
 */
export function isPlatformOrSystemAdmin(profile?: {
  email?: string | null;
  authorities?: IAuthority[] | null;
} | null): boolean {
  if (!profile) return false;

  // Dedicated platform bootstrap operator account
  if (profile.email === "admin@shikaly.dev") {
    return true;
  }

  if (!profile.authorities || profile.authorities.length === 0) {
    return false;
  }

  return profile.authorities.some((authority) => {
    // Platform authorities MUST be platform-scoped with no business association
    const isPlatformScope =
      authority.scope?.business_id === null &&
      authority.scope?.branch_id === null;

    if (!isPlatformScope) {
      return false;
    }

    const roleName = (authority.role ?? "").toLowerCase();
    const isPlatformRole =
      roleName.includes("platform") ||
      roleName.includes("system") ||
      roleName.includes("super admin");

    return isPlatformRole;
  });
}

/**
 * Evaluates whether the caller holds an administrative or ownership role within a business tenant.
 * Business admins must always route to the business portal and merchant dashboard, never the platform console.
 */
export function isBusinessAdmin(authorities?: IAuthority[] | null): boolean {
  if (!authorities || authorities.length === 0) return false;

  return authorities.some((authority) => {
    if (!authority.scope?.business_id) return false;
    const roleLower = (authority.role ?? "").toLowerCase();
    return (
      roleLower === "owner" ||
      roleLower.includes("admin") ||
      roleLower.includes("business administrator") ||
      roleLower.includes("manager")
    );
  });
}

