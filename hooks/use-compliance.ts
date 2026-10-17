"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import type { IComplianceStatus } from "@/interface";
import { PAYOUTS, queryKeys } from "@/lib";
import {
  getComplianceDocumentsRequest,
  getComplianceStatusRequest,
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
