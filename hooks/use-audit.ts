"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { IAuditCategory, IAuditEntry, IAuditLogsFilter, IPage } from "@/interface";
import { queryKeys } from "@/lib";
import {
  exportAuditLogsRequest,
  getAuditLogRequest,
  listAuditCategoriesRequest,
  listAuditLogsRequest,
  verifyAuditChainRequest,
} from "@/services/audit.service";

/** Reads paginated append-only audit trail logs with optional filters. */
export function useAuditLogsQuery(params?: IAuditLogsFilter, enabled = true) {
  return useQuery<IPage<IAuditEntry>>({
    queryKey: queryKeys.audit.logs(params as Record<string, unknown>),
    queryFn: () => listAuditLogsRequest(params),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** Reads the audit categories used by the log's category filter. */
export function useAuditCategoriesQuery(enabled = true) {
  return useQuery<IAuditCategory[]>({
    queryKey: queryKeys.audit.categories(),
    queryFn: () => listAuditCategoriesRequest(),
    enabled,
    staleTime: 10 * 60 * 1000,
  });
}

/** Reads a single audit entry with state snapshots and cryptographic hash. */
export function useAuditLogQuery(logId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.audit.log(logId),
    queryFn: () => getAuditLogRequest(logId),
    enabled: enabled && !!logId,
  });
}

/** Queries cryptographic hash-chain integrity verification status. */
export function useAuditVerifyQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.audit.verify(),
    queryFn: () => verifyAuditChainRequest(),
    enabled,
  });
}

/** Runs cryptographic verification on-demand. */
export function useAuditVerifyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => verifyAuditChainRequest(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.audit.verify() });
    },
  });
}

/** Requests an exported snapshot of the verified audit log. */
export function useAuditExportMutation() {
  return useMutation({
    mutationFn: (params?: { from_date?: string; to_date?: string; business_id?: string }) =>
      exportAuditLogsRequest(params),
  });
}
