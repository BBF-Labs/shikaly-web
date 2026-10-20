"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  cancelSubscriptionDowngradeRequest,
  changeSubscriptionPlanRequest,
  checkSubscriptionEntitlementRequest,
  getCurrentSubscriptionPlanRequest,
  listSubscriptionInvoicesRequest,
  listSubscriptionPlansRequest,
} from "@/services/subscriptions.service";
import type { IChangePlanRequest } from "@/interface";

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

export function useSubscriptionEntitlementQuery(feature: string, businessId?: string) {
  return useQuery({
    queryKey: queryKeys.subscriptions.entitlement(feature, businessId),
    queryFn: () => checkSubscriptionEntitlementRequest({ feature, business_id: businessId }),
    enabled: !!feature,
  });
}

export function useChangeSubscriptionPlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IChangePlanRequest) => changeSubscriptionPlanRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.all });
    },
  });
}

export function useCancelSubscriptionDowngradeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (businessId?: string) => cancelSubscriptionDowngradeRequest(businessId),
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
