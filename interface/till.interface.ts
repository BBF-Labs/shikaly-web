import type { IAuthority, IAuthTokens } from "./auth.interface";
import type { IPosCheckoutRequest, IPosSale } from "./pos-sell.interface";
import type { TPaperWidthMm } from "./sync.interface";

/** `POST /v1/sync/devices/pairing-codes`: a manager asks for a one-time till code. */
export interface ICreatePairingCodeRequest {
  branch_id: string;
  till_name?: string | null;
}

/** The code a new till types in (or scans): 8 characters, 10 minutes, single use. */
export interface ITillPairingCode {
  code: string;
  expires_at: string;
  expires_in_seconds: number;
  till_name: string | null;
  branch: { id: string; name: string };
}

/** `DELETE /v1/sync/devices/{id}`. */
export interface IRevokeDeviceResult {
  device_id: string;
  revoked: boolean;
  revoked_at: string | null;
}

/** `POST /v1/till/claim/preview`: who the code pairs this till to, before it is used. */
export interface ITillClaimPreview {
  business: { name: string | null; logo_url: string | null };
  branch: { name: string | null };
  till_name: string | null;
  expires_at: string;
}

export interface ITillClaimRequest {
  code: string;
  device_name?: string | null;
  platform?: string | null;
}

/** `POST /v1/till/claim` (201): the device token is returned once. */
export interface ITillClaimResult {
  device_token: string;
  device: { id: string; name: string; branch_id: string; business_id: string; registered_at?: string | null };
  business: {
    id: string;
    name: string | null;
    logo_url: string | null;
    currency: string | null;
    country_code: string | null;
  };
  branch: { id: string; name: string; code: string | null };
  // This device's random salt for offline PIN verifiers; returned once here and again in the bootstrap.
  offline_salt?: string | null;
}

/** What this browser remembers about its till pairing (IndexedDB `meta.identity`). */
export interface ITillIdentity {
  device_id: string;
  device_token: string;
  name: string;
  business_id: string;
  business_name: string;
  business_logo_url: string | null;
  currency: string | null;
  country_code: string | null;
  branch_id: string;
  branch_name: string;
  paired_at: string;
  // The till's receipt roll width, kept here so offline receipts print on the right paper.
  paper_width_mm?: TPaperWidthMm;
  offline_salt?: string | null;
}

export type TTillSection =
  | "business"
  | "branch"
  | "settings_tax"
  | "categories"
  | "products"
  | "payment_methods"
  | "staff_login"
  | "open_shift";

export interface ITillSectionPagination {
  page: number;
  per_page: number;
  total: number;
  last_page: number;
  has_more: boolean;
}

/** `GET /v1/till/bootstrap?section=`. */
export interface ITillSectionResponse<T = Record<string, unknown>> {
  section: TTillSection;
  version: string;
  data: T;
  pagination?: ITillSectionPagination;
}

/** One product as the bootstrap sends it, with its variants priced and counted for the branch. */
export interface ITillProduct {
  id: string;
  name: string;
  description: string | null;
  unit: string | null;
  category_id: string | null;
  category: string | null;
  options: { name: string; values: string[] }[];
  tracks_batches: boolean;
  prescription_class: string;
  is_returnable: boolean;
  return_window_days: number | null;
  image_url: string | null;
  variants: {
    id: string;
    label: string | null;
    display_name: string | null;
    option_values: Record<string, string>;
    sku: string | null;
    barcode: string | null;
    is_default: boolean;
    price_minor: number | null;
    currency: string | null;
    low_stock_threshold: number | null;
    image_url: string | null;
    stock_quantity: number;
  }[];
}

/** A section as the till keeps it in IndexedDB. Products live in their own store. */
export interface ITillStoredSection {
  section: TTillSection;
  version: string;
  data: Record<string, unknown>;
  fetched_at: string;
}

/** `GET /v1/till/bootstrap/changes?since=`. */
export interface ITillChanges {
  cursor: string;
  versions: Record<TTillSection, string>;
  changed: TTillSection[];
  generated_at: string;
}

export interface ITillPinLoginRequest {
  phone: string;
  pin: string;
}

/** `POST /v1/till/pin-login`: the cashier's session on this till. */
export interface ITillPinLoginResult extends IAuthTokens {
  user: { id: string; name: string | null; phone: string | null };
  access_token_expires_at?: string;
  refresh_token_expires_at?: string;
}

/** A cashier's offline PIN verifier on this till (IndexedDB `pin_verifiers`, keyed by phone). */
export interface IOfflinePinVerifier {
  phone: string;
  user_id: string;
  name: string;
  authorities: IAuthority[];
  hash: string;
  iterations: number;
  saved_at: string;
}

/** Who is signed in on this till without a server session (offline PIN sign-in). */
export interface IOfflineCashier {
  user_id: string;
  name: string;
  phone: string;
  started_at: string;
}

export type TOutboxKind = "sale" | "shift_open" | "shift_close" | "refund" | "cash_movement";

export type TOutboxStatus = "pending" | "syncing" | "failed" | "conflict";

/**
 * One till write waiting to reach the server (IndexedDB `outbox`). A sale keeps its checkout
 * request and the receipt shown at the counter; every other kind carries its sync payload.
 */
export interface IOutboxEntry {
  operationId: string;
  kind: TOutboxKind;
  status: TOutboxStatus;
  attempts: number;
  lastError: string | null;
  shiftId: string | null;
  queuedAt: string;
  lastAttemptAt: string | null;
  amountMinor: number | null;
  reference: string | null;
  dependsOn: string | null;
  cashierUserId: string | null;
  // Rung up by a cashier who signed in offline; sent as `offline_session: true`.
  offlineSession?: boolean;
  request: IPosCheckoutRequest | null;
  preview: IPosSale | null;
  payload: Record<string, unknown> | null;
}
