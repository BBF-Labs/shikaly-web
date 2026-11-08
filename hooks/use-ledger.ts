"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  IClosePeriodRequest,
  ICreateAccountRequest,
  IListEntriesParams,
  IPeriodCloseResult,
  IPostJournalRequest,
  ITrialBalance,
  ITrialBalanceParams,
  ILedgerAccount,
  ILedgerSummary,
  ILedgerSummaryParams,
  IJournalEntry,
} from "@/interface";
import { queryKeys } from "@/lib";
import {
  closePeriodRequest,
  createLedgerAccountRequest,
  getLedgerSummaryRequest,
  getTrialBalanceRequest,
  listLedgerAccountsRequest,
  listLedgerEntriesRequest,
  postJournalRequest,
} from "@/services/ledger.service";

export function useLedgerSummaryQuery(params?: ILedgerSummaryParams) {
  return useQuery<ILedgerSummary>({
    queryKey: queryKeys.ledger.summary(params as Record<string, unknown> | undefined),
    queryFn: () => getLedgerSummaryRequest(params),
  });
}

export function useLedgerAccountsQuery(currency?: string) {
  return useQuery<ILedgerAccount[]>({
    queryKey: queryKeys.ledger.accounts(currency),
    queryFn: () => listLedgerAccountsRequest(currency),
  });
}

export function useCreateLedgerAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation<ILedgerAccount, Error, ICreateAccountRequest>({
    mutationFn: (data: ICreateAccountRequest) => createLedgerAccountRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
    },
  });
}

export function useLedgerEntriesQuery(params: IListEntriesParams = {}) {
  return useQuery<IJournalEntry[]>({
    queryKey: queryKeys.ledger.entries(params as Record<string, unknown>),
    queryFn: () => listLedgerEntriesRequest(params),
  });
}

export function usePostJournalMutation() {
  const queryClient = useQueryClient();
  return useMutation<IJournalEntry, Error, IPostJournalRequest>({
    mutationFn: (data: IPostJournalRequest) => postJournalRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
    },
  });
}

export function useTrialBalanceQuery(params?: ITrialBalanceParams) {
  return useQuery<ITrialBalance>({
    queryKey: queryKeys.ledger.trialBalance(params as Record<string, unknown> | undefined),
    queryFn: () => getTrialBalanceRequest(params),
  });
}

export function useClosePeriodMutation() {
  const queryClient = useQueryClient();
  return useMutation<IPeriodCloseResult, Error, IClosePeriodRequest>({
    mutationFn: (data: IClosePeriodRequest) => closePeriodRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
    },
  });
}

