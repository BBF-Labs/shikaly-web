"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CashCountForm, CashMovementList, KioskHeaderLink, KioskStatus, PosKioskFrame, ShiftSummary, type TSlipWidth } from "@/components/pos";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLazyRef } from "@/hooks/use-lazy-ref";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflineQueue } from "@/hooks/use-offline-queue";
import { useTillIdentity } from "@/hooks/use-till";
import { useProfileQuery } from "@/hooks/use-profile";
import { useCashMovementsQuery, useCashUpShiftMutation, useCurrentShiftQuery, useEndShiftMutation } from "@/hooks/use-shifts";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import { useTillPaperWidth } from "@/hooks/use-till-paper-width";
import type { ICashUpRequest } from "@/interface";
import {
  clearSessionQueries,
  createOutboxEntry,
  isLocalShiftId,
  LOCAL_SHIFT_PREFIX,
  mergeCashMovements,
  saveTillSection,
  describePosError,
  describeRequestError,
  queryKeys,
  ROUTES,
  useAuthStore,
  useScopeStore,
  clampQuantity,
  countTotalMinor,
  type TCashCount,
  toCashCountLines,
  createAttemptKeys,
  canAccessBackOffice,
} from "@/lib";
import { formatTime } from "@/lib/utils";

const CASH_UP_ACTION = "cash-up";

export default function ShiftClosePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locked = useAuthStore((state) => state.locked);
  const offlineSession = useAuthStore((state) => !!state.offlineCashier);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const { identity: device, resolved: tillResolved } = useTillIdentity();
  const online = useNetworkStatus();
  const offlineQueue = useOfflineQueue();

  const signedIn = hydrated && isAuthenticated && !locked;
  const shift = useCurrentShiftQuery(signedIn, device?.device_id);
  const shiftId = shift.data?.id ?? null;
  const savedMovements = useCashMovementsQuery(shiftId, signedIn && online && !!shiftId && !shiftId.startsWith(LOCAL_SHIFT_PREFIX));
  const movements = shiftId ? mergeCashMovements(shiftId, savedMovements.data ?? [], offlineQueue.entries) : [];
  const pendingMovementIds = new Set(
    offlineQueue.entries.filter((entry) => entry.kind === "cash_movement").map((entry) => String(entry.payload?.client_operation_id ?? entry.operationId)),
  );
  const profile = useProfileQuery(signedIn);
  const businesses = useBusinessesQuery(signedIn);
  const activeBusinessId = businessId || (device?.business_id === businessId ? device.business_id : "");
  const branches = useBranchesQuery(signedIn ? activeBusinessId : "");
  const cashUp = useCashUpShiftMutation();
  const endShift = useEndShiftMutation();
  const attemptKeys = useLazyRef(() => createAttemptKeys());

  const [count, setCount] = useState<TCashCount>({});
  const [note, setNote] = useState("");
  const tillPaperWidth = useTillPaperWidth();
  const [chosenSlipWidth, setSlipWidth] = useState<TSlipWidth | null>(null);
  const slipWidth = chosenSlipWidth ?? tillPaperWidth;
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  const currentBusiness =
    businesses.data?.find((b) => b.id === activeBusinessId) ??
    (businesses.data?.length === 1 ? businesses.data[0] : undefined);
  const canBackOffice = canAccessBackOffice(profile.data?.authorities);

  const routeAfterShiftEnd = () => {
    queryClient.removeQueries({ queryKey: queryKeys.shifts.all });
    queryClient.removeQueries({ queryKey: queryKeys.sell.all });

    if (canBackOffice) {
      router.replace(ROUTES.DASHBOARD);
    } else {
      clearAuth();
      clearSessionQueries(queryClient);
      router.replace(device && device.business_id === businessId ? ROUTES.TILL : ROUTES.SIGN_IN);
    }
  };

  const { resolved: capabilitiesResolved, hasDrawerShifts } = useBusinessCapabilities();

  let redirectTo: string | null = null;
  if (hydrated && (!isAuthenticated || locked)) redirectTo = ROUTES.TILL;
  else if (tillResolved && (!device || device.business_id !== businessId)) redirectTo = ROUTES.POS;
  // No open shift to count (and not mid sign-out or cashing-up): open one first.
  else if (
    capabilitiesResolved &&
    shift.isSuccess &&
    shift.data === null &&
    !cashUp.isPending &&
    !cashUp.isSuccess &&
    !endShift.isPending &&
    !endShift.isSuccess
  ) {
    redirectTo = ROUTES.POS_SHIFT_OPEN;
  }

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  const isDeviceValid = Boolean(device && device.business_id === businessId);
  const branchName =
    (isDeviceValid ? device?.branch_name : null) ?? branches.data?.find((branch) => branch.id === branchId)?.name ?? "Your branch";
  const businessName =
    currentBusiness?.name ?? (isDeviceValid ? device?.business_name : null) ?? "Shikaly";
  const terminalName = (isDeviceValid ? device?.name : null) ?? "Unpaired browser";
  const cashierName = shift.data?.cashier_name ?? profile.data?.name ?? "You";
  const totalMinor = countTotalMinor(count);

  // Offline: the close is queued, the till forgets its shift now and the server catches up from the outbox.
  const closeOffline = (countedMinor: number | null, notes: string | null) => {
    const current = shift.data;
    if (!current || !device) return;
    const localId = isLocalShiftId(current.id) ? current.id.slice(LOCAL_SHIFT_PREFIX.length) : null;
    const closedAt = new Date().toISOString();
    void offlineQueue
      .enqueue(
        createOutboxEntry({
          operationId: crypto.randomUUID(),
          kind: "shift_close",
          payload: { shift_id: localId ? null : current.id, counted_cash_minor: countedMinor, notes },
          queuedAt: closedAt,
          cashierUserId: profile.data?.id ?? null,
          offlineSession,
          amountMinor: countedMinor,
          shiftId: current.id,
          dependsOn: localId,
        }),
      )
      .then(() => saveTillSection({ section: "open_shift", version: "local", data: { shift: null }, fetched_at: closedAt }))
      .catch(() => undefined)
      .finally(() => {
        queryClient.setQueryData(queryKeys.shifts.current(device.device_id), null);
        toast.success("Shift closed on this till. It syncs when the connection is back.");
        router.replace(ROUTES.POS);
      });
  };

  const handleCashUp = () => {
    if (!shift.data || cashUp.isPending) return;
    const trimmedNote = note.trim();
    if (!online) {
      closeOffline(totalMinor, trimmedNote === "" ? null : trimmedNote);
      return;
    }
    const body: ICashUpRequest = {
      shift_id: shift.data.id,
      counted_cash_minor: totalMinor,
      denominations: toCashCountLines(count),
      note: trimmedNote === "" ? null : trimmedNote,
    };
    cashUp.mutate(
      { body, idempotencyKey: attemptKeys.current.keyFor(CASH_UP_ACTION, body) },
      {
        onSuccess: () => {
          attemptKeys.current.settle(CASH_UP_ACTION, body);
          toast.success("Shift ended and cash-up recorded successfully.");
          routeAfterShiftEnd();
        },
        onError: (err) => {
          toast.error(describePosError(err));
        },
      },
    );
  };

  const handleEndWithoutCount = () => {
    if (!shift.data || endShift.isPending) return;
    if (!online) {
      closeOffline(null, null);
      return;
    }
    endShift.mutate(
      { shift_id: shift.data.id },
      {
        onSuccess: () => {
          toast.success("Shift ended.");
          routeAfterShiftEnd();
        },
        onError: (err) => {
          toast.error(describePosError(err));
        },
      },
    );
  };

  const handleEndShift = () => {
    if (!shift.data || endShift.isPending) return;
    endShift.mutate(
      { shift_id: shift.data.id, counted_cash_minor: shift.data.summary?.counted_cash_minor ?? totalMinor },
      {
        onSuccess: () => {
          toast.success("Shift ended successfully.");
          routeAfterShiftEnd();
        },
        onError: (err) => {
          toast.error(describePosError(err));
        },
      },
    );
  };

  let content: React.ReactNode;
  if (shift.isError) {
    content = (
      <KioskStatus
        title="We couldn't load your shift"
        description={describeRequestError(shift.error)}
        action={
          <Button variant="accent" pending={shift.isFetching} onClick={() => void shift.refetch()}>
            Try again
          </Button>
        }
      />
    );
  } else if (cashUp.isSuccess || endShift.isSuccess) {
    content = <KioskStatus pending title="Shift ended" description={canBackOffice ? "Redirecting to dashboard…" : "Signing you out…"} />;
  } else if (cashUp.isPending || endShift.isPending) {
    content = <KioskStatus pending title="Closing shift…" description="Reconciling counted cash drawer float…" />;
  } else if (!signedIn || !tillResolved || redirectTo || !capabilitiesResolved || !shift.data) {
    content = <KioskStatus pending title="Loading your shift…" />;
  } else if (!hasDrawerShifts) {
    content = (
      <KioskStatus
        title="End your shift?"
        description={`Started ${formatTime(shift.data.opened_at)} on ${terminalName}. Everything you sold stays in the records.`}
        action={
          <Button variant="dark" size="lg" className="h-14 px-8 text-base" onClick={handleEndWithoutCount}>
            End shift
          </Button>
        }
      />
    );
  } else if (shift.data.summary) {
    content = (
      <ShiftSummary
        shift={shift.data}
        summary={shift.data.summary}
        businessName={businessName}
        branchName={branchName}
        terminalName={terminalName}
        cashierName={cashierName}
        slipWidth={slipWidth}
        onSlipWidthChange={setSlipWidth}
        onPrint={() => window.print()}
        onEndShift={() => setShowCloseConfirm(true)}
        ending={endShift.isPending}
        error={endShift.error ? describePosError(endShift.error) : null}
        movements={movements}
      />
    );
  } else {
    content = (
      <CashCountForm
        count={count}
        totalMinor={totalMinor}
        onQuantityChange={(denominationId, quantity) =>
          setCount((current) => ({ ...current, [denominationId]: clampQuantity(quantity) }))
        }
        note={note}
        onNoteChange={setNote}
        onSubmit={handleCashUp}
        pending={cashUp.isPending}
        error={cashUp.error ? describePosError(cashUp.error) : null}
        shiftLabel={`${cashierName} · opened ${formatTime(shift.data.opened_at)}`}
      />
    );
  }

  // Once counted, there's no going back to sell on this shift.
  const canReturnToTill = signedIn && !!shift.data && !shift.data.summary && !cashUp.isPending && !cashUp.isSuccess;

  return (
    <>
      <PosKioskFrame
        branchName={hydrated ? branchName : null}
        terminalName={hydrated ? terminalName : null}
        actions={
          <div className="flex items-center gap-2">
            {canBackOffice && (
              <KioskHeaderLink href={ROUTES.DASHBOARD} icon={<LayoutDashboard aria-hidden="true" />}>
                Back to office
              </KioskHeaderLink>
            )}
            {canReturnToTill && (
              <KioskHeaderLink href={ROUTES.POS} icon={<ArrowLeft aria-hidden="true" />}>
                Back to till
              </KioskHeaderLink>
            )}
          </div>
        }
      >
        {content}
        {signedIn && shift.data && hasDrawerShifts && !cashUp.isPending && !endShift.isPending && (
          <div className="mx-auto mt-4 w-full max-w-3xl">
            <CashMovementList movements={movements} pendingIds={pendingMovementIds} />
          </div>
        )}
      </PosKioskFrame>

      <ConfirmDialog
        open={showCloseConfirm}
        onOpenChange={setShowCloseConfirm}
        title="End shift & exit?"
        description={
          canBackOffice
            ? "This will finalize your cash drawer shift and take you back to the business dashboard."
            : "This will finalize your cash drawer shift and sign you out of this terminal."
        }
        confirmLabel={canBackOffice ? "End shift & go to dashboard" : "End shift & sign out"}
        cancelLabel="Back to summary"
        isPending={endShift.isPending}
        pendingLabel="Ending shift…"
        variant="destructive"
        onConfirm={handleEndShift}
      />
    </>
  );
}
