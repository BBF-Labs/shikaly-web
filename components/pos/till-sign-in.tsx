"use client";

import { Delete, Lock } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { AuthCard, AuthHeading, FormField, NoticeBanner, PillButton } from "@/components/auth";
import { UserAvatar } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { OptionCard } from "@/components/ui/option-card";
import { PhoneInput } from "@/components/ui/phone-input";
import { useSound } from "@/hooks/use-sound";
import { isValidPhone, OFFLINE_SIGN_IN_COPY, PIN_RULES, type IStaffProfile } from "@/lib";
import { cn, formatCountdown } from "@/lib/utils";

export interface TillSignInProps {
  tillName: string;
  branchName: string;
  businessName: string;
  phoneRegion: string;
  phone: string;
  onPhoneChange: (phone: string) => void;
  phoneError: string | null;
  pin: string;
  onKey: (key: string) => void;
  onSubmit: () => void;
  checking: boolean;
  error: string | null;
  lockedSeconds: number;
  shakeSignal: number;
  offline: boolean;
  profiles: IStaffProfile[];
  selectedPhone: string | null;
  onSelectProfile: (profile: IStaffProfile | null) => void;
}

const DIGIT_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const KEY_BASE =
  "flex h-16 items-center justify-center rounded-full text-2xl font-semibold outline-none transition-[transform,background-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_5px_14px_rgb(20_21_20/0.1)] active:translate-y-0 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-(--lp-ink) disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

function keepFocus(event: React.MouseEvent) {
  event.preventDefault();
}

/** The paired till's lock screen: the cashier's phone number, then their PIN on the keypad. */
export function TillSignIn({
  tillName,
  branchName,
  businessName,
  phoneRegion,
  phone,
  onPhoneChange,
  phoneError,
  pin,
  onKey,
  onSubmit,
  checking,
  error,
  lockedSeconds,
  shakeSignal,
  offline,
  profiles,
  selectedPhone,
  onSelectProfile,
}: TillSignInProps) {
  const phoneId = useId();
  const { play } = useSound();
  const locked = lockedSeconds > 0;
  const disabled = checking || locked;
  const phoneReady = isValidPhone(phone, phoneRegion);
  const [typingPhone, setTypingPhone] = useState(false);
  const selected = profiles.find((profile) => profile.phone === selectedPhone) ?? null;
  const picking = profiles.length > 0 && !selected && !typingPhone;

  // Once the number is complete, typing moves on to the PIN without a click.
  useEffect(() => {
    if (phoneReady && document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
  }, [phoneReady]);

  useEffect(() => {
    if (disabled || picking) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || isTypingTarget(event.target)) return;
      if (/^\d$/.test(event.key)) onKey(event.key);
      else if (event.key === "Backspace") onKey("backspace");
      else if (event.key === "Escape" || event.key === "Delete") onKey("clear");
      else if (event.key === "Enter") {
        if (event.target instanceof HTMLButtonElement) return;
        onSubmit();
      } else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, picking, onKey, onSubmit]);

  const keyClass = cn(KEY_BASE, "border-[1.5px] border-(--lp-ink)/45 bg-(--lp-surface) text-(--lp-ink)");
  const utilityClass = cn(KEY_BASE, "border-[1.5px] border-(--lp-ink)/35 bg-(--lp-raise) text-(--lp-muted)");

  return (
    <AuthCard className="mx-auto flex w-full max-w-full flex-col gap-4 py-4 sm:px-6 sm:py-5">
      <AuthHeading
        title={picking ? "Who's selling?" : "Sign in to sell"}
        description={`${tillName} · ${branchName}, ${businessName}`}
        descriptionClassName="max-w-md"
      />
      {picking ? (
        <>
          <div role="radiogroup" aria-label="Staff on this till" className="grid max-h-[26rem] grid-cols-1 gap-2 overflow-y-auto p-1 sm:grid-cols-2">
            {profiles.map((profile) => (
              <OptionCard
                key={profile.phone}
                icon={<UserAvatar name={profile.name} size={40} />}
                title={profile.name}
                description={profile.hasPin ? profile.role : `${profile.role} · PIN not set, ask a manager`}
                disabled={!profile.hasPin}
                className="[&>div:first-child]:bg-transparent disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                onClick={() => onSelectProfile(profile)}
              />
            ))}
          </div>
          <Button type="button" variant="outline" onClick={() => setTypingPhone(true)}>
            Use phone number instead
          </Button>
        </>
      ) : selected ? (
        <div className="flex items-center gap-3 rounded-[1.25rem] bg-(--lp-surface) p-3">
          <UserAvatar name={selected.name} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-(--lp-ink)">{selected.name}</p>
            <p className="truncate text-sm text-(--lp-muted)">{selected.role}</p>
          </div>
          <Button type="button" variant="outline" size="sm" disabled={checking} onClick={() => onSelectProfile(null)}>
            Switch
          </Button>
        </div>
      ) : (
        <>
          <FormField label="Your phone number" htmlFor={phoneId} error={phoneError ?? undefined}>
            <PhoneInput
              id={phoneId}
              value={phone}
              onChange={onPhoneChange}
              region={phoneRegion}
              invalid={!!phoneError}
              className="h-14 rounded-full bg-(--lp-bg) px-4 text-lg"
              placeholder="024 412 3456"
              disabled={checking}
            />
          </FormField>
          {profiles.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="self-start"
              disabled={checking}
              onClick={() => {
                setTypingPhone(false);
                onSelectProfile(null);
              }}
            >
              Choose from the staff list
            </Button>
          ) : null}
        </>
      )}

      <section aria-label="PIN entry" className={cn("w-full flex-col gap-3", picking ? "hidden" : "flex")}>
        <div
          key={shakeSignal}
          aria-hidden="true"
          className={cn("flex justify-start gap-3.5", shakeSignal > 0 && "animate-shake motion-reduce:animate-none")}
        >
          {Array.from({ length: PIN_RULES.MAX_LENGTH }, (_, index) => {
            const filled = index < pin.length;
            const optional = index >= PIN_RULES.MIN_LENGTH;
            return (
              <span
                key={index}
                className={cn(
                  "size-5 rounded-full transition-[background-color,transform] duration-[120ms] ease-out motion-reduce:transition-none",
                  filled ? "scale-110 bg-(--lp-ink)" : optional ? "bg-(--lp-surface) opacity-60" : "bg-(--lp-raise)",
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
            <NoticeBanner>Too many wrong PINs. Try again in {formatCountdown(lockedSeconds)}, or ask your manager.</NoticeBanner>
          ) : error ? (
            <NoticeBanner>{error}</NoticeBanner>
          ) : selected && phoneError ? (
            <NoticeBanner>{phoneError}</NoticeBanner>
          ) : checking ? (
            <p className="text-[17px] text-(--lp-muted)">Checking your PIN…</p>
          ) : offline ? (
            <NoticeBanner>{OFFLINE_SIGN_IN_COPY.notice}</NoticeBanner>
          ) : null}
        </div>

        <div role="group" aria-label="PIN keypad" className="grid w-full grid-cols-3 gap-2.5">
          {DIGIT_KEYS.map((digit) => (
            <button key={digit} type="button" disabled={disabled} onMouseDown={keepFocus} onClick={() => { play("keypad"); onKey(digit); }} className={keyClass}>
              {digit}
            </button>
          ))}
          <button
            type="button"
            disabled={disabled}
            aria-label="Clear PIN"
            onMouseDown={keepFocus}
            onClick={() => { play("keypad"); onKey("clear"); }}
            className={cn(utilityClass, "text-[17px]")}
          >
            Clear
          </button>
          <button type="button" disabled={disabled} onMouseDown={keepFocus} onClick={() => { play("keypad"); onKey("0"); }} className={keyClass}>
            0
          </button>
          <button
            type="button"
            disabled={disabled}
            aria-label="Delete last digit"
            onMouseDown={keepFocus}
            onClick={() => { play("keypad"); onKey("backspace"); }}
            className={utilityClass}
          >
            <Delete className="size-6" aria-hidden="true" />
          </button>
        </div>

        <PillButton className="w-full" pending={checking} disabled={disabled || pin.length < PIN_RULES.MIN_LENGTH} onClick={onSubmit} icon={locked ? <Lock /> : undefined}>
          Unlock till
        </PillButton>
      </section>
    </AuthCard>
  );
}
