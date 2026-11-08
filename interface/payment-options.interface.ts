import type { TPayFeeBearer } from "./pay-link.interface";

/** How a customer may pay on their own screen. Set once per store, never per sale. */
export interface IPaymentOptions {
  /** Card and MoMo through the payment provider. */
  online: boolean;
  /** Pay to the store's own MoMo number and send the transaction ID. */
  manual_momo: boolean;
  /** Share the bill between several payers. */
  split: boolean;
  manual_momo_number: string | null;
  /** True once a MoMo number exists, so the manual option can actually be shown. */
  manual_momo_available: boolean;
  /** Customers may pay on their own phone and collect without queueing at the till. */
  self_checkout: boolean;
  /** Who pays the platform fee on an online payment. */
  fee_bearer: TPayFeeBearer;
  /** The platform fee that applies to this business, in basis points. */
  platform_fee_bp: number;
}

/** What this shift allows on the customer screen: the store's setting unless the cashier overrides it. */
export interface IShiftSettings {
  shift_id: string;
  self_checkout_override: boolean | null;
  self_checkout: boolean;
  business_default: boolean;
}

export interface IUpdatePaymentOptionsRequest {
  online: boolean;
  manual_momo: boolean;
  split: boolean;
  manual_momo_number: string | null;
  self_checkout: boolean;
  fee_bearer?: TPayFeeBearer;
}
