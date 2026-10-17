"use client";

import { MonitorCheck } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PromptLine, TextLink } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { KioskBranchPicker, KioskBusinessCodeForm, PinUnlockPanel, PosKioskFrame } from "@/components/pos";
import { useCashierPinLoginMutation } from "@/hooks/use-auth";
import type { IAuthTokens } from "@/interface";
import { useCountdown } from "@/hooks/use-countdown";
import { useBusinessLookupQuery } from "@/hooks/use-devices";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useAllPairedDevices, usePairedDevice } from "@/hooks/use-paired-device";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { cn } from "@/lib/utils";
import {
  clearSessionQueries,
  describeRequestError,
  getErrorStatus,
  ROUTES,
  STORAGE_KEYS,
  useAuthStore,
  useScopeStore,
  appendPinDigit,
  attemptsLeft,
  isCompletePin,
  lockoutSecondsLeft,
  lockoutUntil,
  maxPinLength,
  normalizeBusinessCode,
  normalizePinLength,
  PIN_RULES,
  shouldAutoSubmit,
} from "@/lib";

/** Statuses the backend uses for "too many attempts" rather than "wrong PIN". */
const LOCKED_STATUSES = [423, 429];
/** Statuses that mean the PIN itself was refused. */
const REFUSED_STATUSES = [401, 403, 422];

/** Who the keypad unlocks for: the paired till, or the shop and branch typed in on an unpaired one. */
interface IUnlockTarget {
  businessId: string;
  businessName: string;
  branchId: string;
  branchName: string;
  terminalName: string | null;
  pinLength: number | null;
  deviceId: string | null;
  deviceToken: string | null;
}

function refusedMessage(failures: number): string {
  const left = attemptsLeft(failures);
  return `Wrong PIN. ${left} ${left === 1 ? "try" : "tries"} left before this till locks.`;
}

/**
 * C1, the till's lock screen. A paired till goes straight to the keypad for its branch; an unpaired
 * one asks for the business code (and the branch, for a shop with several) first. A good PIN stores
 * the session and scope, then goes to the float screen, which skips on to the till when a shift is
 * already open.
 */
export default function CashierPinPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const setTokens = useAuthStore((state) => state.setTokens);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const setBranchId = useScopeStore((state) => state.setBranchId);
  const pinLogin = useCashierPinLoginMutation();

  const [submittedCode, setSubmittedCode] = useState("");
  const [chosenBranchId, setChosenBranchId] = useState<string | null>(null);
  const allDevices = useAllPairedDevices();
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [useShopCode, setUseShopCode] = useState(false);
  const [showTillPicker, setShowTillPicker] = useState(false);
  const [device] = usePairedDevice(selectedBusinessId);
  const activeDevice = useShopCode ? null : device;

  const lookup = useBusinessLookupQuery(activeDevice ? "" : submittedCode);

  const [pin, setPin] = useState("");
  const [failures, setFailures] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [shakeSignal, setShakeSignal] = useState(0);
  const [lockedUntil, setLockedUntil] = useLocalStorage<number | null>(STORAGE_KEYS.POS_PIN_LOCKED_UNTIL, null);
  const lockout = useCountdown();
  const startLockout = lockout.start;

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const profile = useProfileQuery(hydrated && isAuthenticated);
  const businesses = useBusinessesQuery(hydrated && isAuthenticated);

  const handleManageTill = (event: React.MouseEvent) => {
    event.preventDefault();
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) {
      router.push(`${ROUTES.SIGN_IN}?redirect=${encodeURIComponent(ROUTES.DEVICES)}`);
      return;
    }

    const currentBusinessId = target?.businessId || activeDevice?.business_id;
    const currentBusiness = businesses.data?.find((b) => b.id === currentBusinessId);
    const role = currentBusiness?.role ?? (profile.data as { role?: string } | null | undefined)?.role ?? null;
    const canManage = role && ["owner", "business_administrator", "manager"].includes(role);

    if (canManage) {
      if (currentBusinessId) {
        setBusinessId(currentBusinessId);
      }
      router.push(ROUTES.DEVICES);
    } else {
      router.push(`${ROUTES.SIGN_IN}?redirect=${encodeURIComponent(ROUTES.DEVICES)}`);
    }
  };

  // A stored lockout (from this visit or before a reload) runs its countdown.
  useEffect(() => {
    if (lockedUntil) startLockout(lockoutSecondsLeft(lockedUntil, Date.now()));
  }, [lockedUntil, startLockout]);

  // When it runs out, forget it (the tries were reset when it started).
  useEffect(() => {
    if (lockedUntil && !lockout.isActive && lockoutSecondsLeft(lockedUntil, Date.now()) === 0) {
      setLockedUntil(null);
    }
  }, [lockedUntil, lockout.isActive, setLockedUntil]);

  const lookupBranches = lookup.data?.branches ?? [];
  const lookupBranch =
    lookupBranches.length === 1 ? lookupBranches[0] : lookupBranches.find((branch) => branch.id === chosenBranchId);

  let target: IUnlockTarget | null = null;
  if (activeDevice) {
    target = {
      businessId: activeDevice.business_id,
      businessName: activeDevice.business_name,
      branchId: activeDevice.branch_id,
      branchName: activeDevice.branch_name,
      terminalName: activeDevice.name,
      pinLength: normalizePinLength(activeDevice.pin_length),
      deviceId: activeDevice.device_id,
      deviceToken: activeDevice.device_token,
    };
  } else if (lookup.data && lookupBranch) {
    target = {
      businessId: lookup.data.id,
      businessName: lookup.data.name,
      branchId: lookupBranch.id,
      branchName: lookupBranch.name,
      terminalName: null,
      pinLength: normalizePinLength(lookup.data.pin_length),
      deviceId: null,
      deviceToken: null,
    };
  }

  const locked = lockout.isActive;
  const pinLength = target?.pinLength ?? null;

  const submit = (value: string) => {
    if (!target || pinLogin.isPending || locked) return;
    if (!isCompletePin(value, target.pinLength)) {
      setError(
        target.pinLength
          ? `Your PIN is ${target.pinLength} digits.`
          : `Your PIN is ${PIN_RULES.MIN_LENGTH} to ${PIN_RULES.MAX_LENGTH} digits.`,
      );
      return;
    }
    const unlock = target;
    pinLogin.mutate(
      {
        pin: value,
        business_id: unlock.businessId,
        branch_id: unlock.branchId,
        device_id: unlock.deviceId,
        device_token: unlock.deviceToken,
      },
      {
        onSuccess: (result: IAuthTokens) => {
          setLockedUntil(null);
          // Nothing cached for the last cashier may leak into this one's till.
          clearSessionQueries(queryClient);
          setTokens(result);
          setBusinessId(unlock.businessId);
          setBranchId(unlock.branchId);
          router.replace(ROUTES.POS);
        },
        onError: (requestError: unknown) => {
          setPin("");
          setShakeSignal((signal) => signal + 1);
          const status = getErrorStatus(requestError);
          if (status !== undefined && LOCKED_STATUSES.includes(status)) {
            setFailures(0);
            setError(null);
            setLockedUntil(Date.now() + PIN_RULES.LOCKOUT_SECONDS * 1000);
            return;
          }
          if (status !== undefined && REFUSED_STATUSES.includes(status)) {
            const next = failures + 1;
            const until = lockoutUntil(next, Date.now());
            if (until) {
              setFailures(0);
              setError(null);
              setLockedUntil(until);
            } else {
              setFailures(next);
              setError(refusedMessage(next));
            }
            return;
          }
          setError(describeRequestError(requestError));
        },
      },
    );
  };

  const handleKey = (key: string) => {
    if (key === "clear") {
      setPin("");
      setError(null);
      return;
    }
    if (key === "backspace") {
      setPin((current) => current.slice(0, -1));
      return;
    }
    const next = appendPinDigit(pin, key, pinLength);
    if (next === pin) return;
    setPin(next);
    setError(null);
    if (shouldAutoSubmit(next, pinLength)) submit(next);
  };

  const handleChangeShop = () => {
    setSubmittedCode("");
    setChosenBranchId(null);
    setPin("");
    setError(null);
  };

  const pairLink = (
    <PromptLine className="text-sm">
      Owner or manager?{" "}
      <TextLink href={ROUTES.DEVICES} onClick={handleManageTill}>
        Pair this till
      </TextLink>
    </PromptLine>
  );
  const emailLink = <TextLink href={ROUTES.SIGN_IN}>Sign in with email instead</TextLink>;

  let content: React.ReactNode;
  if (!hydrated) {
    content = <div className="h-136 w-full max-w-100 rounded-[1.75rem] bg-white/60" aria-hidden="true" />;
  } else if (showTillPicker && allDevices.length > 1) {
    content = (
      <section className="w-full max-w-[25rem] rounded-[1.75rem] bg-white px-5 py-7 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:px-8 sm:py-9">
        <div className="flex flex-col items-center gap-2 text-center">
          <span
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-2xl bg-mint text-mint-ink [&_svg]:size-6"
          >
            <MonitorCheck />
          </span>
          <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight">Select paired till</h1>
          <p className="text-sm text-stone sm:text-base">Choose which business till you want to unlock.</p>
        </div>
        <ul className="mt-7 flex flex-col gap-2.5">
          {allDevices.map((d) => (
            <li key={d.device_id}>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  setSelectedBusinessId(d.business_id);
                  setShowTillPicker(false);
                  setPin("");
                  setError(null);
                }}
                className={cn(
                  "flex min-h-16 w-full items-center justify-start gap-3 rounded-2xl px-4 text-left border-transparent hover:border-ink hover:bg-ember-soft/60",
                  d.business_id === activeDevice?.business_id ? "bg-ember-soft/70 border-ink" : "bg-sand",
                )}
              >
                <MonitorCheck className="size-5 shrink-0 text-ember" aria-hidden="true" />
                <div className="flex flex-1 flex-col truncate">
                  <span className="font-display text-base font-extrabold tracking-tight truncate">{d.business_name}</span>
                  <span className="text-xs text-stone truncate">{d.branch_name} · {d.name}</span>
                </div>
              </Button>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col items-center gap-2 text-sm">
          <Button
            type="button"
            variant="link"
            onClick={() => setShowTillPicker(false)}
            className="h-auto p-0 font-semibold text-stone hover:text-ink"
          >
            Cancel
          </Button>
        </div>
      </section>
    );
  } else if (target) {
    content = (
      <PinUnlockPanel
        title="Enter your PIN"
        description={
          target.terminalName
            ? `Unlock ${target.terminalName} at ${target.branchName}.`
            : `${target.businessName} · ${target.branchName}`
        }
        pin={pin}
        maxLength={maxPinLength(pinLength)}
        minLength={pinLength ?? PIN_RULES.MIN_LENGTH}
        autoSubmit={pinLength !== null}
        checking={pinLogin.isPending}
        error={error}
        lockedSeconds={lockout.secondsLeft}
        shakeSignal={shakeSignal}
        onKey={handleKey}
        onSubmit={() => submit(pin)}
        footer={
          activeDevice ? (
            <>
              {emailLink}
              {allDevices.length > 1 && (
                <Button
                  type="button"
                  variant="link"
                  onClick={() => setShowTillPicker(true)}
                  className="h-auto p-0 font-semibold text-ember hover:text-ember/80 text-sm"
                >
                  Switch till ({allDevices.length} paired)
                </Button>
              )}
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  setUseShopCode(true);
                  setPin("");
                  setError(null);
                }}
                className="h-auto p-0 text-xs text-stone hover:text-ink"
              >
                Use another shop code
              </Button>
              <PromptLine className="text-sm">
                Owner or manager?{" "}
                <TextLink href={ROUTES.DEVICES} onClick={handleManageTill}>
                  Manage this till
                </TextLink>
              </PromptLine>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="link"
                onClick={handleChangeShop}
                className="h-auto p-0 font-semibold text-ember hover:text-ember/80"
              >
                Change shop
              </Button>
              {allDevices.length > 0 && (
                <Button
                  type="button"
                  variant="link"
                  onClick={() => {
                    setUseShopCode(false);
                    setPin("");
                    setError(null);
                  }}
                  className="h-auto p-0 text-xs text-stone hover:text-ink"
                >
                  Back to paired till
                </Button>
              )}
              {pairLink}
            </>
          )
        }
      />
    );
  } else if (lookup.data && lookupBranches.length > 1) {
    content = (
      <KioskBranchPicker
        businessName={lookup.data.name}
        branches={lookupBranches}
        onSelect={setChosenBranchId}
        footer={
          <Button
            type="button"
            variant="link"
            onClick={handleChangeShop}
            className="h-auto p-0 font-semibold text-ember hover:text-ember/80"
          >
            Change shop
          </Button>
        }
      />
    );
  } else {
    const lookupError = lookup.isError
      ? getErrorStatus(lookup.error) === 404
        ? `We couldn't find a shop with the code ${submittedCode}. Check it with your manager.`
        : describeRequestError(lookup.error)
      : lookup.data && lookupBranches.length === 0
        ? "This shop has no branches yet. Ask the owner to add one."
        : null;
    content = (
      <KioskBusinessCodeForm
        defaultCode={submittedCode}
        pending={lookup.isFetching}
        error={lookupError}
        onSubmit={(code) => {
          setChosenBranchId(null);
          setSubmittedCode(normalizeBusinessCode(code));
          if (normalizeBusinessCode(code) === submittedCode) void lookup.refetch();
        }}
        footer={
          <>
            {allDevices.length > 0 && (
              <Button
                type="button"
                variant="link"
                onClick={() => {
                  setUseShopCode(false);
                  setPin("");
                  setError(null);
                }}
                className="h-auto p-0 font-semibold text-ember hover:text-ember/80 text-sm"
              >
                Back to paired till
              </Button>
            )}
            {emailLink}
            {pairLink}
          </>
        }
      />
    );
  }

  return (
    <PosKioskFrame
      branchName={target?.branchName}
      terminalName={target?.terminalName}
      className="items-center justify-center px-4 py-2 sm:py-3"
    >
      {content}
    </PosKioskFrame>
  );
}
