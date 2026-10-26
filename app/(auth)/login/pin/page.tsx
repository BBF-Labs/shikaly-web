"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Delete, Lock, MonitorCheck, RefreshCw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  AuthCard,
  AuthChapter,
  AuthHeading,
  NoticeBanner,
  PillButton,
  PromptLine,
  TextLink,
} from "@/components/auth";
import { useCashierPinLoginMutation, usePinLoginStaffQuery } from "@/hooks/use-auth";
import type { IAuthTokens, IPinLoginStaff } from "@/interface";
import { useCountdown } from "@/hooks/use-countdown";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useAllPairedDevices, usePairedDevice } from "@/hooks/use-paired-device";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { cn, formatCountdown, initialsFromName } from "@/lib/utils";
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
  canPairTerminal,
} from "@/lib";

const EASE = [0.23, 1, 0.32, 1] as const;
const CLEAR_KEY = "clear";
const DIGIT_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const KEY_BASE =
  "flex h-14 items-center justify-center rounded-full text-[22px] font-semibold outline-none transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100";
const TEXT_BUTTON =
  "rounded-sm font-semibold text-(--lp-ink) underline decoration-2 underline-offset-4 outline-none hover:text-(--lp-letter-ember) focus-visible:ring-2 focus-visible:ring-(--lp-ink)";

function useClock(): string {
  const [now, setNow] = useState("");
  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

function keepFocus(event: React.MouseEvent) {
  event.preventDefault();
}

function StaffStep({
  description,
  staff,
  loading,
  error,
  onRetry,
  onSelect,
  footer,
}: {
  description: string;
  staff: IPinLoginStaff[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelect: (member: IPinLoginStaff) => void;
  footer: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <>
      <AuthHeading align="center" title="Who's signing in?" />
      <div aria-live="polite" aria-busy={loading}>
        {loading ? (
          <ul className="flex flex-col gap-2" aria-label="Loading staff">
            {[0, 1, 2, 3].map((index) => (
              <li key={index} className="h-20 animate-pulse rounded-[1.25rem] bg-(--lp-surface) motion-reduce:animate-none" />
            ))}
          </ul>
        ) : error ? (
          <AuthCard className="flex flex-col items-center gap-5 text-center">
            <NoticeBanner live className="w-full text-left">
              {error}
            </NoticeBanner>
            <PillButton variant="outline" size="md" className="sm:w-auto" icon={<RefreshCw />} onClick={onRetry}>
              Try again
            </PillButton>
          </AuthCard>
        ) : staff.length === 0 ? (
          <AuthCard className="text-center text-[17px] text-(--lp-muted)">
            No one at this branch has a PIN yet. Ask your manager to set one in Staff.
          </AuthCard>
        ) : (
          <ul className="flex max-h-[22rem] flex-col gap-2 overflow-y-auto">
            {staff.map((member, index) => (
              <motion.li
                key={member.user_id}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: EASE, delay: index * 0.04 }}
              >
                <button
                  type="button"
                  onClick={() => onSelect(member)}
                  className="flex min-h-16 w-full items-center gap-3 rounded-full bg-(--lp-surface) py-2 pr-5 pl-2.5 text-left outline-none transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-(--lp-ink) motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-(--lp-mint) text-[17px] font-semibold text-(--lp-mint-ink)"
                  >
                    {initialsFromName(member.display_name)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[17px] font-semibold tracking-tight text-(--lp-ink)">
                      {member.display_name}
                    </span>
                    <span className="truncate text-[15px] text-(--lp-muted)">{member.role_label}</span>
                  </span>
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex flex-col items-center gap-2 text-[17px]">{footer}</div>
    </>
  );
}

function PinStep({
  description,
  pin,
  maxLength,
  minLength,
  autoSubmit,
  checking,
  error,
  lockedSeconds,
  shakeSignal,
  onKey,
  onSubmit,
  footer,
}: {
  description: string;
  pin: string;
  maxLength: number;
  minLength: number;
  autoSubmit: boolean;
  checking: boolean;
  error: string | null;
  lockedSeconds: number;
  shakeSignal: number;
  onKey: (key: string) => void;
  onSubmit: () => void;
  footer: React.ReactNode;
}) {
  const locked = lockedSeconds > 0;
  const disabled = checking || locked;

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return;
      if (/^\d$/.test(event.key)) onKey(event.key);
      else if (event.key === "Backspace") onKey("backspace");
      else if (event.key === "Escape" || event.key === "Delete") onKey(CLEAR_KEY);
      else if (event.key === "Enter") {
        if (event.target instanceof HTMLButtonElement) return;
        onSubmit();
      } else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, onKey, onSubmit]);

  const keyClass = cn(KEY_BASE, "bg-(--lp-surface) text-(--lp-ink)");
  const utilityClass = cn(KEY_BASE, "bg-(--lp-raise) text-(--lp-muted)");

  return (
    <>
      <AuthHeading align="center" title="Enter your PIN" description={description} descriptionClassName="max-w-md" />
      <section aria-label="PIN entry" className="mx-auto flex w-full max-w-[20rem] flex-col gap-3">
        <div
          key={shakeSignal}
          aria-hidden="true"
          className={cn("flex justify-center gap-3.5", shakeSignal > 0 && "animate-shake motion-reduce:animate-none")}
        >
          {Array.from({ length: maxLength }, (_, index) => {
            const filled = index < pin.length;
            const optional = index >= minLength;
            return (
              <span
                key={index}
                className={cn(
                  "size-4 rounded-full transition-[background-color,transform] duration-[120ms] ease-out motion-reduce:transition-none",
                  filled
                    ? "scale-110 bg-(--lp-ink)"
                    : optional
                      ? "bg-(--lp-surface) opacity-60"
                      : "bg-(--lp-raise)",
                  error && !filled && "bg-(--lp-danger)/30",
                )}
              />
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {pin.length} {pin.length === 1 ? "digit" : "digits"} entered
        </p>

        <div className="min-h-7 text-center" aria-live="assertive">
          {locked ? (
            <NoticeBanner>
              Too many wrong PINs. Try again in {formatCountdown(lockedSeconds)}, or ask your manager.
            </NoticeBanner>
          ) : error ? (
            <NoticeBanner>{error}</NoticeBanner>
          ) : checking ? (
            <p className="text-[17px] text-(--lp-muted)">Checking your PIN…</p>
          ) : null}
        </div>

        <div role="group" aria-label="PIN keypad" className="grid grid-cols-3 gap-2.5">
          {DIGIT_KEYS.map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={disabled}
              onMouseDown={keepFocus}
              onClick={() => onKey(digit)}
              className={keyClass}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            disabled={disabled}
            aria-label="Clear PIN"
            onMouseDown={keepFocus}
            onClick={() => onKey(CLEAR_KEY)}
            className={cn(utilityClass, "text-[17px]")}
          >
            Clear
          </button>
          <button type="button" disabled={disabled} onMouseDown={keepFocus} onClick={() => onKey("0")} className={keyClass}>
            0
          </button>
          <button
            type="button"
            disabled={disabled}
            aria-label="Delete last digit"
            onMouseDown={keepFocus}
            onClick={() => onKey("backspace")}
            className={utilityClass}
          >
            <Delete className="size-6" aria-hidden="true" />
          </button>
        </div>

        {!autoSubmit && (
          <PillButton pending={checking} disabled={locked || pin.length < minLength} onClick={onSubmit} icon={locked ? <Lock /> : undefined}>
            Unlock till
          </PillButton>
        )}
      </section>
      <div className="flex flex-col items-center gap-2 text-[17px]">{footer}</div>
    </>
  );
}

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

  const pairLink = (
    <PromptLine>
      Owner or manager?{" "}
      <TextLink href={ROUTES.DEVICES} onClick={handleManageTill}>
        Pair this till
      </TextLink>
    </PromptLine>
  );
  const emailLink = <TextLink href={ROUTES.SIGN_IN}>Sign in with email instead</TextLink>;
  const switchTillLink =
    allDevices.length > 1 ? (
      <button type="button" onClick={() => setShowTillPicker(true)} className={TEXT_BUTTON}>
        Switch till ({allDevices.length} paired)
      </button>
    ) : null;

  let content: React.ReactNode;
  if (!hydrated) {
    content = <div className="h-136 w-full rounded-[1.25rem] bg-(--lp-surface)" aria-hidden="true" />;
  } else if (showTillPicker && allDevices.length > 1) {
    content = (
      <>
        <AuthHeading align="center" title="Select paired till" description="Choose which business till you want to unlock." descriptionClassName="max-w-md" />
        <ul className="flex flex-col gap-3">
          {allDevices.map((d) => (
            <li key={d.device_id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedBusinessId(d.business_id);
                  setShowTillPicker(false);
                  chooseStaff(null);
                }}
                className={cn(
                  "flex min-h-20 w-full items-center gap-3 rounded-[1.25rem] p-4 text-left outline-none transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-(--lp-ink) motion-reduce:transition-none motion-reduce:active:scale-100",
                  d.business_id === activeDevice?.business_id ? "bg-(--lp-mint) text-(--lp-mint-ink)" : "bg-(--lp-surface) text-(--lp-ink)",
                )}
              >
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--lp-raise) text-(--lp-ink)">
                  <MonitorCheck className="size-6" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[18px] font-semibold tracking-tight">{d.business_name}</span>
                  <span className="truncate text-[16px] opacity-70">
                    {d.branch_name} · {d.name}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="flex justify-center text-[17px]">
          <button type="button" onClick={() => setShowTillPicker(false)} className={TEXT_BUTTON}>
            Cancel
          </button>
        </div>
      </>
    );
  } else if (!target) {
    content = (
      <AuthCard className="flex flex-col items-center gap-4 text-center">
        <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
          <MonitorCheck className="size-6" />
        </span>
        <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-semibold tracking-[-0.03em] text-(--lp-ink)">
          This till isn&apos;t paired
        </h1>
        <p className="max-w-sm text-[18px] text-(--lp-muted)">
          PIN sign-in only works on a paired till. Ask an owner or manager to pair this device.
        </p>
        <div className="mt-2 flex flex-col items-center gap-2 text-[17px]">
          {emailLink}
          {pairLink}
        </div>
      </AuthCard>
    );
  } else if (!selectedStaff) {
    content = (
      <StaffStep
        description={`${target.businessName} · ${target.branchName}`}
        staff={staffQuery.data ?? []}
        loading={staffQuery.isPending}
        error={staffQuery.isError ? describeRequestError(staffQuery.error) : null}
        onRetry={() => void staffQuery.refetch()}
        onSelect={chooseStaff}
        footer={
          <>
            {emailLink}
            {switchTillLink}
          </>
        }
      />
    );
  } else {
    content = (
      <PinStep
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
            <button type="button" onClick={() => chooseStaff(null)} className={TEXT_BUTTON}>
              Not {selectedStaff.display_name}? Choose someone else
            </button>
            {emailLink}
            {switchTillLink}
          </>
        }
      />
    );
  }

  const clock = useClock();
  const title = !target ? "This till isn't paired." : selectedStaff ? `Hi, ${selectedStaff.display_name.split(" ")[0]}.` : clock;
  const intro = target
    ? `${target.terminalName} is locked · ${target.branchName}, ${target.businessName}`
    : "PIN sign-in only works on a paired till.";

  return (
    <AuthChapter tone="green" title={title} intro={intro}>
      {content}
    </AuthChapter>
  );
}
