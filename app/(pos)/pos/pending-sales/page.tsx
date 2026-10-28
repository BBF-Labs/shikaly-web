"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { KioskHeaderLink, KioskStatus, PendingSalesPanel, PosKioskFrame } from "@/components/pos";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { useOfflineQueue } from "@/hooks/use-offline-queue";
import { usePairedDevice } from "@/hooks/use-paired-device";
import { ROUTES, useAuthStore } from "@/lib";

export default function PendingSalesPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const online = useNetworkStatus();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locked = useAuthStore((state) => state.locked);
  const [device] = usePairedDevice();
  const { entries, syncing, retry, discard } = useOfflineQueue();
  const { flush } = useOfflineSync(false);

  const redirectTo = hydrated && (!isAuthenticated || locked) ? ROUTES.CASHIER_PIN_SIGN_IN : null;
  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  const handleRetry = (operationId: string) => {
    retry(operationId);
    void flush();
  };

  const handleDiscard = (operationId: string) => {
    discard(operationId);
    toast.success("Sale discarded.");
  };

  return (
    <PosKioskFrame
      branchName={hydrated ? (device?.branch_name ?? null) : null}
      terminalName={hydrated ? (device?.name ?? null) : null}
      actions={
        <KioskHeaderLink href={ROUTES.POS} icon={<ArrowLeft aria-hidden="true" />}>
          Back to till
        </KioskHeaderLink>
      }
    >
      {!hydrated || redirectTo ? (
        <KioskStatus pending title="Opening pending sales…" />
      ) : (
        <PendingSalesPanel
          entries={entries}
          online={online}
          syncing={syncing}
          onSyncNow={() => void flush()}
          onRetry={handleRetry}
          onDiscard={handleDiscard}
        />
      )}
    </PosKioskFrame>
  );
}
