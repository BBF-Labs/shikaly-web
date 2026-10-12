/**
 * Authority and authorization interfaces for Shikaly.
 * Role hierarchy and tenant/branch scoping.
 */

export interface IScope {
  business_id: string | null;
  branch_id: string | null;
}

export interface IAuthority {
  id: string;
  role: string;
  scope: IScope;
  permissions: string[];
}

export type TScopeLevel = "platform" | "business" | "branch";

export interface IEffectiveScope {
  level: TScopeLevel;
  businessId: string | null;
  branchId: string | null;
  isAllBranches: boolean;
}

export interface IAccessRequirement {
  anyAuthority?: boolean;
  roles?: string[];
  permissions?: string[];
  permissionPrefixes?: string[];
}

export interface IUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  business_id?: string;
  branch_id?: string;
  authorities?: IAuthority[];
}
