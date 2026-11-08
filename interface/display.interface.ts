import type { IPosSale } from "./pos-sell.interface";

export type TDisplayPhase = "idle" | "cart" | "paying" | "paid";

/** The ways a customer can pay on the screen, as the store has them switched on. */
export type TDisplayPayMode = "pay" | "manual_momo" | "split";

export interface IDisplayLine {
  name: string;
  quantity: number;
  total_minor: number;
  image_url?: string | null;
  /** What the cashier took off this line, shown to the customer as a saving. */
  discount_minor?: number;
}

export interface IDisplayTaxLine {
  name: string;
  rate_bp: number;
  amount_minor: number;
}

export interface IDisplayState {
  phase: TDisplayPhase;
  currency?: string | null;
  lines?: IDisplayLine[];
  totals?: { subtotal_minor?: number; discount_minor?: number; tax_minor?: number; total_minor?: number; service_fee_minor?: number };
  tax_lines?: IDisplayTaxLine[];
  pay_url?: string | null;
  message?: string | null;
  order_id?: string | null;
  handover?: boolean;
  pay_path?: string | null;
  sent_at?: number;
  /** Changes whenever the till's cart does, so a customer can only pay for the cart they can see. */
  cart_revision?: string | null;
  /** A signed link to the e-receipt, added by the server once the sale is paid and the receipt exists. */
  receipt_url?: string | null;
}

/** The till's cart as the server needs it to start a customer's payment from the screen. Never shown on the screen. */
export interface IDisplayCheckoutCart {
  items: { variant_id: string; quantity: number; unit_price_minor: number; discount_minor: number }[];
  discount_minor: number;
  discount_approved_by: string | null;
}

export interface IDisplayCheckoutResult {
  pay_url: string;
  pay_path: string;
  amount_minor: number;
}

/** The payment a customer started on the screen, as the till picks it up. */
export interface IDisplayCustomerCheckout {
  revision: string;
  order: IPosSale;
  link: { url: string; token: string; amount_minor: number };
}

export interface IDisplaySnapshot {
  store_name: string;
  shop_code?: string | null;
  tax_pricing_mode?: "inclusive" | "exclusive" | string;
  /** Whether shoppers may pay on this screen for the paired shift: the store setting, or the cashier's override. */
  self_checkout?: boolean;
  pay_modes?: TDisplayPayMode[];
  shift_id?: string | null;
  feedback?: { enabled: boolean; served_by: string | null };
  state: IDisplayState;
  enrol?: { screen_id: string; secret: string };
}

export interface IDisplayPairResult extends Partial<IDisplaySnapshot> {
  status: "paired" | "pending" | "denied";
  token?: string;
  channel?: string;
  claim?: string;
}

export interface IDisplayStandbyResult {
  status: "waiting" | "attach";
  token?: string;
  channel?: string;
}

export interface IDisplayPairing {
  session_id: string;
  code: string;
}

export interface IDisplayStatus {
  code: string;
  paired: boolean;
  online: boolean;
  pending: { label: string } | null;
  customer_checkout?: IDisplayCustomerCheckout | null;
}

export interface IDisplayScreen {
  id: string;
  name: string;
  online: boolean;
}

export interface IFeedbackSubmission {
  rating: number;
  tags: string[];
  comment?: string;
}

export interface IFeedbackAggregate {
  count: number;
  average: number | null;
  distribution: Record<string, number>;
}

export interface IFeedbackReport {
  can_see_all: boolean;
  overall: IFeedbackAggregate;
  staff: (IFeedbackAggregate & { user_id: string; name: string })[];
  recent: { rating: number; tags: string[]; comment: string | null; cashier: string; created_at: string | null }[];
}

export interface IFeedbackSettings {
  enabled: boolean;
  show_cashier_name: boolean;
}
