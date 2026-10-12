"use client";

import { useMemo } from "react";
import type { IAuthority, IAccessRequirement } from "@/interface";
import {
  can,
  canAll,
  canAny,
  hasRole,
  hasPermission,
  hasPermissionPrefix,
  meetsAccessRequirement,
} from "@/lib";

/**
 * Hook providing permission and role evaluation methods for the current user authorities.
 * Implements SRS-IAM-FR-016.
 */
export function useAuthorization(authorities?: IAuthority[]) {
  return useMemo(() => {
    return {
      /** Evaluate if the caller can perform a single permission */
      can: (permission: string) => can(authorities, permission),
      /** Evaluate if the caller can perform all specified permissions */
      canAll: (permissions: string[]) => canAll(authorities, permissions),
      /** Evaluate if the caller can perform any of the specified permissions */
      canAny: (permissions: string[]) => canAny(authorities, permissions),
      /** Check if the caller has a specific role */
      hasRole: (role: string) => hasRole(authorities, role),
      /** Check if the caller has a specific permission */
      hasPermission: (permission: string) => hasPermission(authorities, permission),
      /** Check if the caller has any permission starting with prefix */
      hasPermissionPrefix: (prefix: string) =>
        hasPermissionPrefix(authorities, prefix),
      /** Check if the caller meets an access requirement */
      meetsAccessRequirement: (access?: IAccessRequirement) =>
        meetsAccessRequirement(authorities, access),
    };
  }, [authorities]);
}
