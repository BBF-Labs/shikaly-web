"use client";

import { useState } from "react";
import { toast } from "sonner";

import { DevicesView, PairTillDialog } from "@/components/dashboard";
import {
  useCreatePairingCodeMutation,
  useRevokeSyncDeviceMutation,
  useSyncDevicesQuery,
  useUpdateSyncDeviceMutation,
} from "@/hooks/use-sync";
import { useTillIdentity } from "@/hooks/use-till";
import { useTillPaperWidth } from "@/hooks/use-till-paper-width";
import { usePlanLimitGuard } from "@/hooks/use-plan-limits";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { ITillPairingCode, TPaperWidthMm } from "@/interface";
import { describeRequestError, ROUTES, SCOPE_ALL_VALUE, useScopeStore, useTillStore } from "@/lib";

export default function DevicesPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const scopeBranchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const branches = useBranchesQuery(businessId || "");
  const syncDevices = useSyncDevicesQuery(businessId);
  const deviceLimit = usePlanLimitGuard("devices");
  const revokeDeviceMutation = useRevokeSyncDeviceMutation();
  const createPairingCode = useCreatePairingCodeMutation();
  const { identity } = useTillIdentity();
  const updateIdentity = useTillStore((state) => state.update);
  const wipeTill = useTillStore((state) => state.wipe);
  const paperWidthMm = useTillPaperWidth();
  const updateDevice = useUpdateSyncDeviceMutation();
  const [pairOpen, setPairOpen] = useState(false);
  const [pairingCode, setPairingCode] = useState<ITillPairingCode | null>(null);

  const membership = businesses.data?.find((b) => b.id === businessId);
  const tillHere = identity && identity.business_id === businessId ? identity : null;
  const branchList = branches.data ?? [];
  const defaultBranchId =
    scopeBranchId && scopeBranchId !== SCOPE_ALL_VALUE
      ? scopeBranchId
      : ((branchList.find((branch) => branch.is_main) ?? branchList[0])?.id ?? "");

  const handleRevokeDevice = async (deviceId: string) => {
    try {
      await revokeDeviceMutation.mutateAsync(deviceId);
    } catch (error) {
      toast.error(describeRequestError(error));
      throw error;
    }
  };

  const handleUnpairThisBrowser = () => {
    void wipeTill();
    toast.info("This browser is no longer a till for this business.");
  };

  const handlePaperWidthChange = async (width: TPaperWidthMm) => {
    if (!tillHere) return;
    try {
      await updateDevice.mutateAsync({ deviceId: tillHere.device_id, data: { paper_width_mm: width } });
      await updateIdentity({ paper_width_mm: width });
      toast.success(`Receipts on ${tillHere.name} now print on ${width} mm paper.`);
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleOpenTill = () => {
    window.location.assign(ROUTES.TILL);
  };

  const handlePairOpenChange = (open: boolean) => {
    setPairOpen(open);
    if (!open) {
      setPairingCode(null);
      createPairingCode.reset();
      void syncDevices.refetch();
    }
  };

  const handleGenerate = ({ branchId, tillName }: { branchId: string; tillName: string | null }) => {
    createPairingCode.mutate(
      { branch_id: branchId, till_name: tillName },
      { onSuccess: (result) => setPairingCode(result) },
    );
  };

  return (
    <>
      <DevicesView
        businessName={membership?.name ?? "Your business"}
        branches={branchList}
        pairedDevice={tillHere}
        devices={syncDevices.data ?? []}
        isLoading={syncDevices.isLoading}
        onRevokeDevice={handleRevokeDevice}
        isRevokingDevice={revokeDeviceMutation.isPending}
        onUnpairThisBrowser={handleUnpairThisBrowser}
        onOpenTill={handleOpenTill}
        onPairTill={() => setPairOpen(true)}
        planLimit={deviceLimit.guard}
        onPlanLimitReached={deviceLimit.showLimitDialog}
        paperWidthMm={paperWidthMm}
        onPaperWidthChange={handlePaperWidthChange}
        isSavingPaperWidth={updateDevice.isPending}
      />
      {pairOpen && (
        <PairTillDialog
          key={defaultBranchId}
          open={pairOpen}
          onOpenChange={handlePairOpenChange}
          branches={branchList}
          defaultBranchId={defaultBranchId}
          pairingCode={pairingCode}
          pending={createPairingCode.isPending}
          error={createPairingCode.error ? describeRequestError(createPairingCode.error) : null}
          onGenerate={handleGenerate}
        />
      )}
    </>
  );
}
