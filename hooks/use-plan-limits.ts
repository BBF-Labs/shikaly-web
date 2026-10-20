"use client";

import { useMemo } from "react";

import { useStockLocationsQuery } from "@/hooks/use-inventory";
import { useStaffListQuery } from "@/hooks/use-staff";
import { useCurrentSubscriptionPlanQuery, useSubscriptionPlansQuery } from "@/hooks/use-subscriptions";
import { useSyncDevicesQuery } from "@/hooks/use-sync";
import { useBranchesQuery } from "@/hooks/use-tenancy";
import {
  allowedForLimit,
  countActiveDevices,
  countNonBranchLocations,
  countStaffSeats,
  resolvePlanLimitGuard,
  toPlanLimitError,
  usePlanLimitStore,
  useScopeStore,
  type IPlanLimitGuard,
  type TPlanLimitKey,
} from "@/lib";

export interface IPlanLimitAccess {
  guard: IPlanLimitGuard | null;
  showLimitDialog: () => void;
}

/** Usage against the plan limit for one resource, plus a way to open the shared limit dialog. The backend 402 stays the authority. */
export function usePlanLimitGuard(limitKey: TPlanLimitKey): IPlanLimitAccess {
  const businessId = useScopeStore((state) => state.businessId);
  const showLimit = usePlanLimitStore((state) => state.show);
  const subscription = useCurrentSubscriptionPlanQuery(businessId || undefined);
  const plans = useSubscriptionPlansQuery();
  const branches = useBranchesQuery(limitKey === "branches" ? businessId : "");
  const devices = useSyncDevicesQuery(limitKey === "devices" ? businessId : null);
  const staff = useStaffListQuery(businessId || undefined, limitKey === "staff" && !!businessId);
  const locations = useStockLocationsQuery({}, limitKey === "locations");

  const planCode = subscription.data?.effective_plan_code ?? subscription.data?.plan_code ?? "";
  const plan = plans.data?.find((candidate) => candidate.code === planCode);
  const allowed = allowedForLimit(limitKey, subscription.data, plan);

  const used = {
    branches: branches.data?.length,
    devices: devices.data ? countActiveDevices(devices.data) : undefined,
    staff: staff.data ? countStaffSeats(staff.data) : undefined,
    locations: locations.data ? countNonBranchLocations(locations.data) : undefined,
  }[limitKey];

  const guard = useMemo(() => resolvePlanLimitGuard(limitKey, used, allowed), [limitKey, used, allowed]);

  return {
    guard,
    showLimitDialog: () => {
      if (guard) showLimit(toPlanLimitError(guard, planCode));
    },
  };
}
