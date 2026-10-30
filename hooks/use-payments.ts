"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  chargePaymentRequest,
  getBanksRequest,
  getDailyReconciliationRequest,
  getPaymentRequest,
  getSubaccountRequest,
  refundPaymentRequest,
  resolveBankRequest,
  setupSubaccountRequest,
} from "@/services/payments.service";

/** The business settlement subaccount details. */
export function useSubaccountQuery(provider?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payments.subaccount(provider),
    queryFn: () => getSubaccountRequest(provider),
    enabled,
    retry: false,
  });
}

/** Configures or updates the settlement subaccount. */
export function useSetupSubaccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ body, stepUpTicket }: { body: Parameters<typeof setupSubaccountRequest>[0]; stepUpTicket?: string }) =>
      setupSubaccountRequest(body, stepUpTicket),
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.payments.subaccount(saved.provider), saved);
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.payments.all, "subaccount"],
      });
    },
  });
}

/** Lists supported settlement banks and mobile money institutions. */
export function useBanksQuery(country?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payments.banks(country),
    queryFn: () => getBanksRequest(country),
    enabled,
    staleTime: 60 * 60 * 1000,
  });
}

/** Resolves an account number against a bank code. */
export function useResolveBankQuery(
  params: { account_number: string; bank_code: string },
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.payments.resolveBank(params.account_number, params.bank_code),
    queryFn: () => resolveBankRequest(params.account_number, params.bank_code),
    enabled: enabled && !!params.account_number && !!params.bank_code,
  });
}

/** Initiates a card or mobile money charge. */
export function useChargePaymentMutation() {
  return useMutation({
    mutationFn: chargePaymentRequest,
  });
}

/** Daily payment and settlement reconciliation report. */
export function useDailyReconciliationQuery(date?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payments.reconciliation(date),
    queryFn: () => getDailyReconciliationRequest(date),
    enabled,
  });
}

/** Processes a refund against a payment transaction. */
export function useRefundPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: refundPaymentRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.payments.reconciliation() });
    },
  });
}

export function useResolveBankMutation() {
  return useMutation({
    mutationFn: ({ accountNumber, bankCode }: { accountNumber: string; bankCode: string }) =>
      resolveBankRequest(accountNumber, bankCode),
  });
}

/** Retrieves payment transaction status and receipt snapshot. */
export function usePaymentDetailQuery(paymentId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.payments.payment(paymentId ?? ""),
    queryFn: () => getPaymentRequest(paymentId!),
    enabled: enabled && !!paymentId,
  });
}

