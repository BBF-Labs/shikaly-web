import type {
  IPlanLimitError,
  ISubscriptionPlan,
  ICurrentSubscription,
  IStaffListResponse,
  IStockLocation,
  ISyncStatus,
} from "@/interface";
import { describeLimitKey } from "@/lib/subscription-billing";

export type TPlanLimitKey = "branches" | "devices" | "staff" | "locations";

export interface IPlanLimitGuard {
  limitKey: TPlanLimitKey;
  used: number;
  allowed: number;
  reached: boolean;
}

export function resolvePlanLimitGuard(
  limitKey: TPlanLimitKey,
  used: number | undefined,
  allowed: number | undefined,
): IPlanLimitGuard | null {
  if (used === undefined || allowed === undefined) return null;
  return { limitKey, used, allowed, reached: used >= allowed };
}

export function planLimitUsageLabel(guard: IPlanLimitGuard): string {
  return `${guard.used} of ${guard.allowed} ${describeLimitKey(guard.limitKey)}`;
}

export function toPlanLimitError(guard: IPlanLimitGuard, planCode: string): IPlanLimitError {
  return { limit_key: guard.limitKey, current: guard.used, allowed: guard.allowed, plan_code: planCode, message: "" };
}

export function countActiveDevices(devices: Pick<ISyncStatus, "revoked">[]): number {
  return devices.filter((device) => !device.revoked).length;
}

export function countStaffSeats(list: Pick<IStaffListResponse, "staff" | "invitations">): number {
  return list.staff.filter((member) => member.status === "active").length + list.invitations.length;
}

export function countNonBranchLocations(locations: Pick<IStockLocation, "branch_id" | "archived_at">[]): number {
  return locations.filter((location) => !location.branch_id && !location.archived_at).length;
}

export function allowedForLimit(
  limitKey: TPlanLimitKey,
  subscription: Pick<ICurrentSubscription, "branches_limit" | "devices_limit" | "staff_limit" | "locations_limit"> | undefined,
  plan: Pick<ISubscriptionPlan, "entitlements"> | undefined,
): number | undefined {
  switch (limitKey) {
    case "branches":
      return subscription?.branches_limit;
    case "devices":
      return subscription?.devices_limit;
    case "staff":
      return subscription?.staff_limit;
    case "locations":
      return subscription?.locations_limit ?? plan?.entitlements.max_non_branch_locations;
  }
}
