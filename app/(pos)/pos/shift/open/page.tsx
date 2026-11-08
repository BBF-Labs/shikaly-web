"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LayoutDashboard, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { KioskHeaderButton, KioskHeaderLink, KioskStatus, PosKioskFrame, ShiftFloatForm } from "@/components/pos";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLazyRef } from "@/hooks/use-lazy-ref";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflineQueue } from "@/hooks/use-offline-queue";
import { useTillIdentity } from "@/hooks/use-till";
import { useProfileQuery } from "@/hooks/use-profile";
import { useCurrentShiftQuery, useStartShiftMutation } from "@/hooks/use-shifts";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IShift, IStartShiftRequest } from "@/interface";
import {
  API_ERROR_CODES,
  clearSessionQueries,
  describeRequestError,
  getErrorCode,
  createOutboxEntry,
  LOCAL_SHIFT_PREFIX,
  saveTillSection,
  queryKeys,
  ROUTES,
  SCOPE_ALL_VALUE,
  useAuthStore,
  useScopeStore,
  addToAmountEntry,
  amountEntryToMinor,
  applyAmountKey,
  type TAmountKey,
  createAttemptKeys,
  decidePosShiftGate,
  canAccessBackOffice,
  getErrorStatus,
} from "@/lib";
import { formatDate, formatTime } from "@/lib/utils";

const START_ACTION = "start-shift";
const AMOUNT_KEYS = new Set<string>(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "backspace"]);

/**
 * C2: the cashier keys in the opening float and opens a shift. A cashier who already has an open
 * shift (PIN unlock always lands here) goes straight on to the till.
 */
export default function ShiftOpenPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locked = useAuthStore((state) => state.locked);
  const offlineSession = useAuthStore((state) => !!state.offlineCashier);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const setBranchId = useScopeStore((state) => state.setBranchId);
  const { identity: device, resolved: tillResolved } = useTillIdentity();
  const online = useNetworkStatus();
  const offlineQueue = useOfflineQueue();

  const signedIn = hydrated && isAuthenticated && !locked;
  const shift = useCurrentShiftQuery(signedIn, device?.device_id);
  const profile = useProfileQuery(signedIn);
  const businesses = useBusinessesQuery(signedIn);
  const memberships = businesses.data;
  const membership =
    memberships?.find((candidate) => candidate.id === businessId) ??
    (memberships?.length === 1 ? memberships[0] : undefined);
  const activeBusinessId = businessId || membership?.id || "";
  const canBackOffice = canAccessBackOffice(profile.data?.authorities);
  const { exponent } = useBusinessCurrency();
  const branches = useBranchesQuery(signedIn ? activeBusinessId : "");
  const startShift = useStartShiftMutation();
  const attemptKeys = useLazyRef(() => createAttemptKeys());

  const [entry, setEntry] = useState("");
  const [openedAt] = useState(() => new Date().toISOString());

  const { resolved: capabilitiesResolved, hasDrawerShifts } = useBusinessCapabilities();
  const gate = decidePosShiftGate({
    capabilitiesResolved,
    shiftsEnabled: capabilitiesResolved,
    shiftFetchedThisMount: shift.isFetchedAfterMount || (!online && shift.data !== undefined),
    shiftError: shift.isError,
    shiftUnreachable: shift.isError && getErrorStatus(shift.error) === undefined,
    shift: shift.data,
  });

  let redirectTo: string | null = null;
  if (hydrated && (!isAuthenticated || locked)) redirectTo = ROUTES.TILL;
  else if (tillResolved && (!device || device.business_id !== activeBusinessId)) redirectTo = ROUTES.POS;
  else if (gate.kind === "open" || gate.kind === "no-shifts") redirectTo = ROUTES.POS;
  else if (gate.kind === "counted") redirectTo = ROUTES.POS_SHIFT_CLOSE;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  const handleLock = () => {
    clearAuth();
    clearSessionQueries(queryClient);
    router.replace(ROUTES.TILL);
  };

  const isDeviceValid = Boolean(device && device.business_id === activeBusinessId);
  const branchList = branches.data ?? [];
  const resolvedBranch =
    branchList.find((b) => b.id === (isDeviceValid ? device?.branch_id : (branchId !== SCOPE_ALL_VALUE && branchId ? branchId : ""))) ??
    branchList.find((b) => b.id === membership?.branch_id) ??
    branchList.find((b) => b.is_main) ??
    branchList[0];
  const effectiveBranchId = (isDeviceValid ? device?.branch_id : null) ?? resolvedBranch?.id ?? (branchId !== SCOPE_ALL_VALUE ? branchId : "");
  const branchName =
    (isDeviceValid ? device?.branch_name : null) ?? resolvedBranch?.name ?? "Your branch";
  const terminalName = (isDeviceValid ? device?.name : null) ?? "Unpaired browser";
  const amountMinor = amountEntryToMinor(entry, exponent);

  const handleSubmit = () => {
    if (startShift.isPending) return;
    if (!effectiveBranchId) return;

    if (effectiveBranchId && branchId !== effectiveBranchId) {
      setBranchId(effectiveBranchId);
    }

    if (!device) return;
    const effectiveDeviceId = device.device_id;
    const body: IStartShiftRequest = {
      opening_cash_minor: amountMinor,
      branch_id: effectiveBranchId,
      device_id: effectiveDeviceId,
    };
    if (!online) {
      // Offline: the shift opens on this till now and reaches the server from the outbox.
      const operationId = crypto.randomUUID();
      const openedAtNow = new Date().toISOString();
      const localShift: IShift = {
        id: `${LOCAL_SHIFT_PREFIX}${operationId}`,
        business_id: device.business_id,
        branch_id: effectiveBranchId,
        device_id: effectiveDeviceId,
        user_id: profile.data?.id ?? "",
        cashier_name: profile.data?.name ?? null,
        status: "open",
        opening_cash_minor: amountMinor,
        opened_at: openedAtNow,
        closed_at: null,
        summary: null,
      };
      void offlineQueue
        .enqueue(
          createOutboxEntry({
            operationId,
            kind: "shift_open",
            payload: { opening_cash_minor: amountMinor, currency: device.currency },
            queuedAt: openedAtNow,
            cashierUserId: profile.data?.id ?? null,
            offlineSession,
            amountMinor,
            shiftId: localShift.id,
          }),
        )
        .then(() =>
          saveTillSection({ section: "open_shift", version: "local", data: { shift: localShift }, fetched_at: openedAtNow }),
        )
        .catch(() => undefined)
        .finally(() => {
          queryClient.setQueryData(queryKeys.shifts.current(effectiveDeviceId), localShift);
          router.replace(ROUTES.POS);
        });
      return;
    }
    startShift.mutate(
      { body, idempotencyKey: attemptKeys.current.keyFor(START_ACTION, body) },
      {
        onSuccess: () => {
          attemptKeys.current.settle(START_ACTION, body);
          router.replace(ROUTES.POS);
        },
        onError: (error) => {
          // Opened elsewhere (another tab, a retry that landed): reading it again sends the cashier on.
          if (getErrorCode(error) === API_ERROR_CODES.SHIFT_ALREADY_OPEN) {
            void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
            void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
            router.replace(ROUTES.POS);
          }
        },
      },
    );
  };

  const autoStarted = useRef(false);
  const shouldAutoStart =
    capabilitiesResolved && !hasDrawerShifts && signedIn && !redirectTo && gate.kind === "no-shift" && Boolean(effectiveBranchId);

  useEffect(() => {
    if (!shouldAutoStart || autoStarted.current) return;
    autoStarted.current = true;
    handleSubmit();
    // handleSubmit reads the latest state; the ref keeps this to a single start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoStart]);

  useEffect(() => {
    if (startShift.isError) autoStarted.current = false;
  }, [startShift.isError]);

  let content: React.ReactNode;
  if (gate.kind === "error") {
    content = (
      <KioskStatus
        title="We couldn't check your shift"
        description={describeRequestError(shift.error)}
        action={
          <Button variant="accent" pending={shift.isFetching} onClick={() => void shift.refetch()}>
            Try again
          </Button>
        }
      />
    );
  } else if (!signedIn || !tillResolved || redirectTo || gate.kind === "loading") {
    content = <KioskStatus pending title="Checking your shift…" />;
  } else if (capabilitiesResolved && !hasDrawerShifts) {
    content = startShift.error ? (
      <KioskStatus
        title="We couldn't start your shift"
        description={describeRequestError(startShift.error)}
        action={
          <Button variant="accent" onClick={handleSubmit}>
            Try again
          </Button>
        }
      />
    ) : (
      <KioskStatus pending title="Starting your shift…" />
    );
  } else {
    content = (
      <ShiftFloatForm
        cashierName={profile.data?.name ?? "You"}
        branchName={branchName}
        terminalName={terminalName}
        dateLabel={formatDate(openedAt)}
        timeLabel={formatTime(openedAt)}
        entry={entry}
        amountMinor={amountMinor}
        onKey={(key) => {
          if (AMOUNT_KEYS.has(key)) setEntry((current) => applyAmountKey(current, key as TAmountKey, exponent));
        }}
        onAdd={(addMinor) => setEntry((current) => addToAmountEntry(current, addMinor, exponent))}
        onClear={() => setEntry("")}
        onSubmit={handleSubmit}
        pending={startShift.isPending}
        error={startShift.error ? describeRequestError(startShift.error) : null}
      />
    );
  }

  return (
    <PosKioskFrame
      branchName={hydrated ? branchName : null}
      terminalName={hydrated ? terminalName : null}
      actions={
        signedIn ? (
          <div className="flex items-center gap-2">
            {canBackOffice && (
              <KioskHeaderLink href={ROUTES.DASHBOARD} icon={<LayoutDashboard className="size-4" aria-hidden="true" />}>
                Back to office
              </KioskHeaderLink>
            )}
            <KioskHeaderButton icon={<Lock aria-hidden="true" />} onClick={handleLock}>
              Lock
            </KioskHeaderButton>
          </div>
        ) : null
      }
    >
      {content}
    </PosKioskFrame>
  );
}
