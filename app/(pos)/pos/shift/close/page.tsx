"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { CashCountForm, KioskHeaderLink, KioskStatus, PosKioskFrame, ShiftSummary, type TSlipWidth } from "@/components/pos";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLazyRef } from "@/hooks/use-lazy-ref";
import { usePairedDevice } from "@/hooks/use-paired-device";
import { useProfileQuery } from "@/hooks/use-profile";
import { useCashUpShiftMutation, useCurrentShiftQuery, useEndShiftMutation } from "@/hooks/use-shifts";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { ICashUpRequest } from "@/interface";
import {
  clearSessionQueries,
  describeRequestError,
  ROUTES,
  useAuthStore,
  useScopeStore,
  clampQuantity,
  countTotalMinor,
  type TCashCount,
  toCashCountLines,
  createAttemptKeys,
} from "@/lib";
import { formatTime } from "@/lib/utils";

const CASH_UP_ACTION = "cash-up";
const DEFAULT_SLIP_WIDTH: TSlipWidth = 80;

/**
 * C4 then C5: the blind cash-up, and once it's in, the shift summary with the thermal slip and
 * "End shift & sign out". A reload after the count lands straight on the summary, since the open
 * shift then carries it.
 */
export default function ShiftClosePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const [device] = usePairedDevice();

  const signedIn = hydrated && isAuthenticated;
  const shift = useCurrentShiftQuery(signedIn, device?.device_id);
  const profile = useProfileQuery(signedIn);
  const businesses = useBusinessesQuery(signedIn && !device);
  const branches = useBranchesQuery(signedIn && !device ? businessId : "");
  const cashUp = useCashUpShiftMutation();
  const endShift = useEndShiftMutation();
  const attemptKeys = useLazyRef(() => createAttemptKeys());

  const [count, setCount] = useState<TCashCount>({});
  const [note, setNote] = useState("");
  const [slipWidth, setSlipWidth] = useState<TSlipWidth>(DEFAULT_SLIP_WIDTH);

  let redirectTo: string | null = null;
  if (hydrated && !isAuthenticated) redirectTo = ROUTES.CASHIER_PIN_SIGN_IN;
  // No open shift to count (and not mid sign-out): open one first.
  else if (shift.isSuccess && shift.data === null && !endShift.isPending && !endShift.isSuccess) {
    redirectTo = ROUTES.POS_SHIFT_OPEN;
  }

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  const branchName =
    device?.branch_name ?? branches.data?.find((branch) => branch.id === branchId)?.name ?? "Your branch";
  const businessName =
    device?.business_name ?? businesses.data?.find((business) => business.id === businessId)?.name ?? "Shikaly";
  const terminalName = device?.name ?? "Unpaired browser";
  const cashierName = shift.data?.cashier_name ?? profile.data?.name ?? "You";
  const totalMinor = countTotalMinor(count);

  const handleCashUp = () => {
    if (!shift.data || cashUp.isPending) return;
    const trimmedNote = note.trim();
    const body: ICashUpRequest = {
      shift_id: shift.data.id,
      counted_cash_minor: totalMinor,
      denominations: toCashCountLines(count),
      note: trimmedNote === "" ? null : trimmedNote,
    };
    cashUp.mutate(
      { body, idempotencyKey: attemptKeys.current.keyFor(CASH_UP_ACTION, body) },
      { onSuccess: () => attemptKeys.current.settle(CASH_UP_ACTION, body) },
    );
  };

  const handleEndShift = () => {
    if (!shift.data || endShift.isPending) return;
    endShift.mutate(
      { shift_id: shift.data.id, counted_cash_minor: shift.data.summary?.counted_cash_minor ?? totalMinor },
      {
        onSuccess: () => {
          // The till stays paired; only this cashier's session goes.
          clearAuth();
          clearSessionQueries(queryClient);
          router.replace(ROUTES.CASHIER_PIN_SIGN_IN);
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
  } else if (endShift.isSuccess) {
    content = <KioskStatus pending title="Shift ended" description="Signing you out…" />;
  } else if (!signedIn || redirectTo || !shift.data) {
    content = <KioskStatus pending title="Loading your shift…" />;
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
        onEndShift={handleEndShift}
        ending={endShift.isPending}
        error={endShift.error ? describeRequestError(endShift.error) : null}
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
        error={cashUp.error ? describeRequestError(cashUp.error) : null}
        shiftLabel={`${cashierName} · opened ${formatTime(shift.data.opened_at)}`}
      />
    );
  }

  // Once counted, there's no going back to sell on this shift.
  const canReturnToTill = signedIn && !!shift.data && !shift.data.summary;

  return (
    <PosKioskFrame
      branchName={hydrated ? branchName : null}
      terminalName={hydrated ? terminalName : null}
      actions={
        canReturnToTill ? (
          <KioskHeaderLink href={ROUTES.POS} icon={<ArrowLeft aria-hidden="true" />}>
            Back to till
          </KioskHeaderLink>
        ) : null
      }
    >
      {content}
    </PosKioskFrame>
  );
}
