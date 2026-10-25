"use client";

import { toast } from "sonner";

import { StockLocationsView } from "@/components/dashboard";
import {
  useArchiveStockLocationMutation,
  useCreateStockLocationMutation,
  useStockLocationsQuery,
} from "@/hooks/use-inventory";
import { usePlanLimitGuard } from "@/hooks/use-plan-limits";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { ICreateStockLocationRequest } from "@/interface";
import { describeRequestError, useScopeStore } from "@/lib";

export default function StockLocationsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const profile = useProfileQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const activeBranchId = branchId && branchId !== "all" ? branchId : undefined;

  const locationsQuery = useStockLocationsQuery({
    branch_id: activeBranchId,
  });

  const locationLimit = usePlanLimitGuard("locations");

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
      authorities={profile.data?.authorities}
      countryCode={membership?.country_code ?? undefined}
      locations={locationsQuery.data}
      isLoading={locationsQuery.isLoading}
      planLimit={activeBranchId ? null : locationLimit.guard}
      onPlanLimitReached={locationLimit.showLimitDialog}
      onCreateLocation={handleCreateLocation}
      onArchiveLocation={handleArchiveLocation}
    />
  );
}
