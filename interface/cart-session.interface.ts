export type TCartSessionStatus = "draft" | "waiting" | "serving" | "paying" | "paid" | "done" | "expired" | "cancelled";

export type TCartSessionSource = "phone" | "counter_screen" | "till";

export interface ICartSessionLine {
  product_id: string;
  variant_id: string;
  name: string;
  /** Product and variant, e.g. "iPhone XR, Red / 128GB". */
  display_name: string;
  image_url: string | null;
  quantity: number;
  unit_price_minor: number;
  total_minor: number;
  requires_pharmacist: boolean;
  added_by: string;
}

export interface ICartSession {
  id: string;
  source: TCartSessionSource;
  status: TCartSessionStatus;
  revision: number;
  branch_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  claimed_by: string | null;
  claimed_at: string | null;
  approved_by: string | null;
  approved_at: string | null;
  needs_pharmacist: boolean;
  approved: boolean;
  currency: string;
  item_count: number;
  subtotal_minor: number;
  discount_minor: number;
  tax_minor: number;
  total_minor: number;
  order_id: string | null;
  expires_at: string;
  last_activity_at: string;
  created_at: string | null;
  lines: ICartSessionLine[];
}

export interface ICartSessionChange {
  type: "added" | "changed" | "removed" | "approval_cleared" | "unavailable";
  variant_id?: string;
  name?: string;
  from?: number;
  to?: number;
}

export interface ICartSessionActivity {
  revision: number;
  type: string;
  actor: string;
  actor_id: string | null;
  data: { changes?: ICartSessionChange[]; order_id?: string } | null;
  at: string | null;
}

export interface ICartSessionSnapshot {
  changed: boolean;
  revision: number;
  session: ICartSession | null;
  activity: ICartSessionActivity[];
}

export type TCartOp =
  | { type: "add"; variant_id: string; quantity: number }
  | { type: "set_qty"; variant_id: string; quantity: number }
  | { type: "remove"; variant_id: string };

export interface ICartOpsRequest {
  ops: TCartOp[];
  idempotency_key?: string;
}

export interface ICustomerCartLine {
  product_id: string;
  variant_id: string;
  name: string;
  display_name: string;
  image_url: string | null;
  quantity: number;
  unit_price_minor: number;
  total_minor: number;
  requires_pharmacist: boolean;
}

/** A shared cart as its customer sees it: no staff identities, just where it stands. */
export interface ICustomerCartSession {
  id: string;
  status: TCartSessionStatus;
  revision: number;
  being_served: boolean;
  customer_name: string | null;
  customer_phone: string | null;
  needs_pharmacist: boolean;
  approved: boolean;
  currency: string;
  item_count: number;
  subtotal_minor: number;
  discount_minor: number;
  tax_minor: number;
  total_minor: number;
  expires_at: string;
  lines: ICustomerCartLine[];
}

export interface ICustomerCartSnapshot {
  changed: boolean;
  revision: number;
  cart: ICustomerCartSession | null;
}

export interface IStartedCustomerCart {
  token: string;
  cart: ICustomerCartSession;
}

export interface ICustomerCartPayment {
  pay_url: string;
  pay_path?: string;
  total_minor: number;
  cart: ICustomerCartSession;
}

export interface ISubmitCustomerCartRequest {
  name?: string;
  phone?: string;
  note?: string;
}
