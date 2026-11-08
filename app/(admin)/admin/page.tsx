"use client";

import { Suspense, useCallback, useState } from "react";
import { toast } from "sonner";

import { AdminOverviewView } from "@/components/dashboard";
import { useCurrenciesQuery } from "@/hooks/use-reference";
import {
  useAdminPlansQuery,
  useAdminQueuesHealthQuery,
  useAdminSupportGrantsQuery,
  useAdminTenantPlatformFeeQuery,
  useAdminTenantsQuery,
  useCreateAdminPlanMutation,
  useCreateAdminSupportGrantMutation,
  useDeleteAdminPlanMutation,
  useDeleteAdminPlanPriceMutation,
  useReactivateAdminTenantMutation,
  useRevokeAdminSupportGrantMutation,
  useSetAdminTenantPlatformFeeMutation,
  useSuspendAdminTenantMutation,
  useUpdateAdminPlanMutation,
  useUpsertAdminPlanPriceMutation,
} from "@/hooks/use-admin";
import type {
  IAdminCreatePlanRequest,
  IAdminUpdatePlanRequest,
  IAdminUpsertPriceRequest,
  ICreateSupportGrantRequest,
} from "@/interface";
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
  const plansQuery = useAdminPlansQuery();
  const currencies = useCurrenciesQuery();

  const [feeTenantId, setFeeTenantId] = useState<string | null>(null);
  const platformFeeQuery = useAdminTenantPlatformFeeQuery(feeTenantId);
  const setPlatformFeeMutation = useSetAdminTenantPlatformFeeMutation();

  const suspendMutation = useSuspendAdminTenantMutation();
  const reactivateMutation = useReactivateAdminTenantMutation();
  const createGrantMutation = useCreateAdminSupportGrantMutation();
  const revokeGrantMutation = useRevokeAdminSupportGrantMutation();
  const createPlanMutation = useCreateAdminPlanMutation();
  const updatePlanMutation = useUpdateAdminPlanMutation();
  const deletePlanMutation = useDeleteAdminPlanMutation();
  const upsertPriceMutation = useUpsertAdminPlanPriceMutation();
  const deletePriceMutation = useDeleteAdminPlanPriceMutation();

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

  const handleSavePlatformFee = useCallback(
    async (tenantId: string, basisPoints: number | null) => {
      try {
        await setPlatformFeeMutation.mutateAsync({ tenantId, data: { platform_fee_bp: basisPoints } });
        toast.success(basisPoints === null ? "Business is back on the default fee" : "Platform fee saved");
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [setPlatformFeeMutation]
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

  const handleCreatePlan = useCallback(
    async (data: IAdminCreatePlanRequest) => {
      try {
        await createPlanMutation.mutateAsync(data);
        toast.success(`Plan tier ${data.name} created successfully`);
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [createPlanMutation]
  );

  const handleUpdatePlan = useCallback(
    async (planId: string, data: IAdminUpdatePlanRequest) => {
      try {
        await updatePlanMutation.mutateAsync({ planId, data });
        toast.success("Plan updated successfully");
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [updatePlanMutation]
  );

  const handleDeletePlan = useCallback(
    async (planId: string) => {
      try {
        await deletePlanMutation.mutateAsync(planId);
        toast.success("Plan deleted successfully");
      } catch (err) {
        toast.error(describeRequestError(err) || "Cannot delete plan with active subscribers");
        throw err;
      }
    },
    [deletePlanMutation]
  );

  const handleUpsertPrice = useCallback(
    async (planId: string, data: IAdminUpsertPriceRequest) => {
      try {
        await upsertPriceMutation.mutateAsync({ planId, data });
        toast.success(`Price updated: ${data.currency}`);
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [upsertPriceMutation]
  );

  const handleDeletePrice = useCallback(
    async (planId: string, priceId: string) => {
      try {
        await deletePriceMutation.mutateAsync({ planId, priceId });
        toast.success("Price removed from plan");
      } catch (err) {
        toast.error(describeRequestError(err));
        throw err;
      }
    },
    [deletePriceMutation]
  );

  const handleRefreshAll = useCallback(() => {
    void Promise.all([
      tenantsQuery.refetch(),
      queuesHealthQuery.refetch(),
      supportGrantsQuery.refetch(),
      plansQuery.refetch(),
    ]).then(() => {
      toast.info("Refreshed platform telemetry and directory");
    });
  }, [tenantsQuery, queuesHealthQuery, supportGrantsQuery, plansQuery]);

  return (
    <AdminOverviewView
      currencies={currencies.data ?? []}
      tenants={tenantsQuery.data ?? []}
      isLoadingTenants={tenantsQuery.isLoading}
      queuesHealth={queuesHealthQuery.data}
      isLoadingQueues={queuesHealthQuery.isLoading}
      supportGrants={supportGrantsQuery.data ?? []}
      isLoadingGrants={supportGrantsQuery.isLoading}
      plans={plansQuery.data ?? []}
      isLoadingPlans={plansQuery.isLoading}
      onSuspendTenant={handleSuspendTenant}
      onReactivateTenant={handleReactivateTenant}
      onCreateSupportGrant={handleCreateSupportGrant}
      feeTenantId={feeTenantId}
      onFeeTenantChange={setFeeTenantId}
      platformFee={platformFeeQuery.data}
      isLoadingPlatformFee={platformFeeQuery.isLoading}
      onSavePlatformFee={handleSavePlatformFee}
      onRevokeSupportGrant={handleRevokeSupportGrant}
      onCreatePlan={handleCreatePlan}
      onUpdatePlan={handleUpdatePlan}
      onDeletePlan={handleDeletePlan}
      onUpsertPrice={handleUpsertPrice}
      onDeletePrice={handleDeletePrice}
      onRefreshAll={handleRefreshAll}
    />
  );
}

