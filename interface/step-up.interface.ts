/**
 * Step-up re-authentication (`POST /v1/auth/step-up`, SRS-IAM-FR-020..023). Mirrors the backend's
 * `StepUpRequest` rules and `PerformStepUp` result.
 */

/** The sensitive action a ticket is issued for (the backend's `StepUpActionType`). */
export type TStepUpAction =
  | "change_settlement_account"
  | "change_roles_or_permissions"
  | "disable_two_factor"
  | "system_admin_action"
  | "refund_or_void"
  | "bulk_price_change"
  | "data_export"
  | "manage_passkeys"
  | "issue_personal_access_token";

export type TStepUpFactor = "password" | "totp" | "recovery_code" | "passkey";

export interface IStepUpRequest {
  action_type: TStepUpAction;
  factor: TStepUpFactor;
  code: string | null;
  business_id?: string | null;
}

/** A single-use ticket, valid for 10 minutes, sent back as `X-Step-Up-Ticket`. */
export interface IStepUpTicket {
  ticket: string;
  action_type: TStepUpAction;
  expires_at: string;
}
