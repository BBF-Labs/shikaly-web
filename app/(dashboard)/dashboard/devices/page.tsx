"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DevicesView } from "@/components/dashboard";
import { usePairedDevice } from "@/hooks/use-paired-device";
import { useRevokeSyncDeviceMutation, useSyncDevicesQuery } from "@/hooks/use-sync";
import { usePlanLimitGuard } from "@/hooks/use-plan-limits";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import { describeRequestError, ROUTES, useScopeStore } from "@/lib";

export default function DevicesPage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const branches = useBranchesQuery(businessId || "");
  const syncDevices = useSyncDevicesQuery(businessId);
  const deviceLimit = usePlanLimitGuard("devices");
  const revokeDeviceMutation = useRevokeSyncDeviceMutation();
  const [pairedDevice, setPairedDevice] = usePairedDevice(businessId);

  const membership = businesses.data?.find((b) => b.id === businessId);

  const handleRevokeDevice = async (deviceId: string) => {
    try {
      await revokeDeviceMutation.mutateAsync(deviceId);
    } catch (error) {
      toast.error(describeRequestError(error));
      throw error;
    }
  };

  const handleUnpairThisBrowser = () => {
    setPairedDevice(null, businessId);
    toast.info("This browser is no longer a till for this business.");
  };

  const handleOpenTill = () => {
    router.replace(ROUTES.CASHIER_PIN_SIGN_IN);
  };

  return (
    <DevicesView
      businessName={membership?.name ?? "Your business"}
      branches={branches.data ?? []}
      pairedDevice={pairedDevice}
      devices={syncDevices.data ?? []}
      isLoading={syncDevices.isLoading}
      onRevokeDevice={handleRevokeDevice}
      isRevokingDevice={revokeDeviceMutation.isPending}
      onUnpairThisBrowser={handleUnpairThisBrowser}
      onOpenTill={handleOpenTill}
      planLimit={deviceLimit.guard}
      onPlanLimitReached={deviceLimit.showLimitDialog}
    />
  );
}
