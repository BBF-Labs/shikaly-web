/**
 * Payouts verification (Journey 4, MOD-CMP). The backend routes `GET /v1/compliance/status`,
 * `POST|GET /v1/compliance/documents` and `POST /v1/compliance/review` as 501 stubs, and the draft
 * and settlement routes don't exist yet, so every shape here is hand-written from the onboarding
 * spec (§21.5): confirm them against real responses when MOD-CMP lands.
 */

/** Where the business is in verification. `approved` is shown as "Active". */
export type TVerificationStatus =
  | "not_started"
  | "in_progress"
  | "submitted"
  | "under_review"
  | "needs_changes"
  | "approved";

/** The three sections the owner fills in before review. */
export type TComplianceStep = "business_registration" | "tax" | "settlement_account";

export type TRegistrationType = "sole_proprietorship" | "partnership" | "company";

export type TSettlementMethod = "bank" | "momo";

export type TMomoNetwork = string;

export type TComplianceDocumentType = "registration_certificate";

/** Ways a shop takes money. Cash and manual MoMo are live from registration. */
export type TPaymentChannel = "cash" | "manual_momo" | "card" | "automated_momo" | "bank_settlement";

/** Registrar-General (ORC) registration. */
export interface IBusinessRegistration {
  registration_number: string;
  registration_type: TRegistrationType;
  certificate_document_id: string | null;
}

/** GRA tax identity. */
export interface ITaxDetails {
  tin: string;
  vat_registered: boolean;
  vat_number: string | null;
}

/** Where settlements land, as the backend returns it: the number is masked. */
export interface ISettlementAccount {
  method: TSettlementMethod;
  bank_code: string | null;
  momo_network: TMomoNetwork | null;
  account_number_masked: string;
  account_name: string;
  updated_at: string;
}

/** A reviewer's request for a change, pinned to a section and, when it can be, a field. */
export interface IReviewNote {
  step: TComplianceStep | null;
  field: string | null;
  message: string;
}

/** One status change, for the review timeline. */
export interface IVerificationEvent {
  status: TVerificationStatus;
  at: string;
  note: string | null;
}

/** `POST /v1/compliance/submit` request body. */
export interface ISubmitVerificationRequest {
  business_id: string;
}

/** `POST /v1/compliance/submit` response data. */
export interface ISubmitVerificationResponse {
  id: string;
  business_id: string;
  status: string;
  submitted_at: string;
  documents_count: number;
}

/** `GET /v1/compliance/status`: the whole verification record of the business in scope. */
export interface IComplianceStatus {
  id?: string;
  business_id?: string;
  status: TVerificationStatus;
  /** True once a section has been saved complete. */
  steps: Record<TComplianceStep, boolean>;
  business_registration: IBusinessRegistration | null;
  tax: ITaxDetails | null;
  settlement_account: ISettlementAccount | null;
  /** Which payment channels are switched on right now. */
  channels: Record<TPaymentChannel, boolean>;
  review_notes: IReviewNote[];
  timeline: IVerificationEvent[];
  submitted_at: string | null;
  decided_at: string | null;
  can_accept_live_payments?: boolean;
  documents_count?: number;
  required_documents?: string[];
  missing_documents?: string[];
  has_expired_documents?: boolean;
  expired_documents?: string[];
}

/** `PUT /v1/compliance/profile` (planned): saves the registration or tax section. */
export interface IComplianceProfileRequest {
  business_registration?: IBusinessRegistration;
  tax?: ITaxDetails;
}

/** `PUT /v1/compliance/settlement-account` (planned), sent with an `X-Step-Up-Ticket`. */
export interface ISettlementAccountRequest {
  method: TSettlementMethod;
  bank_code: string | null;
  momo_network: TMomoNetwork | null;
  account_number: string;
  account_name: string;
}

/** An uploaded verification document (`POST /v1/compliance/documents`, multipart). */
export interface IComplianceDocument {
  id: string;
  type: TComplianceDocumentType;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  uploaded_at: string;
}

export interface IUploadComplianceDocumentRequest {
  type: TComplianceDocumentType;
  file: File;
}

export interface IReviewComplianceRequest {
  business_id: string;
  decision: "approved" | "rejected";
  notes?: string | null;
  reason?: string | null;
  approval_id?: string | null;
}

export interface IComplianceReviewResponse {
  review: {
    id: string;
    verification_id: string;
    decision: string;
    notes?: string | null;
    decided_at: string;
  };
  verification: {
    id: string;
    business_id: string;
    status: string;
    reason?: string | null;
    decided_at?: string | null;
    can_accept_live_payments: boolean;
  };
}

export interface IComplianceExportRecord {
  business_id: string;
  verification_id: string;
  current_status: string;
  reason?: string | null;
  submitted_at?: string | null;
  decided_at?: string | null;
  documents: Array<{
    id: string;
    doc_type: string;
    doc_number?: string | null;
    issued_on?: string | null;
    expires_on?: string | null;
    is_expired: boolean;
    storage_key: string;
    created_at: string;
  }>;
  reviews: Array<{
    id: string;
    reviewer_user_id: string;
    decision: string;
    notes?: string | null;
    approval_id?: string | null;
    decided_at: string;
  }>;
  exported_by_user_id: string;
  exported_at: string;
}
