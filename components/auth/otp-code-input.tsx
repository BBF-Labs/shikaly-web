"use client";

import { OTPInput, REGEXP_ONLY_DIGITS, type SlotProps } from "input-otp";

import { cn } from "@/lib/utils";

export interface OtpCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Fired once every box is filled. */
  onComplete?: (value: string) => void;
  length?: number;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  id?: string;
  "aria-label"?: string;
}

function OtpSlot({ char, isActive, hasFakeCaret, invalid }: SlotProps & { invalid?: boolean }) {
  return (
    <div
      className={cn(
        "relative flex aspect-11/12 w-full items-center justify-center rounded-xl font-display text-2xl font-extrabold text-charcoal transition-colors sm:rounded-2xl",
        char ? "border-[1.5px] border-ember bg-sand" : "bg-sand",
        isActive && "border-2 border-charcoal bg-white",
        invalid && "border-[1.5px] border-alert-ink",
      )}
    >
      {char}
      {hasFakeCaret && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="h-6 w-px animate-caret-blink bg-charcoal" />
        </span>
      )}
    </div>
  );
}

/** One box per digit of a one-time code; typing, pasting and autofill all go to one real input. */
export function OtpCodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  invalid,
  disabled,
  autoFocus,
  id,
  className,
  "aria-label": ariaLabel = "One-time code",
}: OtpCodeInputProps & { className?: string }) {
  return (
    <OTPInput
      id={id}
      value={value}
      onChange={onChange}
      onComplete={onComplete}
      maxLength={length}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus={autoFocus}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-invalid={invalid || undefined}
      containerClassName={cn("flex w-full justify-center has-disabled:opacity-60", className)}
      render={({ slots }) => (
        <div
          className="grid w-full gap-2 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
        >
          {slots.map((slot, index) => (
            <OtpSlot key={index} {...slot} invalid={invalid} />
          ))}
        </div>
      )}
    />
  );
}
