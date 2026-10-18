"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  IApprovalPolicy,
  IApprovalRequest,
  IConfigurePolicyRequest,
  IDecideRequest,
  IListRequestsParams,
  ISubmitApprovalRequest,
} from "@/interface";
import { queryKeys } from "@/lib";
import {
  configureApprovalPolicyRequest,
  decideApprovalRequest,
  getApprovalRequestRequest,
  listApprovalPoliciesRequest,
  listApprovalRequestsRequest,
  submitApprovalRequest,
} from "@/services/approvals.service";

export function useApprovalRequestsQuery(params: IListRequestsParams = {}) {
  return useQuery<IApprovalRequest[]>({
    queryKey: queryKeys.approvals.requests(params as Record<string, unknown>),
    queryFn: () => listApprovalRequestsRequest(params),
  });
}

export function useApprovalRequestQuery(id: string, enabled = true) {
  return useQuery<IApprovalRequest>({
    queryKey: queryKeys.approvals.request(id),
    queryFn: () => getApprovalRequestRequest(id),
    enabled: enabled && !!id,
  });
}

export function useSubmitApprovalMutation() {
  const queryClient = useQueryClient();
  return useMutation<IApprovalRequest, Error, ISubmitApprovalRequest>({
    mutationFn: (data: ISubmitApprovalRequest) => submitApprovalRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
  });
}

export function useDecideApprovalMutation() {
  const queryClient = useQueryClient();
  return useMutation<IApprovalRequest, Error, { id: string; data: IDecideRequest }>({
    mutationFn: ({ id, data }: { id: string; data: IDecideRequest }) => decideApprovalRequest(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.request(variables.id) });
    },
  });
}

export function useApprovalPoliciesQuery() {
  return useQuery<IApprovalPolicy[]>({
    queryKey: queryKeys.approvals.policies(),
    queryFn: () => listApprovalPoliciesRequest(),
  });
}

export function useConfigureApprovalPolicyMutation() {
  const queryClient = useQueryClient();
  return useMutation<IApprovalPolicy, Error, IConfigurePolicyRequest>({
    mutationFn: (data: IConfigurePolicyRequest) => configureApprovalPolicyRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.approvals.policies() });
    },
  });
}

