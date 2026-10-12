import type { ReactNode } from "react";
import type { IAuthority, IAccessRequirement } from "@/interface";
import { can, meetsAccessRequirement } from "@/lib";

export interface RequirePermissionProps {
  authorities?: IAuthority[];
  permission?: string;
  access?: IAccessRequirement;
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Pure authorization wrapper component.
 * Conditionally renders children if authorities meet permission or access requirements.
 */
export function RequirePermission({
  authorities,
  permission,
  access,
  children,
  fallback = null,
}: RequirePermissionProps) {
  let allowed = true;

  if (permission && !can(authorities, permission)) {
    allowed = false;
  }

  if (access && !meetsAccessRequirement(authorities, access)) {
    allowed = false;
  }

  return <>{allowed ? children : fallback}</>;
}
