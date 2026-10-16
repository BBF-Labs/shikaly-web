"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  changeSubscriptionPlanRequest,
  checkSubscriptionEntitlementRequest,
  getCurrentSubscriptionPlanRequest,
  listSubscriptionInvoicesRequest,
  listSubscriptionPlansRequest,
} from "@/services/subscriptions.service";
import type { IChangePlanRequest } from "@/interface";

/** Reads available subscription plans and their feature limits. */
export function useSubscriptionPlansQuery() {
  return useQuery({
    queryKey: queryKeys.subscriptions.plans(),
    queryFn: () => listSubscriptionPlansRequest(),
  });
}

/** Reads the current active plan, renewal date, and billing cycle for the business. */
export function useCurrentSubscriptionPlanQuery(businessId?: string) {
  return useQuery({
    queryKey: queryKeys.subscriptions.currentPlan(businessId),
    queryFn: () => getCurrentSubscriptionPlanRequest(businessId),
  });
}

/** Verifies whether a specific capability or quota is accessible under current plan. */
export function useSubscriptionEntitlementQuery(feature: string, businessId?: string) {
  return useQuery({
    queryKey: queryKeys.subscriptions.entitlement(feature, businessId),
    queryFn: () => checkSubscriptionEntitlementRequest({ feature, business_id: businessId }),
    enabled: !!feature,
  });
}

/** Changes the active subscription plan tier for the business. */
export function useChangeSubscriptionPlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IChangePlanRequest) => changeSubscriptionPlanRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.all });
    },
  });
}

/** Reads billing history invoices and tax receipts for the business. */
export function useSubscriptionInvoicesQuery(businessId?: string) {
  return useQuery({
    queryKey: queryKeys.subscriptions.invoices(businessId),
    queryFn: () => listSubscriptionInvoicesRequest(businessId),
  });
}
