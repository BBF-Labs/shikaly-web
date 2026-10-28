"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  createAdminPlanRequest,
  createAdminRoleRequest,
  createAdminSupportGrantRequest,
  deleteAdminPlanPriceRequest,
  deleteAdminPlanRequest,
  deleteAdminRoleRequest,
  getAdminPlanRequest,
  getAdminQueuesHealthRequest,
  getAdminRoleRequest,
  getAdminTenantPlatformFeeRequest,
  getAdminTenantRequest,
  listAdminPermissionsRequest,
  listAdminPlansRequest,
  listAdminRolesRequest,
  listAdminSupportGrantsRequest,
  listAdminTenantsRequest,
  reactivateAdminTenantRequest,
  revokeAdminSupportGrantRequest,
  setAdminTenantPlatformFeeRequest,
  suspendAdminTenantRequest,
  syncAdminRolePermissionsRequest,
  updateAdminPlanRequest,
  updateAdminRoleRequest,
  upsertAdminPlanPriceRequest,
} from "@/services/admin.service";
import type {
  IAdminCreatePlanRequest,
  IAdminUpdatePlanRequest,
  IAdminUpsertPriceRequest,
  ICreateRoleRequest,
  ICreateSupportGrantRequest,
  IListAdminTenantParams,
  IReactivateTenantRequest,
  ISetTenantPlatformFeeRequest,
  ISuspendTenantRequest,
  ISyncRolePermissionsRequest,
  IUpdateRoleRequest,
} from "@/interface";

/** Reads full catalogue of granular platform permissions for role assignment. */
export function useAdminPermissionsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.permissions(),
    queryFn: () => listAdminPermissionsRequest(),
  });
}

/** Reads platform and custom business roles. */
export function useAdminRolesQuery() {
  return useQuery({
    queryKey: queryKeys.admin.roles(),
    queryFn: () => listAdminRolesRequest(),
  });
}

/** Reads a single role and its capability list by ID. */
export function useAdminRoleQuery(roleId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.role(roleId),
    queryFn: () => getAdminRoleRequest(roleId),
    enabled: enabled && !!roleId,
  });
}

/** Creates a new custom role within the business. */
export function useCreateAdminRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ICreateRoleRequest) => createAdminRoleRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.roles() });
    },
  });
}

/** Updates an existing role's name and description. */
export function useUpdateAdminRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, data }: { roleId: string; data: IUpdateRoleRequest }) =>
      updateAdminRoleRequest(roleId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.roles() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.role(variables.roleId) });
    },
  });
}

/** Deletes a custom role from the business. */
export function useDeleteAdminRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) => deleteAdminRoleRequest(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.roles() });
    },
  });
}

/** Syncs permission array for a specific role. */
export function useSyncAdminRolePermissionsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, data }: { roleId: string; data: ISyncRolePermissionsRequest }) =>
      syncAdminRolePermissionsRequest(roleId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.roles() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.role(variables.roleId) });
    },
  });
}

/** Reads tenant businesses for platform administration. */
export function useAdminTenantsQuery(params: IListAdminTenantParams = {}) {
  return useQuery({
    queryKey: queryKeys.admin.tenants(params as Record<string, unknown>),
    queryFn: () => listAdminTenantsRequest(params),
  });
}

/** Reads a single tenant business profile and metrics. */
export function useAdminTenantQuery(tenantId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.tenant(tenantId),
    queryFn: () => getAdminTenantRequest(tenantId),
    enabled: enabled && !!tenantId,
  });
}

/** Reads a business's platform fee override and the default. */
export function useAdminTenantPlatformFeeQuery(tenantId: string | null) {
  return useQuery({
    queryKey: queryKeys.admin.tenantPlatformFee(tenantId ?? ""),
    queryFn: () => getAdminTenantPlatformFeeRequest(tenantId as string),
    enabled: !!tenantId,
  });
}

/** Sets or clears a business's platform fee override. */
export function useSetAdminTenantPlatformFeeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tenantId, data }: { tenantId: string; data: ISetTenantPlatformFeeRequest }) =>
      setAdminTenantPlatformFeeRequest(tenantId, data),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(queryKeys.admin.tenantPlatformFee(variables.tenantId), data);
    },
  });
}

/** Suspends a tenant business account. */
export function useSuspendAdminTenantMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tenantId, data }: { tenantId: string; data: ISuspendTenantRequest }) =>
      suspendAdminTenantRequest(tenantId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.tenants() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.tenant(variables.tenantId) });
    },
  });
}

/** Reactivates a suspended tenant business account. */
export function useReactivateAdminTenantMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tenantId, data }: { tenantId: string; data: IReactivateTenantRequest }) =>
      reactivateAdminTenantRequest(tenantId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.tenants() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.tenant(variables.tenantId) });
    },
  });
}

/** Reads queue processing health and worker statuses. */
export function useAdminQueuesHealthQuery() {
  return useQuery({
    queryKey: queryKeys.admin.queuesHealth(),
    queryFn: () => getAdminQueuesHealthRequest(),
    refetchInterval: 15000,
  });
}

/** Reads active staff support sessions across tenant accounts. */
export function useAdminSupportGrantsQuery() {
  return useQuery({
    queryKey: queryKeys.admin.supportGrants(),
    queryFn: () => listAdminSupportGrantsRequest(),
  });
}

/** Creates a timed support access grant into a tenant account. */
export function useCreateAdminSupportGrantMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ICreateSupportGrantRequest) => createAdminSupportGrantRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.supportGrants() });
    },
  });
}

/** Revokes active support staff access into a tenant account. */
export function useRevokeAdminSupportGrantMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (grantId: string) => revokeAdminSupportGrantRequest(grantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.supportGrants() });
    },
  });
}

/** Reads all commercial subscription plans for platform administration. */
export function useAdminPlansQuery() {
  return useQuery({
    queryKey: queryKeys.admin.plans(),
    queryFn: () => listAdminPlansRequest(),
  });
}

/** Reads a single subscription plan by ID. */
export function useAdminPlanQuery(planId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.plan(planId),
    queryFn: () => getAdminPlanRequest(planId),
    enabled: enabled && !!planId,
  });
}

/** Creates a new commercial subscription tier. */
export function useCreateAdminPlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IAdminCreatePlanRequest) => createAdminPlanRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plans() });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.plans() });
    },
  });
}

/** Updates an existing subscription plan. */
export function useUpdateAdminPlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ planId, data }: { planId: string; data: IAdminUpdatePlanRequest }) =>
      updateAdminPlanRequest(planId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plans() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plan(variables.planId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.plans() });
    },
  });
}

/** Deletes an unused subscription plan. */
export function useDeleteAdminPlanMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planId: string) => deleteAdminPlanRequest(planId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plans() });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.plans() });
    },
  });
}

/** Upserts a localized price for a plan. */
export function useUpsertAdminPlanPriceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ planId, data }: { planId: string; data: IAdminUpsertPriceRequest }) =>
      upsertAdminPlanPriceRequest(planId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plans() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plan(variables.planId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.plans() });
    },
  });
}

/** Deletes a price from a plan. */
export function useDeleteAdminPlanPriceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ planId, priceId }: { planId: string; priceId: string }) =>
      deleteAdminPlanPriceRequest(planId, priceId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plans() });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.plan(variables.planId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.plans() });
    },
  });
}

