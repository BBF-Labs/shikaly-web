import type {
  IApiEnvelope,
  IClosePeriodRequest,
  ICreateAccountRequest,
  IListEntriesParams,
  IPostJournalRequest,
} from "@/interface";
import { LEDGER_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/ledger/accounts` — lists general ledger chart of accounts. */
export async function listLedgerAccountsRequest(): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(LEDGER_ENDPOINTS.accounts);
  return unwrapArray(res.data);
}

/** `POST /v1/ledger/accounts` — creates a new account in the chart of accounts. */
export async function createLedgerAccountRequest(data: ICreateAccountRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(LEDGER_ENDPOINTS.accounts, data);
  return res.data.data;
}

/** `GET /v1/ledger/entries` — lists double-entry transaction lines. */
export async function listLedgerEntriesRequest(params: IListEntriesParams = {}): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(LEDGER_ENDPOINTS.entries, {
    params,
  });
  return unwrapArray(res.data);
}

/** `POST /v1/ledger/journals` — posts a balanced double-entry journal entry. */
export async function postJournalRequest(data: IPostJournalRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(LEDGER_ENDPOINTS.journals, data);
  return res.data.data;
}

/** `GET /v1/ledger/trial-balance` — computes debit/credit trial balance as of date. */
export async function getTrialBalanceRequest(): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(LEDGER_ENDPOINTS.trialBalance);
  return res.data.data;
}

/** `POST /v1/ledger/periods/close` — locks an accounting period against further postings. */
export async function closePeriodRequest(data: IClosePeriodRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(LEDGER_ENDPOINTS.closePeriod, data);
  return res.data.data;
}
