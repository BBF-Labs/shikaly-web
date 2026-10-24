"use client";

import { LayoutDashboard, MonitorCheck } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PromptLine, TextLink } from "@/components/auth";
import { Button, ButtonLink } from "@/components/ui/button";
import { KioskHeaderLink, PinUnlockPanel, PosKioskFrame, StaffPicker } from "@/components/pos";
import { useCashierPinLoginMutation, usePinLoginStaffQuery } from "@/hooks/use-auth";
import type { IAuthTokens, IPinLoginStaff } from "@/interface";
import { useCountdown } from "@/hooks/use-countdown";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useAllPairedDevices, usePairedDevice } from "@/hooks/use-paired-device";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { cn } from "@/lib/utils";
import {
  clearSessionQueries,
  describeRequestError,
  ROUTES,
  STORAGE_KEYS,
  useAuthStore,
  useScopeStore,
  appendPinDigit,
  clearPinLockout,
  isCompletePin,
  mapPinLoginFailure,
  maxPinLength,
  normalizePinLength,
  PIN_RULES,
  pinLockoutSecondsLeft,
  recordPinLockout,
  shouldAutoSubmit,
  type TPinLockouts,
  canAccessBackOffice,
  canPairTerminal,
} from "@/lib";

const NO_LOCKOUTS: TPinLockouts = {};

/** Who the keypad unlocks for: the paired till. */
interface IUnlockTarget {
  businessId: string;
  businessName: string;
  branchId: string;
  branchName: string;
  terminalName: string;
  pinLength: number | null;
  deviceId: string;
}

/**
 * C1, the till's lock screen. A paired till lists its branch's staff by name and role; picking one
 * opens the keypad for that person. A good PIN stores the session and scope, then goes to the float
 * screen, which skips on to the till when a shift is already open. An unpaired browser can't sign
 * in by PIN: the server only accepts a registered till.
 */
export default function CashierPinPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const setTokens = useAuthStore((state) => state.setTokens);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const setBranchId = useScopeStore((state) => state.setBranchId);
  const pinLogin = useCashierPinLoginMutation();

  const allDevices = useAllPairedDevices();
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);
  const [showTillPicker, setShowTillPicker] = useState(false);
  const [activeDevice] = usePairedDevice(selectedBusinessId);

  const [selectedStaff, setSelectedStaff] = useState<IPinLoginStaff | null>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shakeSignal, setShakeSignal] = useState(0);
  const [lockouts, setLockouts] = useLocalStorage<TPinLockouts>(STORAGE_KEYS.POS_PIN_LOCKED_UNTIL, NO_LOCKOUTS);
  const lockout = useCountdown();
  const startLockout = lockout.start;
  const selectedUserId = selectedStaff?.user_id ?? null;

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const profile = useProfileQuery(hydrated && isAuthenticated);
  const businesses = useBusinessesQuery(hydrated && isAuthenticated);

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
    };
  }

  const staffQuery = usePinLoginStaffQuery(
    hydrated && target
      ? { business_id: target.businessId, branch_id: target.branchId, device_id: target.deviceId }
      : null,
  );

  const handleManageTill = (event: React.MouseEvent) => {
    event.preventDefault();
    const isAuth = useAuthStore.getState().isAuthenticated;
    if (!isAuth) {
      router.push(`${ROUTES.SIGN_IN}?redirect=${encodeURIComponent(ROUTES.DEVICES)}`);
      return;
    }

    const currentBusinessId = target?.businessId;
    const canManage = canPairTerminal(profile.data?.authorities);

    if (canManage) {
      if (currentBusinessId) {
        setBusinessId(currentBusinessId);
      }
      router.push(ROUTES.DEVICES);
    } else {
      router.push(`${ROUTES.SIGN_IN}?redirect=${encodeURIComponent(ROUTES.DEVICES)}`);
    }
  };

  // A stored lockout (from this visit or before a reload) runs its countdown for the chosen person.
  useEffect(() => {
    startLockout(pinLockoutSecondsLeft(lockouts, selectedUserId, Date.now()));
  }, [lockouts, selectedUserId, startLockout]);

  // When it runs out, forget it.
  useEffect(() => {
    if (selectedUserId && lockouts[selectedUserId] !== undefined && !lockout.isActive) {
      if (pinLockoutSecondsLeft(lockouts, selectedUserId, Date.now()) === 0) {
        setLockouts(clearPinLockout(lockouts, selectedUserId));
      }
    }
  }, [lockouts, selectedUserId, lockout.isActive, setLockouts]);

  const locked = lockout.isActive;
  const pinLength = target?.pinLength ?? null;

  const chooseStaff = (member: IPinLoginStaff | null) => {
    setSelectedStaff(member);
    setPin("");
    setError(null);
  };

  const submit = (value: string) => {
    if (!target || !selectedStaff || pinLogin.isPending || locked) return;
    if (!isCompletePin(value, target.pinLength)) {
      setError(
        target.pinLength
          ? `Your PIN is ${target.pinLength} digits.`
          : `Your PIN is ${PIN_RULES.MIN_LENGTH} to ${PIN_RULES.MAX_LENGTH} digits.`,
      );
      return;
    }
    const unlock = target;
    const userId = selectedStaff.user_id;
    pinLogin.mutate(
      {
        user_id: userId,
        pin: value,
        business_id: unlock.businessId,
        branch_id: unlock.branchId,
        device_id: unlock.deviceId,
      },
      {
        onSuccess: (result: IAuthTokens) => {
          setLockouts(clearPinLockout(lockouts, userId));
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
          const failure = mapPinLoginFailure(requestError);
          if (failure.kind === "locked" && failure.retryAfterSeconds > 0) {
            setError(null);
            setLockouts(recordPinLockout(lockouts, userId, failure.retryAfterSeconds, Date.now()));
            return;
          }
          setError(failure.message);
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

  const canBackOffice = hydrated && isAuthenticated && canAccessBackOffice(profile.data?.authorities);

  const backToOfficeLink = canBackOffice ? (
    <ButtonLink
      href={ROUTES.DASHBOARD}
      variant="link"
      className="h-auto p-0 font-semibold text-stone hover:text-ink text-sm flex items-center justify-center gap-1.5"
    >
      <LayoutDashboard className="size-3.5" aria-hidden="true" />
      Back to office
    </ButtonLink>
  ) : null;

  const headerActions = canBackOffice ? (
    <KioskHeaderLink
      href={ROUTES.DASHBOARD}
      icon={<LayoutDashboard className="size-4" aria-hidden="true" />}
    >
      Back to office
    </KioskHeaderLink>
  ) : undefined;

  const pairLink = (
    <PromptLine className="text-sm">
      Owner or manager?{" "}
      <TextLink href={ROUTES.DEVICES} onClick={handleManageTill}>
        Pair this till
      </TextLink>
    </PromptLine>
  );
  const emailLink = <TextLink href={ROUTES.SIGN_IN}>Sign in with email instead</TextLink>;
  const switchTillLink =
    allDevices.length > 1 ? (
      <Button
        type="button"
        variant="link"
        onClick={() => setShowTillPicker(true)}
        className="h-auto p-0 font-semibold text-ember hover:text-ember/80 text-sm"
      >
        Switch till ({allDevices.length} paired)
      </Button>
    ) : null;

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
                  chooseStaff(null);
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
  } else if (!target) {
    content = (
      <section className="w-full max-w-[25rem] rounded-[1.75rem] border-[1.5px] border-ink bg-white px-5 py-7 shadow-[3px_3px_0_var(--ink)] sm:px-8 sm:py-9">
        <div className="flex flex-col items-center gap-2 text-center">
          <span
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-2xl bg-mint text-mint-ink [&_svg]:size-6"
          >
            <MonitorCheck />
          </span>
          <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight">This till isn&apos;t paired</h1>
          <p className="text-sm text-stone sm:text-base">
            PIN sign-in only works on a paired till. Ask an owner or manager to pair this device.
          </p>
        </div>
        <div className="mt-6 flex flex-col items-center gap-2 text-sm">
          {backToOfficeLink}
          {emailLink}
          {pairLink}
        </div>
      </section>
    );
  } else if (!selectedStaff) {
    content = (
      <StaffPicker
        description={`${target.businessName} · ${target.branchName}`}
        staff={staffQuery.data ?? []}
        loading={staffQuery.isPending}
        error={staffQuery.isError ? describeRequestError(staffQuery.error) : null}
        onRetry={() => void staffQuery.refetch()}
        onSelect={chooseStaff}
        footer={
          <>
            {backToOfficeLink}
            {emailLink}
            {switchTillLink}
            {pairLink}
          </>
        }
      />
    );
  } else {
    content = (
      <PinUnlockPanel
        title="Enter your PIN"
        description={`${selectedStaff.display_name} · ${target.terminalName} at ${target.branchName}`}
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
          <>
            <Button
              type="button"
              variant="link"
              onClick={() => chooseStaff(null)}
              className="h-auto p-0 font-semibold text-ember hover:text-ember/80 text-sm"
            >
              Not {selectedStaff.display_name}? Choose someone else
            </Button>
            {backToOfficeLink}
            {emailLink}
            {switchTillLink}
          </>
        }
      />
    );
  }

  return (
    <PosKioskFrame
      branchName={target?.branchName}
      terminalName={target?.terminalName}
      actions={headerActions}
      className="items-center justify-center px-4 py-2 sm:py-3"
    >
      {content}
    </PosKioskFrame>
  );
}
