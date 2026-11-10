"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys, useScopeStore } from "@/lib";
import {
  createBranchRequest,
  updateBranchRequest,
  createBusinessRequest,
  getBranchesRequest,
  getBusinessesRequest,
  getBusinessRequest,
  getChecklistRequest,
  saveStoreSetupRequest,
  toggleChecklistTaskRequest,
  updateBusinessRequest,
  updateChecklistRequest,
} from "@/services/tenancy.service";
import type {
  ICreateBranchRequest,
  ICreateBusinessRequest,
  IToggleChecklistPayload,
  IUpdateChecklistPayload,
} from "@/interface";

/** The businesses the signed-in person belongs to. */
export function useBusinessesQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.tenancy.businesses(),
    queryFn: getBusinessesRequest,
    enabled,
  });
}

/** The membership for the business in scope (or the only one there is). */
export function useCurrentMembership(enabled = true) {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery(enabled);
  const memberships = businesses.data;
  const membership =
    memberships?.find((candidate) => candidate.id === businessId) ??
    (memberships?.length === 1 ? memberships[0] : undefined);
  return { membership, isLoading: businesses.isLoading };
}

/** Reads a single business and its branches by ID. */
export function useBusinessQuery(businessId: string, enabled = true) {
  return useQuery({
    queryKey: [...queryKeys.tenancy.all, "business", businessId],
    queryFn: () => getBusinessRequest(businessId),
    enabled: enabled && !!businessId,
  });
}

/** One business's branches; idle until a business is chosen. */
export function useBranchesQuery(businessId: string) {
  return useQuery({
    queryKey: queryKeys.tenancy.branches(businessId),
    queryFn: () => getBranchesRequest(businessId),
    enabled: !!businessId,
  });
}

/** Creates a new business tenant and provisioned starter store. */
export function useCreateBusinessMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ICreateBusinessRequest) => createBusinessRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}

export function useUpdateBranchMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ businessId, branchId, data }: { businessId: string; branchId: string; data: Partial<ICreateBranchRequest> }) =>
      updateBranchRequest(businessId, branchId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.branches(variables.businessId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}

/** Adds a new branch location to an existing business. */
export function useCreateBranchMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ businessId, data }: { businessId: string; data: ICreateBranchRequest }) =>
      createBranchRequest(businessId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.branches(variables.businessId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all });
    },
  });
}

/** Updates business fields (for example its business type code). */
export function useUpdateBusinessMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBusinessRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all }),
  });
}

/** Saves the sign-up's store setup step. */
export function useSaveStoreSetupMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveStoreSetupRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.tenancy.all }),
  });
}

export function useChecklistQuery(businessId?: string, branchId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.tenancy.checklist(businessId, branchId),
    queryFn: () => getChecklistRequest(businessId!, branchId),
    enabled: enabled && !!businessId,
  });
}

export function useUpdateChecklistMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ businessId, payload }: { businessId: string; payload: IUpdateChecklistPayload }) =>
      updateChecklistRequest(businessId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tenancy.checklist(variables.businessId, variables.payload.branch_id ?? undefined),
      });
    },
  });
}

export function useToggleChecklistTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ businessId, payload }: { businessId: string; payload: IToggleChecklistPayload }) =>
      toggleChecklistTaskRequest(businessId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.tenancy.checklist(variables.businessId, variables.payload.branch_id ?? undefined),
      });
    },
  });
}

