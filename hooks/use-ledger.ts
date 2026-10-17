"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  closePeriodRequest,
  createLedgerAccountRequest,
  getTrialBalanceRequest,
  listLedgerAccountsRequest,
  listLedgerEntriesRequest,
  postJournalRequest,
} from "@/services/ledger.service";
import type { IClosePeriodRequest, ICreateAccountRequest, IListEntriesParams, IPostJournalRequest } from "@/interface";

/** Reads chart of accounts for the business ledger. */
export function useLedgerAccountsQuery() {
  return useQuery({
    queryKey: queryKeys.ledger.accounts(),
    queryFn: () => listLedgerAccountsRequest(),
  });
}

/** Creates a new ledger account within assets, liabilities, equity, revenue, or expense. */
export function useCreateLedgerAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ICreateAccountRequest) => createLedgerAccountRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
    },
  });
}

/** Reads double-entry journal lines with date range and source type filters. */
export function useLedgerEntriesQuery(params: IListEntriesParams = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.entries(params as Record<string, unknown>),
    queryFn: () => listLedgerEntriesRequest(params),
  });
}

/** Posts a balanced manual or automatic journal entry to the ledger. */
export function usePostJournalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IPostJournalRequest) => postJournalRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
    },
  });
}

/** Reads the trial balance verifying that total debits equal total credits. */
export function useTrialBalanceQuery() {
  return useQuery({
    queryKey: queryKeys.ledger.trialBalance(),
    queryFn: () => getTrialBalanceRequest(),
  });
}

/** Closes an accounting period to prevent retrospective adjustments. */
export function useClosePeriodMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IClosePeriodRequest) => closePeriodRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
    },
  });
}
