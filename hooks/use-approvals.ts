"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  configureApprovalPolicyRequest,
  decideApprovalRequest,
  getApprovalRequestRequest,
  listApprovalPoliciesRequest,
  listApprovalRequestsRequest,
  submitApprovalRequest,
} from "@/services/approvals.service";
import type { IConfigurePolicyRequest, IDecideRequest, IListRequestsParams, ISubmitApprovalRequest } from "@/interface";

/** Reads pending and historic maker-checker approval requests. */
export function useApprovalRequestsQuery(params: IListRequestsParams = {}) {
  return useQuery({
    queryKey: queryKeys.approvals.requests(params as Record<string, unknown>),
    queryFn: () => listApprovalRequestsRequest(params),
  });
}

/** Reads a specific approval request with submitted details and required permissions. */
export function useApprovalRequestQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.approvals.request(id),
    queryFn: () => getApprovalRequestRequest(id),
    enabled: enabled && !!id,
  });
}

/** Submits an action or transaction that exceeds cashier limits for supervisor review. */
export function useSubmitApprovalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ISubmitApprovalRequest) => submitApprovalRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
  });
}

/** Resolves an approval request with an approve or reject decision. */
export function useDecideApprovalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: IDecideRequest }) => decideApprovalRequest(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.request(variables.id) });
    },
  });
}

/** Reads business approval thresholds and policy configurations. */
export function useApprovalPoliciesQuery() {
  return useQuery({
    queryKey: queryKeys.approvals.policies(),
    queryFn: () => listApprovalPoliciesRequest(),
  });
}

/** Configures approval requirement and financial threshold for an action type. */
export function useConfigureApprovalPolicyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IConfigurePolicyRequest) => configureApprovalPolicyRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.policies() });
    },
  });
}
