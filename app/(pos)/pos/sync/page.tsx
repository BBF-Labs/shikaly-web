"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { KioskHeaderLink, KioskStatus, PosKioskFrame, SyncQueuePanel } from "@/components/pos";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflineQueue } from "@/hooks/use-offline-queue";
import { useOfflineSync } from "@/hooks/use-offline-sync";
import { useTillIdentity } from "@/hooks/use-till";
import { ROUTES } from "@/lib";

/** The till's outbox: what is waiting, syncing, failed or in conflict, with retry and discard. */
export default function PosSyncPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const online = useNetworkStatus();
  const { identity, resolved } = useTillIdentity();
  const { entries, loaded, syncing, lastSyncAt, retry, discard } = useOfflineQueue();
  const { flush, canSync } = useOfflineSync(false);

  // The outbox belongs to the paired till, not to a cashier: a locked till can still show it.
  const redirectTo = resolved && !identity ? ROUTES.TILL : null;
  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  const handleRetry = async (operationId: string) => {
    await retry(operationId);
    void flush();
  };

  const handleDiscard = async (operationId: string) => {
    await discard(operationId);
    toast.success("Removed from the sync queue.");
  };

  const ready = hydrated && resolved && !!identity && loaded;

  return (
    <PosKioskFrame
      branchName={ready ? (identity?.branch_name ?? null) : null}
      terminalName={ready ? (identity?.name ?? null) : null}
      className="justify-start"
      actions={
        <KioskHeaderLink href={ROUTES.POS} icon={<ArrowLeft aria-hidden="true" />}>
          Back to till
        </KioskHeaderLink>
      }
    >
      {!ready || redirectTo ? (
        <KioskStatus pending title="Opening sync…" />
      ) : (
        <SyncQueuePanel
          entries={entries}
          online={online}
          syncing={syncing}
          lastSyncAt={lastSyncAt}
          canSync={canSync}
          onSyncNow={() => void flush()}
          onRetry={(operationId) => void handleRetry(operationId)}
          onDiscard={(operationId) => void handleDiscard(operationId)}
        />
      )}
    </PosKioskFrame>
  );
}
