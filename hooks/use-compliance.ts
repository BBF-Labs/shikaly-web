"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import type { IComplianceStatus, IReviewComplianceRequest } from "@/interface";
import { PAYOUTS, queryKeys } from "@/lib";
import {
  exportComplianceRecordRequest,
  getComplianceDocumentsRequest,
  getComplianceStatusRequest,
  getComplianceTaxesRequest,
  reviewComplianceRequest,
  saveComplianceProfileRequest,
  saveSettlementAccountRequest,
  submitComplianceReviewRequest,
  uploadComplianceDocumentRequest,
} from "@/services/compliance.service";

/** Statuses that move on without the owner, so the record is re-read until they settle. */
const WAITING_STATUSES = new Set<IComplianceStatus["status"]>(["submitted", "under_review"]);

/**
 * Every write answers with the whole record, so it goes straight into the cache (a step the owner
 * goes back to must show what was just saved) and is then re-read to be sure.
 */
function storeStatus(queryClient: QueryClient, businessId: string, status: IComplianceStatus) {
  queryClient.setQueryData(queryKeys.compliance.status(businessId), status);
  return queryClient.invalidateQueries({ queryKey: queryKeys.compliance.status(businessId) });
}

/** The verification record of the business in scope; polls while a submission waits for review. */
export function useComplianceStatusQuery(businessId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.compliance.status(businessId),
    queryFn: getComplianceStatusRequest,
    enabled: enabled && !!businessId,
    refetchInterval: (query) =>
      query.state.data && WAITING_STATUSES.has(query.state.data.status) ? PAYOUTS.REVIEW_POLL_MS : false,
  });
}

/** The verification documents uploaded so far. */
export function useComplianceDocumentsQuery(businessId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.compliance.documents(businessId),
    queryFn: getComplianceDocumentsRequest,
    enabled: enabled && !!businessId,
  });
}

/** Saves the registration, tax or directors section of the draft. */
export function useSaveComplianceProfileMutation(businessId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveComplianceProfileRequest,
    onSuccess: (status) => storeStatus(queryClient, businessId, status),
  });
}

/** Sets the settlement account, with a step-up ticket. */
export function useSaveSettlementAccountMutation(businessId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveSettlementAccountRequest,
    onSuccess: (status) => storeStatus(queryClient, businessId, status),
  });
}

/** Uploads one verification document. */
export function useUploadComplianceDocumentMutation(businessId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadComplianceDocumentRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.compliance.documents(businessId) }),
  });
}

/** Submits the completed draft for review. */
export function useSubmitComplianceReviewMutation(businessId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => submitComplianceReviewRequest(businessId),
    onSuccess: (status) => {
      storeStatus(queryClient, businessId, status);
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}

/** Platform reviewer approves or rejects verification of a business. */
export function useReviewComplianceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: IReviewComplianceRequest) => reviewComplianceRequest(body),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.compliance.status(variables.business_id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.tenants() });
    },
  });
}

/** Exports complete statutory compliance record with full document hashes and reviews. */
export function useExportComplianceQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.compliance.export(),
    queryFn: () => exportComplianceRecordRequest(),
    enabled,
  });
}

/** Reads computed statutory tax lines (VAT, NHIL, GETFund, COVID-19). */
export function useComplianceTaxesQuery(
  params: { amount_minor: number; vat_registered?: boolean },
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.compliance.taxes(params.amount_minor, params.vat_registered),
    queryFn: () => getComplianceTaxesRequest(params),
    enabled: enabled && params.amount_minor > 0,
  });
}
