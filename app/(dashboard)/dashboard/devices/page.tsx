"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DevicesView } from "@/components/dashboard";
import { usePairedDevice } from "@/hooks/use-paired-device";
import { useRevokeSyncDeviceMutation, useSyncDevicesQuery, useUpdateSyncDeviceMutation } from "@/hooks/use-sync";
import { useTillPaperWidth } from "@/hooks/use-till-paper-width";
import { usePlanLimitGuard } from "@/hooks/use-plan-limits";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { TPaperWidthMm } from "@/interface";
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
  const paperWidthMm = useTillPaperWidth();
  const updateDevice = useUpdateSyncDeviceMutation();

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

  const handlePaperWidthChange = async (width: TPaperWidthMm) => {
    if (!pairedDevice) return;
    try {
      await updateDevice.mutateAsync({ deviceId: pairedDevice.device_id, data: { paper_width_mm: width } });
      setPairedDevice({ ...pairedDevice, paper_width_mm: width }, businessId);
      toast.success(`Receipts on ${pairedDevice.name} now print on ${width} mm paper.`);
    } catch (error) {
      toast.error(describeRequestError(error));
    }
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
      paperWidthMm={paperWidthMm}
      onPaperWidthChange={handlePaperWidthChange}
      isSavingPaperWidth={updateDevice.isPending}
    />
  );
}
