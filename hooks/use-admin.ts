"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  createAdminRoleRequest,
  createAdminSupportGrantRequest,
  deleteAdminRoleRequest,
  getAdminQueuesHealthRequest,
  getAdminRoleRequest,
  getAdminTenantRequest,
  listAdminPermissionsRequest,
  listAdminRolesRequest,
  listAdminSupportGrantsRequest,
  listAdminTenantsRequest,
  reactivateAdminTenantRequest,
  revokeAdminSupportGrantRequest,
  suspendAdminTenantRequest,
  syncAdminRolePermissionsRequest,
  updateAdminRoleRequest,
} from "@/services/admin.service";
import type {
  ICreateRoleRequest,
  ICreateSupportGrantRequest,
  IListAdminTenantParams,
  IReactivateTenantRequest,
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
