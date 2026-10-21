export type TPayLinkStatus = "open" | "pending" | "paid" | "expired" | "failed";

export type TPayMode = "pay" | "manual_momo" | "split";

export interface IPayShare {
  token: string;
  amount_minor: number;
  path: string;
}

export interface IManualClaim {
  id: string;
  amount_minor: number;
  created_at: string | null;
}

export type TPayChannel = "card" | "mobile_money";

export type TPayFeeBearer = "customer" | "merchant";

export type TPayCheckoutMode = "inline" | "redirect" | "momo_prompt";

export interface IPayLinkItem {
  name: string;
  quantity: number;
  total_minor: number;
}

export interface IPayLink {
  store_name: string;
  order_ref: string;
  amount_minor: number;
  fee_minor: number;
  total_minor: number;
  currency: string;
  fee_bearer: TPayFeeBearer;
  status: TPayLinkStatus;
  expires_at: string | null;
  allowed_channels: TPayChannel[];
  allowed_modes?: TPayMode[];
  manual_momo?: { number: string; name: string } | null;
  due_minor?: number;
  items?: IPayLinkItem[];
  receipt_url?: string | null;
}

export interface IPayCheckoutRequest {
  channel: TPayChannel;
  customer_phone?: string;
  network?: string;
  customer_email?: string;
}

export interface IPayMomoPrompt {
  provider: string;
  network: string;
  message: string;
}

export interface IPayCheckout {
  mode: TPayCheckoutMode;
  access_code?: string | null;
  authorization_url?: string | null;
  reference: string;
  momo_prompt?: IPayMomoPrompt | null;
  status: TPayLinkStatus;
  expires_at: string | null;
}

export interface IPayLinkStatus {
  status: TPayLinkStatus;
  paid_at?: string | null;
  failure_reason?: string | null;
  manual_claim?: "claimed" | null;
}

export interface IPayLookupRequest {
  query: string;
}

export interface IPayTrackStep {
  key: string;
  title: string;
  description: string;
  state: "done" | "current" | "upcoming" | "attention";
  at: string | null;
}

export interface IPayTrackOrder {
  order_ref: string;
  store_name: string;
  total_minor: number;
  currency: string;
  status: "paid" | "cancelled" | "awaiting_payment" | string;
  placed_at: string | null;
  track: { order: string; query: string };
}

export interface IPayTrackSearch {
  orders: IPayTrackOrder[];
}

export interface IPayTrackDetail extends IPayTrackOrder {
  steps: IPayTrackStep[];
  pay_token: string | null;
  receipt_url: string | null;
}
