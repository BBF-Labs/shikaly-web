/**
 * The selling screen (§21.4 C3). `/v1/pos/**`, `/v1/products/**`, `/v1/approvals/**`,
 * `/v1/documents/receipts/**` and `/v1/shifts/current` are 501 stubs with no documented bodies, so
 * every shape here is hand-written from the POS, catalogue, approvals and documents module docs —
 * see `.ai/rules/architecture.md`, "POS selling contracts". Money is always integer pesewas.
 */

import type { TMomoNetwork } from "./compliance.interface";
import type { TPayFeeBearer } from "./pay-link.interface";
import type { IProductOption, TVariantOptionValues } from "./product-variants.interface";

/** A batch's expiry, for FEFO and the expired-item override. */
export interface IPosBatch {
  batch_number: string;
  /** `YYYY-MM-DD`. */
  expires_on: string;
}

/** One sellable variant as the till sees it: what a cart line is made of. A product with no options has exactly one. */
export interface IPosSellable {
  variant_id: string;
  product_id: string;
  /** The product's name, without the variant. */
  name: string;
  /** The option values joined for people, e.g. "Red / 128GB"; empty for a product with no options. */
  label: string;
  /** Product name and label, e.g. "iPhone XR, Red / 128GB". */
  display_name: string;
  sku: string;
  barcode: string | null;
  category: string | null;
  unit: string | null;
  price_minor: number;
  stock_qty: number;
  image_url: string | null;
  option_values: TVariantOptionValues;
  /** Pharmacy-regulated: selling an expired batch needs a manager and a recorded reason. */
  is_regulated: boolean;
  is_taxable: boolean;
  /** The batch the till sells from next (FEFO); null for untracked items. */
  batch: IPosBatch | null;
}

/** One product in the till's catalogue, with the variants it can be sold as (`GET /v1/products`). */
export interface IPosProduct {
  id: string;
  name: string;
  category: string | null;
  unit: string | null;
  image_url: string | null;
  options: IProductOption[];
  variants: IPosSellable[];
  price_min_minor: number;
  price_max_minor: number;
  stock_qty: number;
}

/** What a barcode scan resolves to: the product and the exact variant that was scanned. */
export interface IPosBarcodeMatch {
  product: IPosProduct;
  variant: IPosSellable;
}

/** `GET /v1/products` filters. */
export interface IPosProductQuery {
  search?: string;
  category?: string;
  branch_id?: string;
}

/** A discount on a line or the whole sale: a percentage (0-100) or a fixed amount in pesewas. */
export type TPosDiscount =
  { type: "percent"; value: number } | { type: "amount"; value: number };

/** What a manager approved, kept on the line or the cart so the receipt and audit can show it. */
export interface IPosApprovalStamp {
  ticket: string;
  approvedBy: string;
  approvedById: string;
  approverRole: string;
  reason: string | null;
}

/** One cart line. `item` is the variant as it was when it was added. */
export interface IPosCartLine {
  lineId: string;
  item: IPosSellable;
  quantity: number;
  discount: TPosDiscount | null;
  /** Set when a manager approved selling this line (an expired regulated batch). */
  override: IPosApprovalStamp | null;
}

export interface IPosCartState {
  lines: IPosCartLine[];
  cartDiscount: TPosDiscount | null;
  /** The discount a manager approved, in basis points of the gross; discounts up to it need no new PIN. */
  discountApproval: (IPosApprovalStamp & { approvedBps: number }) | null;
}

/** The till's running totals, all in pesewas. */
export interface IPosCartTotals {
  itemCount: number;
  grossMinor: number;
  lineDiscountMinor: number;
  cartDiscountMinor: number;
  discountMinor: number;
  totalMinor: number;
  /** The tax already inside `totalMinor` (prices are tax-inclusive). */
  taxMinor: number;
}

/** Owner-defined selling rules. Defaults live in `lib/pos-policy.ts` until business settings ship. */
export interface IPosPolicy {
  /** The most a cashier may discount a sale without a manager, as a percentage of the gross. */
  cashierDiscountCapPercent: number;
  /** The most a manager may refund while offline; 0 (the default) means no offline refunds. */
  offlineRefundCapMinor: number;
  /** The business type has the `drawer_shifts` capability; without it sales carry no shift. */
  shiftsEnabled: boolean;
  /** Tax already inside prices, in basis points (2000 = 20%), applied to taxable lines. */
  inclusiveTaxBps: number;
}

/** `GET /v1/shifts/current`: the open cash-drawer shift on this till, or null. */
export interface IPosShiftSummary {
  id: string;
  status: "open" | "closed";
  branch_id: string | null;
  cashier_name: string;
  opened_at: string;
  opening_cash_minor: number;
  sales_count: number;
  cash_sales_minor: number;
}

/** A cart line as the backend takes it (checkout and hold). */
export interface IPosLinePayload {
  variant_id: string;
  /** The variant's display name, e.g. "iPhone XR, Red / 128GB". */
  display_name: string;
  quantity: number;
  unit_price_minor: number;
  discount_minor: number;
  override_ticket?: string | null;
}

/** `POST /v1/pos/cart/hold`. */
export interface IPosHoldCartRequest {
  label?: string;
  reason?: string;
  lines: (IPosLinePayload & { discount: TPosDiscount | null })[];
  cart_discount: TPosDiscount | null;
  total_minor: number;
  branch_id?: string;
  device_id?: string;
  shift_id?: string | null;
  operation_id?: string | null;
  items?: ICalculateCartItem[];
}

/** A held cart line as the server returns it. */
export interface IPosHeldLine {
  id?: string;
  product_id: string;
  variant_id: string;
  display_name: string;
  sku?: string | null;
  quantity: number;
  unit_price_minor: number;
  discount_minor?: number;
  discount?: TPosDiscount | null;
}

/** A held cart (`GET /v1/pos/cart/held`, `POST /v1/pos/cart/resume`). */
export interface IPosHeldCart {
  id: string;
  reference?: string;
  reason?: string | null;
  label: string;
  lines: IPosHeldLine[];
  cart_discount: TPosDiscount | null;
  item_count: number;
  total_minor: number;
  held_by: string;
  held_at: string;
}

export type TPosPaymentMethod =
  | "cash"
  | "momo"
  | "card"
  | "mobile_money_manual"
  | "paystack_card"
  | "paystack_mobile_money";

export type TPosProviderNetwork = "MTN" | "VOD" | "AIR";

export type TPosPaymentLegStatus = "succeeded" | "pending" | "failed";

export interface IPosPayment {
  method: TPosPaymentMethod;
  amount_minor: number;
  /** Cash handed over; change is `tendered_minor - amount_minor`. */
  tendered_minor?: number;
  momo_network?: TMomoNetwork;
  /** The MoMo transaction ID the cashier read off the customer's confirmation. */
  reference?: string | null;
  /** The customer's mobile money wallet; required for `paystack_mobile_money`. */
  wallet_number?: string;
  /** The provider's network code for `paystack_mobile_money`. */
  network?: TPosProviderNetwork;
  email?: string;
  /** Set by the server on a checkout response: whether this part has been collected. */
  status?: TPosPaymentLegStatus;
}

export type TPosOrderStatus = "awaiting_payment" | "completed" | "voided";

export type TPosPaymentState = "pending" | "succeeded" | "failed" | "abandoned";

export interface IPosMomoPrompt {
  provider: string;
  network: string;
  message: string;
}

/** The provider charge behind an order that is waiting for a card or mobile money payment. */
export interface IPosPendingPayment {
  transaction_id: string;
  reference: string;
  status: TPosPaymentState;
  authorization_url: string | null;
  momo_prompt: IPosMomoPrompt | null;
  amount_minor: number;
  /** The platform fee the customer pays on top of `amount_minor`; 0 when the business bears it. */
  service_fee_minor?: number;
  fee_bearer?: TPayFeeBearer;
  /** What the customer is charged: `amount_minor + service_fee_minor`. */
  charged_minor?: number;
  currency: string;
  failure_reason: string | null;
  /** ISO timestamp after which the charge can no longer be completed. */
  expires_at: string | null;
}

/** One item in a cart calculation request (`POST /v1/pos/cart`). */
export interface ICalculateCartItem {
  variant_id: string;
  quantity: number;
  unit_price_minor?: number | null;
  discount_minor?: number | null;
  tax_rate_bp?: number | null;
  batch_id?: string | null;
}

/** `POST /v1/pos/cart` request body. */
export interface ICalculateCartRequest {
  items: ICalculateCartItem[];
  discount_minor?: number | null;
  currency?: string | null;
}

export interface ICalculatedCartTaxDetail {
  rate_bp: number;
  amount_minor: number;
}

export interface ICalculatedCartLine {
  product_id: string;
  variant_id: string;
  product_name: string;
  display_name: string;
  sku: string;
  unit: string;
  batch_id: string | null;
  quantity: number;
  unit_price_minor: number;
  discount_minor: number;
  tax_rate_bp: number;
  tax_minor: number;
  tax_detail: ICalculatedCartTaxDetail | null;
  total_minor: number;
}

/** `POST /v1/pos/cart` response data. */
export interface ICalculateCartResponse {
  tax_lines?: { name: string; rate_bp: number; amount_minor: number }[];
  lines: ICalculatedCartLine[];
  subtotal_minor: number;
  discount_minor: number;
  tax_minor: number;
  total_minor: number;
  currency: string;
}

/** `POST /v1/pos/checkout`, sent with an `Idempotency-Key` header. */
export interface IPosCheckoutRequest {
  operation_id?: string;
  branch_id?: string;
  device_id?: string;
  /** Null when the business has no cash-drawer shifts. */
  shift_id: string | null;
  order_id?: string | null;
  device_time?: string | null;
  items?: ICalculateCartItem[];
  lines?: IPosLinePayload[];
  discount_minor?: number | null;
  cart_discount_minor?: number;
  currency?: string | null;
  discount_override_ticket?: string | null;
  discount_approved_by?: string | null;
  payments: IPosPayment[];
  /** Starts the sale unpaid so the customer can pay from a link. */
  pay_by_link?: boolean;
  /** Set when the sale was rung up offline and is being synced later. */
  offline_recorded_at?: string | null;
}

/** One receipt line, with what has already been refunded. */
export interface IPosReceiptLine {
  id: string;
  product_id: string;
  variant_id: string;
  /** The variant's display name at the time of sale, e.g. "iPhone XR, Red / 128GB". */
  display_name: string;
  sku?: string | null;
  quantity: number;
  unit_price_minor: number;
  discount_minor: number;
  total_minor: number;
  refunded_qty: number;
}

/** A completed sale, which is also its receipt (`POST /v1/pos/checkout`, `GET /v1/documents/receipts/{receipt}`). */
export interface IPosSale {
  id: string;
  order_number: string;
  receipt_id: string;
  receipt_number: string;
  /** Public link for the digital receipt; null until a sale rung up offline has synced. */
  receipt_url: string | null;
  status: string;
  business_name: string;
  branch_name: string;
  cashier_name: string;
  lines: IPosReceiptLine[];
  subtotal_minor: number;
  discount_minor: number;
  tax_minor: number;
  total_minor: number;
  paid_minor: number;
  change_minor: number;
  payments: IPosPayment[];
  overrides?: { type: string; approved_by: string; variant_id?: string }[];
  created_at: string;
  /** The order's id; absent on a sale rung up offline that has not synced yet. */
  order_id?: string;
  /** The provider charge, when the sale has a card or mobile money part; null otherwise. */
  payment?: IPosPendingPayment | null;
}

/** `POST /v1/pos/checkout` outcome: a finished sale, or an order waiting on a provider payment. */
export type TPosCheckoutResult =
  | { kind: "completed"; sale: IPosSale }
  | { kind: "awaiting"; order: IPosSale; payment: IPosPendingPayment }
  | { kind: "link"; order: IPosSale };

export interface IPosPaymentLink {
  amount_minor: number;
  url: string;
  token: string;
  expires_at: string;
}

/** `POST /v1/pos/orders/{order}/payment/cancel`: the order is voided, or it turned out the provider had been paid. */
export type TPosCancelPaymentResult =
  | { kind: "cancelled"; order: IPosSale }
  | { kind: "completed"; sale: IPosSale };

/** What a manager PIN unlocks. */
export type TPosApprovalAction =
  "pos.discount" | "pos.expired_item" | "pos.refund" | "pos.offline_refund";

/** `POST /v1/approvals/requests` with the manager's PIN: decided on the spot, in person. */
export interface IManagerApprovalRequest {
  action_type: TPosApprovalAction;
  manager_pin: string;
  reason: string | null;
  details: Record<string, unknown>;
}

/** An approved request carries a single-use override ticket for the action it approved. */
export interface IManagerApproval {
  id: string;
  action_type: TPosApprovalAction;
  status: "approved";
  ticket: string;
  approved_by: { id: string; name: string; role: string };
  reason: string | null;
  decided_at: string;
  expires_at: string;
}

/** `POST /v1/pos/returns`. */
export interface IPosReturnRequest {
  order_id: string;
  items: { variant_id: string; quantity: number }[];
  reason: string;
  approved_by: string | null;
}

export interface IPosReturnResult {
  id: string;
  order_id: string;
  total_minor: number;
  currency: string;
  approved_by: string | null;
  returned_at: string;
  created_at: string;
  /** The refund receipt's number and document id; null if it could not be issued. */
  receipt_number?: string | null;
  document_id?: string | null;
}

export type TReceiptChannel = "sms" | "email";

/** `POST /v1/documents/receipts/{receipt}/send`. */
export interface IReceiptSendRequest {
  receipt: string;
  channel: TReceiptChannel;
  recipient: string;
}

export type TOfflineSaleStatus = "pending" | "syncing" | "failed" | "conflict";

export interface IOfflineSaleEntry {
  operationId: string;
  request: IPosCheckoutRequest;
  preview: IPosSale;
  status: TOfflineSaleStatus;
  attempts: number;
  lastError: string | null;
  shiftId: string | null;
  queuedAt: string;
  lastAttemptAt: string | null;
}
