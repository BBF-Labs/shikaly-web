import type {
  IApiEnvelope,
  IBankItem,
  IChargeRequest,
  IDailyReconciliationResponse,
  IRefundRequest,
  IResolveBankResponse,
  ISetupSubaccountRequest,
  ISubaccountResponse,
} from "@/interface";
import { PAYMENTS_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/payments/subaccount` — retrieve the business settlement subaccount details. */
export async function getSubaccountRequest(provider?: string): Promise<ISubaccountResponse> {
  const res = await Axios.get<IApiEnvelope<ISubaccountResponse>>(PAYMENTS_ENDPOINTS.subaccount, {
    params: provider ? { provider } : undefined,
  });
  return res.data.data;
}

/** `POST /v1/payments/subaccount` — configure or update the business payment settlement subaccount. */
export async function setupSubaccountRequest(
  body: ISetupSubaccountRequest,
  stepUpTicket?: string,
): Promise<ISubaccountResponse> {
  const res = await Axios.post<IApiEnvelope<ISubaccountResponse>>(
    PAYMENTS_ENDPOINTS.subaccount,
    body,
    stepUpTicket ? { headers: { "X-Step-Up-Ticket": stepUpTicket } } : undefined,
  );
  return res.data.data;
}

/** `GET /v1/payments/banks` — list supported settlement banks and mobile money institutions. */
export async function getBanksRequest(country?: string): Promise<IBankItem[]> {
  const res = await Axios.get<IApiEnvelope<IBankItem[]>>(PAYMENTS_ENDPOINTS.banks, {
    params: country ? { country } : undefined,
  });
  return unwrapArray<IBankItem>(res.data);
}

/** `GET /v1/payments/banks/resolve` — resolve bank account number or mobile money number. */
export async function resolveBankRequest(
  account_number: string,
  bank_code: string,
): Promise<IResolveBankResponse> {
  const res = await Axios.get<IApiEnvelope<IResolveBankResponse>>(PAYMENTS_ENDPOINTS.resolveBank, {
    params: { account_number, bank_code },
  });
  return res.data.data;
}

/** `POST /v1/payments/charge` — initiate a card or mobile money charge. */
export async function chargePaymentRequest(body: IChargeRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(PAYMENTS_ENDPOINTS.charge, body);
  return res.data.data;
}

/** `GET /v1/payments/reconciliation/daily` — generate daily payment and settlement reconciliation report. */
export async function getDailyReconciliationRequest(
  date?: string,
): Promise<IDailyReconciliationResponse> {
  const res = await Axios.get<IApiEnvelope<IDailyReconciliationResponse>>(
    PAYMENTS_ENDPOINTS.dailyReconciliation,
    {
      params: date ? { date } : undefined,
    },
  );
  return res.data.data;
}

/** `POST /v1/payments/refunds` — process refund against a succeeded payment transaction. */
export async function refundPaymentRequest(body: IRefundRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(PAYMENTS_ENDPOINTS.refunds, body);
  return res.data.data;
}

/** `GET /v1/payments/{payment}` — retrieves payment transaction status and receipt snapshot. */
export async function getPaymentRequest(paymentId: string): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(PAYMENTS_ENDPOINTS.payment(paymentId));
  return res.data.data;
}
