/**
 * Businesses and branches. `/v1/businesses/**` is a 501 stub on the backend today, so these are
 * hand-written from the onboarding spec (§21.2-21.3): confirm them against a real response when
 * MOD-TEN lands.
 */

/** The role a person holds in one business, as the portal and the header show it. */
export type TMembershipRole =
  | "owner"
  | "business_administrator"
  | "manager"
  | "cashier"
  | "stock_clerk";

/** One business the signed-in person belongs to (`GET /v1/businesses`). */
export interface IBusinessMembership {
  id: string;
  name: string;
  status?: "active" | "suspended" | "closed" | string;
  business_code: string | null;
  category: string | null;
  capabilities?: string[];
  country_code: string | null;
  currency: string | null;
  role: TMembershipRole;
  branch_count: number;
  /** Set when the role is tied to one branch (a cashier), so the header shows it read-only. */
  branch_id: string | null;
  /** False until the store setup step has been saved. */
  setup_complete: boolean;
  tax_pricing_mode?: string;
  payment_collection_mode?: "manual_only" | "integrated";
  payment_provider?: string | null;
  vat_registered?: boolean;
  vat_number?: string | null;
  tin?: string | null;
  default_return_window_days?: number;
  phone?: string | null;
  email?: string | null;
  city?: string | null;
  region?: string | null;
}

/** `PUT /v1/businesses/{business}`: the sign-up's store setup step. */
export interface IStoreSetupRequest {
  name?: string;
  business_name?: string;
  country_code: string;
  currency: string;
  business_code: string;
  category: string;
  phone: string | null;
  email?: string | null;
  city?: string | null;
  region?: string | null;
  staff_size?: string | null;
  tax_pricing_mode?: "exclusive" | "inclusive";
  payment_collection_mode?: "manual_only" | "integrated";
  payment_provider?: string | null;
  vat_registered?: boolean;
  vat_number?: string | null;
  /** Fills in the Main Branch registration created (`is_main = true`). */
  main_branch?: {
    name?: string | null;
    region?: string | null;
    city?: string | null;
    digital_address?: string | null;
    phone?: string | null;
    email?: string | null;
  };
}

export interface IChecklistTask {
  id: string;
  title: string;
  description: string;
}

export interface IChecklistResponse {
  business_id: string;
  tasks?: IChecklistTask[];
  branch_id: string | null;
  completed_tasks: string[];
  view_mode: "auto" | "fresh" | "active";
  all_completed: boolean;
  last_updated_at: string | null;
}

export interface IUpdateChecklistPayload {
  branch_id?: string | null;
  completed_tasks: string[];
  view_mode?: "auto" | "fresh" | "active";
}

export interface IToggleChecklistPayload {
  task_id: string;
  branch_id?: string | null;
  done?: boolean;
}

