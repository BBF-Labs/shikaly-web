import { Delete } from "lucide-react";

import { cn } from "@/lib/utils";

const DIGIT_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
] as const;

export interface PinKeypadProps {
  /** A digit, `"backspace"`, or the bottom-left key's `key`. */
  onKey: (key: string) => void;
  /** The bottom-left key: "Clear" on the PIN pad, the decimal point on an amount pad. */
  leftKey: { key: string; label: React.ReactNode; ariaLabel: string };
  disabled?: boolean;
  /** Names the group for screen readers, e.g. "PIN keypad". */
  label: string;
  className?: string;
}

const KEY_CLASS =
  "pressable flex h-16 items-center justify-center rounded-2xl font-display text-[1.75rem] font-extrabold text-charcoal outline-none select-none focus-visible:ring-4 focus-visible:ring-ember/40 disabled:cursor-not-allowed disabled:opacity-50 sm:h-[4.5rem]";

/**
 * A pointer press doesn't move focus onto the key, so a physical Enter afterwards still means
 * "submit" rather than pressing the last-tapped digit again. Tab focus is unaffected.
 */
function keepFocus(event: React.MouseEvent) {
  event.preventDefault();
}

/**
 * A 3×4 till keypad with 64px+ keys: digits, backspace and one configurable key. Touch-first, but
 * every key is a real button, so it also works with Tab and Enter; the screen using it listens for
 * the physical keyboard's digits itself.
 */
export function PinKeypad({ onKey, leftKey, disabled, label, className }: PinKeypadProps) {
  return (
    <div role="group" aria-label={label} className={cn("grid grid-cols-3 gap-2.5 sm:gap-3", className)}>
      {DIGIT_ROWS.flat().map((digit) => (
        <button
          key={digit}
          type="button"
          disabled={disabled}
          onMouseDown={keepFocus}
          onClick={() => onKey(digit)}
          className={cn(KEY_CLASS, "bg-white shadow-[0_1px_2px_rgb(29_30_27/0.06)] ring-1 ring-charcoal/5 hover:bg-sand")}
        >
          {digit}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        aria-label={leftKey.ariaLabel}
        onMouseDown={keepFocus}
        onClick={() => onKey(leftKey.key)}
        className={cn(KEY_CLASS, "bg-transparent text-base font-bold text-stone hover:bg-sand")}
      >
        {leftKey.label}
      </button>
      <button
        type="button"
        disabled={disabled}
        onMouseDown={keepFocus}
        onClick={() => onKey("0")}
        className={cn(KEY_CLASS, "bg-white shadow-[0_1px_2px_rgb(29_30_27/0.06)] ring-1 ring-charcoal/5 hover:bg-sand")}
      >
        0
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-label="Delete last digit"
        onMouseDown={keepFocus}
        onClick={() => onKey("backspace")}
        className={cn(KEY_CLASS, "bg-transparent text-ember hover:bg-sand")}
      >
        <Delete className="size-7" aria-hidden="true" />
      </button>
    </div>
  );
}
