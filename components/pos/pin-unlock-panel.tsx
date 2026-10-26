"use client";

import { Lock, LockOpen } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { cn, formatCountdown } from "@/lib/utils";

import { PinKeypad } from "./pin-keypad";

export interface PinUnlockPanelProps {
  title: string;
  description?: React.ReactNode;
  pin: string;
  /** How many dots to show: the fixed length, or the most a PIN may have. */
  maxLength: number;
  /** The fewest digits a PIN may have; dots past it read as optional. */
  minLength: number;
  /** True when the business fixes the length, so the last digit sends it (no Unlock button). */
  autoSubmit: boolean;
  checking: boolean;
  /** Why the last PIN was refused, and how many tries are left. */
  error?: string | null;
  /** Seconds until a lockout lifts; 0 when the keypad is open. */
  lockedSeconds: number;
  /** Bumped on every refused PIN, to replay the shake. */
  shakeSignal: number;
  onKey: (key: string) => void;
  onSubmit: () => void;
  /** Below the keypad: "Change shop", "Pair this till". */
  footer?: React.ReactNode;
}

const CLEAR_KEY = "clear";

function isTypingTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/**
 * C1, the till's lock screen: PIN dots, a big keypad and the physical keyboard (digits, Backspace,
 * Escape to clear, Enter to unlock). A refused PIN shakes the dots; too many lock the keypad.
 */
export function PinUnlockPanel({
  title,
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
}: PinUnlockPanelProps) {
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
        // Enter on a focused keypad key presses that key instead.
        if (event.target instanceof HTMLButtonElement) return;
        onSubmit();
      } else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, onKey, onSubmit]);

  return (
    <section
      aria-labelledby="pin-title"
      className="w-full max-w-92 rounded-[1rem] bg-card px-4 py-4.5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:px-6 sm:py-5"
    >
      <div className="flex flex-col items-center gap-1.5 text-center">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-10 items-center justify-center rounded-full [&_svg]:size-5 sm:size-11",
            locked ? "bg-alert-soft text-alert-ink" : "bg-ember-soft text-ember",
          )}
        >
          {locked ? <Lock /> : <LockOpen />}
        </span>
        <h1 id="pin-title" className="font-display text-lg font-semibold tracking-tight sm:text-xl">
          {title}
        </h1>
        {description && <p className="text-xs text-(--lp-muted) sm:text-sm">{description}</p>}
      </div>

      <div
        key={shakeSignal}
        className={cn("mt-3 flex justify-center gap-2.5 sm:mt-3.5 sm:gap-3", shakeSignal > 0 && "animate-shake motion-reduce:animate-none")}
        aria-hidden="true"
      >
        {Array.from({ length: maxLength }, (_, index) => {
          const filled = index < pin.length;
          const optional = index >= minLength;
          return (
            <span
              key={index}
              className={cn(
                "size-3.5 rounded-full transition-[background-color,transform] duration-150 sm:size-4",
                filled ? "scale-110 bg-ember" : optional ? "border-2 border-dashed border-charcoal/20" : "bg-(--lp-surface) ring-2 ring-charcoal/10",
                error && !filled && "ring-alert-ink/40",
              )}
            />
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {pin.length} {pin.length === 1 ? "digit" : "digits"} entered
      </p>

      <div className="mt-2 min-h-7 text-center" aria-live="assertive">
        {locked ? (
          <p className="rounded-xl bg-alert-soft px-3 py-1.5 text-xs font-semibold text-alert-ink">
            Too many wrong PINs. Try again in {formatCountdown(lockedSeconds)}, or ask your manager.
          </p>
        ) : error ? (
          <p className="rounded-xl bg-alert-soft px-3 py-1.5 text-xs font-semibold text-alert-ink">{error}</p>
        ) : checking ? (
          <p className="py-1.5 text-xs font-semibold text-(--lp-muted)">Checking your PIN…</p>
        ) : null}
      </div>

      <PinKeypad
        className="mt-1"
        label="PIN keypad"
        compact
        disabled={disabled}
        leftKey={{ key: CLEAR_KEY, label: "Clear", ariaLabel: "Clear PIN" }}
        onKey={onKey}
      />

      {!autoSubmit && (
        <Button
          variant="accent"
          size="default"
          className="mt-3 w-full h-11 rounded-[1rem] font-semibold text-sm sm:h-12 sm:text-base"
          pending={checking}
          disabled={locked || pin.length < minLength}
          onClick={onSubmit}
        >
          Unlock till
        </Button>
      )}

      {footer && <div className="mt-3 flex flex-col items-center gap-1.5 text-xs sm:text-sm">{footer}</div>}
    </section>
  );
}
