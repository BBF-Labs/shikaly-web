"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  cancelSubscriptionDowngradeRequest,
  cancelSubscriptionRequest,
  changeSubscriptionPlanRequest,
  checkSubscriptionEntitlementRequest,
  getCurrentSubscriptionPlanRequest,
  getPublicPricingRequest,
  issueInvoiceDocumentRequest,
  listSubscriptionAddonsRequest,
  listSubscriptionInvoicesRequest,
  listSubscriptionPlansRequest,
  payInvoiceRequest,
  purchaseSubscriptionAddonRequest,
  resumeSubscriptionRequest,
} from "@/services/subscriptions.service";
import type { TInvoiceStatus } from "@/interface";
import { getDocumentPdfRequest } from "@/services/documents.service";

export function useSubscriptionPlansQuery() {
  return useQuery({
    queryKey: queryKeys.subscriptions.plans(),
    queryFn: () => listSubscriptionPlansRequest(),
  });
}

export function useCurrentSubscriptionPlanQuery(businessId?: string) {
  return useQuery({
    queryKey: queryKeys.subscriptions.currentPlan(businessId),
    queryFn: () => getCurrentSubscriptionPlanRequest(businessId),
  });
}

export function useSubscriptionEntitlementQuery(
  feature: string,
  businessId?: string,
) {
  return useQuery({
    queryKey: queryKeys.subscriptions.entitlement(feature, businessId),
    queryFn: () =>
      checkSubscriptionEntitlementRequest({ feature, business_id: businessId }),
    enabled: !!feature,
  });
}

function useInvalidateBilling() {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.all });
}

/** Changes plan. A paid change doesn't take effect until its invoice is paid; the result says which. */
export function useChangeSubscriptionPlanMutation() {
  const invalidate = useInvalidateBilling();
  return useMutation({
    mutationFn: changeSubscriptionPlanRequest,
    onSuccess: invalidate,
  });
}

export function useCancelSubscriptionMutation() {
  const invalidate = useInvalidateBilling();
  return useMutation({
    mutationFn: cancelSubscriptionRequest,
    onSuccess: invalidate,
  });
}

export function useResumeSubscriptionMutation() {
  const invalidate = useInvalidateBilling();
  return useMutation({
    mutationFn: resumeSubscriptionRequest,
    onSuccess: invalidate,
  });
}

/** Starts the card or mobile money charge for an invoice. */
export function usePayInvoiceMutation() {
  const invalidate = useInvalidateBilling();
  return useMutation({ mutationFn: payInvoiceRequest, onSuccess: invalidate });
}

export function useCancelSubscriptionDowngradeMutation() {
  const invalidate = useInvalidateBilling();
  return useMutation({
    mutationFn: cancelSubscriptionDowngradeRequest,
    onSuccess: invalidate,
  });
}

/** Billing invoices, optionally of one status. `pollMs` re-reads them while a payment is in flight. */
export function useSubscriptionInvoicesQuery(
  status?: TInvoiceStatus,
  pollMs?: number | false,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.subscriptions.invoices(status),
    queryFn: () => listSubscriptionInvoicesRequest(status),
    refetchInterval: pollMs || false,
    enabled,
  });
}

/** Issues (or reuses) the document for a billing invoice and fetches its PDF. */
export function useDownloadInvoiceMutation() {
  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const document = await issueInvoiceDocumentRequest(invoiceId);
      const blob = await getDocumentPdfRequest(document.id);
      return { blob, number: document.formatted_number };
    },
  });
}

/** Add-on prices, the annual discount and the payment fees for the pricing page. */
export function usePublicPricingQuery() {
  return useQuery({
    queryKey: ["subscriptions", "public-pricing"],
    queryFn: getPublicPricingRequest,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSubscriptionAddonsQuery() {
  return useQuery({
    queryKey: queryKeys.subscriptions.addons(),
    queryFn: () => listSubscriptionAddonsRequest(),
  });
}

export function usePurchaseSubscriptionAddonMutation() {
  const invalidate = useInvalidateBilling();
  return useMutation({
    mutationFn: purchaseSubscriptionAddonRequest,
    onSuccess: invalidate,
  });
}
