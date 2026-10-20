"use client";

import { toast } from "sonner";

import { StockLocationsView } from "@/components/dashboard";
import {
  useArchiveStockLocationMutation,
  useCreateStockLocationMutation,
  useStockLocationsQuery,
} from "@/hooks/use-inventory";
import {
  useCurrentSubscriptionPlanQuery,
  useSubscriptionPlansQuery,
} from "@/hooks/use-subscriptions";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { ICreateStockLocationRequest } from "@/interface";
import { describeRequestError, useScopeStore } from "@/lib";

export default function StockLocationsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const activeBranchId = branchId && branchId !== "all" ? branchId : undefined;

  const locationsQuery = useStockLocationsQuery({
    branch_id: activeBranchId,
  });

  const subscriptionPlans = useSubscriptionPlansQuery();
  const currentSubscription = useCurrentSubscriptionPlanQuery(businessId || undefined);

  const activePlan = subscriptionPlans.data?.find(
    (p) => p.code === (currentSubscription.data?.effective_plan_code ?? currentSubscription.data?.plan_code),
  );
  const maxWarehouses = activePlan?.entitlements?.max_non_branch_locations ?? 1;
  const currentWarehouses =
    locationsQuery.data?.filter((l) => l.kind === "warehouse" && !l.archived_at).length ?? 0;

  const createLocationMutation = useCreateStockLocationMutation();
  const archiveLocationMutation = useArchiveStockLocationMutation();

  const handleCreateLocation = async (data: ICreateStockLocationRequest) => {
    try {
      const payload: ICreateStockLocationRequest = {
        ...data,
        branch_id: data.branch_id || activeBranchId || null,
      };
      await createLocationMutation.mutateAsync(payload);
      toast.success("Stock location created successfully");
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to create location");
      throw error;
    }
  };

  const handleArchiveLocation = async (locationId: string) => {
    try {
      await archiveLocationMutation.mutateAsync(locationId);
      toast.success("Location archived successfully");
    } catch (error) {
      toast.error(describeRequestError(error) || "Cannot archive location with active stock");
      throw error;
    }
  };

  return (
    <StockLocationsView
      role={role}
      countryCode={membership?.country_code ?? undefined}
      locations={locationsQuery.data}
      isLoading={locationsQuery.isLoading}
      maxWarehouses={maxWarehouses}
      currentWarehouses={currentWarehouses}
      onCreateLocation={handleCreateLocation}
      onArchiveLocation={handleArchiveLocation}
    />
  );
}
