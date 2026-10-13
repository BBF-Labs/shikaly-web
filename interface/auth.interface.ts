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

/**
 * Sign-in, sign-up and MFA payloads. Hand-written until the backend spec publishes these routes —
 * confirm field names (`identifier` in particular) against a real response before relying on them.
 */

/** `POST /v1/auth/login`: one field takes an email or a phone number. */
export interface ILoginRequest {
  identifier: string;
  password: string;
}

/** Tokens for a finished sign-in (login without MFA, or a passed MFA challenge). */
export interface IAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

/** A login that needs a second step: the ticket the MFA challenge is answered with. */
export interface IMfaPending {
  mfa_required: true;
  mfa_ticket: string;
  available_factors?: string[] | string | null;
}

export type TLoginResult = IAuthTokens | IMfaPending;

/** `POST /v1/auth/register`: the owner's account and the business it opens. */
export interface IRegisterRequest {
  name: string;
  business_name: string;
  identifier: string;
  password: string;
}

/** `POST /v1/auth/mfa/challenge`. `code` is null for a passkey, which sends `credential` instead. */
export interface IMfaChallengeRequest {
  mfa_ticket: string;
  factor: "totp" | "recovery_code" | "sms" | "passkey";
  code: string | null;
  credential?: unknown;
}
