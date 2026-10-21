export type TPayLinkStatus = "open" | "pending" | "paid" | "expired" | "failed";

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
  items?: IPayLinkItem[];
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
}

export interface IPayLookupRequest {
  store_code: string;
  order_number: string;
  phone_last4: string;
}

export interface IPayLookupResult {
  token: string;
}
