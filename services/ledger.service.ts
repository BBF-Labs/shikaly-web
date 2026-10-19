import type {
  IApiEnvelope,
  IClosePeriodRequest,
  ICreateAccountRequest,
  IJournalEntry,
  ILedgerAccount,
  ILedgerSummary,
  ILedgerSummaryParams,
  IListEntriesParams,
  IPeriodCloseResult,
  IPostJournalRequest,
  ITrialBalance,
  ITrialBalanceParams,
} from "@/interface";
import { LEDGER_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

export async function getLedgerSummaryRequest(params?: ILedgerSummaryParams): Promise<ILedgerSummary> {
  const res = await Axios.get<IApiEnvelope<ILedgerSummary>>(LEDGER_ENDPOINTS.summary, {
    params,
  });
  return res.data.data;
}

export async function listLedgerAccountsRequest(currency?: string): Promise<ILedgerAccount[]> {
  const res = await Axios.get<IApiEnvelope<ILedgerAccount[]>>(LEDGER_ENDPOINTS.accounts, {
    params: currency ? { currency } : undefined,
  });
  return unwrapArray(res.data);
}

export async function createLedgerAccountRequest(data: ICreateAccountRequest): Promise<ILedgerAccount> {
  const res = await Axios.post<IApiEnvelope<ILedgerAccount>>(LEDGER_ENDPOINTS.accounts, data);
  return res.data.data;
}

export async function listLedgerEntriesRequest(params: IListEntriesParams = {}): Promise<IJournalEntry[]> {
  const res = await Axios.get<IApiEnvelope<IJournalEntry[]>>(LEDGER_ENDPOINTS.entries, {
    params,
  });
  return unwrapArray(res.data);
}

export async function postJournalRequest(data: IPostJournalRequest): Promise<IJournalEntry> {
  const res = await Axios.post<IApiEnvelope<IJournalEntry>>(LEDGER_ENDPOINTS.journals, data);
  return res.data.data;
}

export async function getTrialBalanceRequest(params?: ITrialBalanceParams): Promise<ITrialBalance> {
  const res = await Axios.get<IApiEnvelope<ITrialBalance>>(LEDGER_ENDPOINTS.trialBalance, {
    params,
  });
  return res.data.data;
}

export async function closePeriodRequest(data: IClosePeriodRequest): Promise<IPeriodCloseResult> {
  const res = await Axios.post<IApiEnvelope<IPeriodCloseResult>>(LEDGER_ENDPOINTS.closePeriod, data);
  return res.data.data;
}

