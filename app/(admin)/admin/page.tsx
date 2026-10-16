"use client";

import { Suspense, useCallback } from "react";
import { toast } from "sonner";

import { AdminOverviewView } from "@/components/dashboard";
import {
  useAdminQueuesHealthQuery,
  useAdminSupportGrantsQuery,
  useAdminTenantsQuery,
  useCreateAdminSupportGrantMutation,
  useReactivateAdminTenantMutation,
  useRevokeAdminSupportGrantMutation,
  useSuspendAdminTenantMutation,
} from "@/hooks/use-admin";
import type { ICreateSupportGrantRequest } from "@/interface";
import { describeRequestError } from "@/lib";

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminPageContent />
    </Suspense>
  );
}

function AdminPageContent() {
  const tenantsQuery = useAdminTenantsQuery();
  const queuesHealthQuery = useAdminQueuesHealthQuery();
  const supportGrantsQuery = useAdminSupportGrantsQuery();

  const suspendMutation = useSuspendAdminTenantMutation();
  const reactivateMutation = useReactivateAdminTenantMutation();
  const createGrantMutation = useCreateAdminSupportGrantMutation();
  const revokeGrantMutation = useRevokeAdminSupportGrantMutation();

  const handleSuspendTenant = useCallback(
    async (tenantId: string, reason: string) => {
      try {
        await suspendMutation.mutateAsync({ tenantId, data: { reason } });
        toast.success("Business account suspended successfully");
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [suspendMutation]
  );

  const handleReactivateTenant = useCallback(
    async (tenantId: string, reason: string) => {
      try {
        await reactivateMutation.mutateAsync({ tenantId, data: { reason } });
        toast.success("Business account reactivated successfully");
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [reactivateMutation]
  );

  const handleCreateSupportGrant = useCallback(
    async (data: ICreateSupportGrantRequest) => {
      try {
        await createGrantMutation.mutateAsync(data);
        toast.success("Timed support grant authorized successfully");
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [createGrantMutation]
  );

  const handleRevokeSupportGrant = useCallback(
    async (grantId: string) => {
      try {
        await revokeGrantMutation.mutateAsync(grantId);
        toast.success("Support session revoked immediately");
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [revokeGrantMutation]
  );

  const handleRefreshAll = useCallback(() => {
    void Promise.all([
      tenantsQuery.refetch(),
      queuesHealthQuery.refetch(),
      supportGrantsQuery.refetch(),
    ]).then(() => {
      toast.info("Refreshed platform telemetry and directory");
    });
  }, [tenantsQuery, queuesHealthQuery, supportGrantsQuery]);

  return (
    <AdminOverviewView
      tenants={tenantsQuery.data ?? []}
      isLoadingTenants={tenantsQuery.isLoading}
      queuesHealth={queuesHealthQuery.data}
      isLoadingQueues={queuesHealthQuery.isLoading}
      supportGrants={supportGrantsQuery.data ?? []}
      isLoadingGrants={supportGrantsQuery.isLoading}
      onSuspendTenant={handleSuspendTenant}
      onReactivateTenant={handleReactivateTenant}
      onCreateSupportGrant={handleCreateSupportGrant}
      onRevokeSupportGrant={handleRevokeSupportGrant}
      onRefreshAll={handleRefreshAll}
    />
  );
}
