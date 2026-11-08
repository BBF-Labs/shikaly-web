/**
 * Payments & Settlement Subaccount interfaces (MOD-PAY).
 * Corresponds to `/v1/payments/*` OpenAPI contracts.
 */

export interface ISetupSubaccountRequest {
  account_name: string;
  account_number: string;
  settlement_bank: string;
  percentage_charge?: number | null;
  provider?: string | null;
}

export interface ISubaccountResponse {
  id: string;
  business_id: string;
  provider: string;
  provider_code: string;
  account_name: string;
  account_number: string | null;
  settlement_bank: string | null;
  status: string;
  verified_at: string | null;
  created_at: string;
}

export type TBankItemType = "bank" | "mobile_money";

export interface IBankItem {
  name: string;
  code: string;
  type: TBankItemType;
  country: string;
  currency: string;
}

export interface IResolveBankResponse {
  account_number: string;
  account_name: string;
  bank_id?: number | string;
}

export interface IChargeRequest {
  order_id: string;
  amount_minor: number;
  channel: "card" | "mobile_money";
  idempotency_key: string;
  customer_email?: string | null;
  customer_phone?: string | null;
  provider?: string | null;
  subaccount_id?: string | null;
  currency?: string | null;
}

export interface IRefundRequest {
  transaction_id: string;
  amount_minor?: number | null;
  reason?: string | null;
  idempotency_key?: string | null;
}

export interface IDailyReconciliationResponse {
  date: string;
  total_transactions: number;
  total_amount_minor: number;
  settled_amount_minor: number;
  status: string;
}
