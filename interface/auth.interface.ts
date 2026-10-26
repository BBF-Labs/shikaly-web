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

/** `POST /v1/auth/pin-login`: the chosen staff member's PIN on a paired till. */
export interface ICashierPinLoginRequest {
  user_id: string;
  pin: string;
  business_id: string;
  branch_id: string;
  device_id: string;
}

/** `GET /v1/auth/pin-login/staff` query: the till whose staff are listed. */
export interface IPinLoginStaffParams {
  business_id: string;
  branch_id: string;
  device_id: string;
}

/** One active staff member with a PIN in the till's branch; `user_id` is sent back, never shown. */
export interface IPinLoginStaff {
  user_id: string;
  display_name: string;
  role_label: string;
}

/** What a refused PIN sign-in means for the keypad: the server owns the attempt counter and lockout. */
export type TPinLoginFailure =
  | { kind: "wrong_pin"; message: string; attemptsRemaining: number | null }
  | { kind: "locked"; message: string; retryAfterSeconds: number }
  | { kind: "other"; message: string };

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

/**
 * `POST /v1/auth/register`: the owner's account and the business it opens. The backend takes one
 * `identifier` (the email here); `phone` and `password_confirmation` are sent for when it reads
 * them, and are ignored until then.
 */
export interface IRegisterRequest {
  name: string;
  business_name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
}

/** `POST /v1/auth/register` (201): raised MFA ticket or signed in straight away, with the new business's id. */
export interface IRegisterResult extends Partial<IAuthTokens>, Partial<IMfaPending> {
  user: { id: string; name: string; email: string | null; phone: string | null };
  business_id: string;
}

export type TVerificationChannel = "email" | "sms";

/** Planned `POST /v1/auth/verify/send`. */
export interface IVerificationSendRequest {
  mfa_ticket: string;
  channel: TVerificationChannel;
}

/** Planned `POST /v1/auth/verify`. */
export interface IVerificationConfirmRequest {
  channel: TVerificationChannel;
  code: string;
}

/** `POST /v1/auth/mfa/challenge`. `code` is null for a passkey, which sends `credential` instead. */
export interface IMfaChallengeRequest {
  mfa_ticket: string;
  factor: "totp" | "recovery_code" | "sms" | "passkey";
  code: string | null;
  credential?: unknown;
}

/** `GET /v1/me` (`GetMyProfile` on the backend). */
export interface IProfile {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  status: string;
  email_verified: boolean;
  two_factor_enabled: boolean;
  two_factor_provider?: string | null;
  passkeys_count: number;
  authorities: IAuthority[];
  created_at: string | null;
}

export interface IPasskeyOptionsResponse {
  challenge_ticket: string;
  options: Record<string, unknown>;
}

export interface IPasskeyLoginRequest {
  challenge_ticket: string;
  credential: unknown;
  device_id?: string | null;
}

export interface IPasskeyRegisterRequest {
  challenge_ticket: string;
  name: string;
  credential: unknown;
}

export interface IPasskeyItem {
  id: string;
  name: string;
  credential_id: string;
  last_used_at: string | null;
  created_at: string | null;
}

export interface IUpdateProfileRequest {
  name?: string;
  email?: string;
  phone?: string;
}

export interface IChangePasswordRequest {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export interface IAuthSession {
  id: string;
  name: string | null;
  device_id: string | null;
  abilities: string[];
  last_used_at: string | null;
  expires_at: string | null;
  created_at: string | null;
  current: boolean;
}

export interface ITwoFactorSetup {
  svg: string;
  url: string;
  secret: string;
  recovery_codes: string[];
  two_factor_confirmed: boolean;
  two_factor_provider?: string | null;
  inferred_provider?: string | null;
}

export interface ITwoFactorConfirmResponse {
  two_factor_enabled: boolean;
  two_factor_provider?: string | null;
  confirmed_at?: string;
  recovery_codes: string[];
}

export interface IRecoveryCodesResponse {
  recovery_codes: string[];
}

export interface IForgotPasswordRequest {
  identifier: string;
}

export interface IResetPasswordRequest {
  identifier: string;
  code: string;
  password: string;
  password_confirmation: string;
  reset_ticket?: string;
}


