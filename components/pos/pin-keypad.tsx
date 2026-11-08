"use client";

import { Delete } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSound } from "@/hooks/use-sound";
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
  /** Reduce key heights and gaps to fit compact modal/page viewports. */
  compact?: boolean;
}

const DEFAULT_KEY_CLASS =
  "h-16 rounded-full text-[1.75rem] font-semibold sm:h-[4.5rem]";

const COMPACT_KEY_CLASS =
  "h-13 sm:h-14 rounded-full text-xl sm:text-2xl font-semibold";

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
export function PinKeypad({ onKey, leftKey, disabled, label, className, compact }: PinKeypadProps) {
  const { play } = useSound();
  const press = (key: string) => {
    play("keypad");
    onKey(key);
  };
  const keyClass = compact ? COMPACT_KEY_CLASS : DEFAULT_KEY_CLASS;

  return (
    <div role="group" aria-label={label} className={cn("grid grid-cols-3", compact ? "gap-2 sm:gap-2.5" : "gap-2.5 sm:gap-3", className)}>
      {DIGIT_ROWS.flat().map((digit) => (
        <Button
          key={digit}
          type="button"
          variant="outline"
          disabled={disabled}
          onMouseDown={keepFocus}
          onClick={() => press(digit)}
          className={cn(keyClass, "border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) text-(--lp-ink) hover:bg-(--lp-raise)")}
        >
          {digit}
        </Button>
      ))}
      <Button
        type="button"
        variant="secondary"
        disabled={disabled}
        aria-label={leftKey.ariaLabel}
        onMouseDown={keepFocus}
        onClick={() => press(leftKey.key)}
        className={cn(
          keyClass,
          "border-[1.5px] border-(--lp-ink)/20 bg-(--lp-surface) text-(--lp-muted) hover:text-(--lp-ink)",
          compact ? "text-sm font-semibold" : "text-base font-semibold",
        )}
      >
        {leftKey.label}
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onMouseDown={keepFocus}
        onClick={() => press("0")}
        className={cn(keyClass, "border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) text-(--lp-ink) hover:bg-(--lp-raise)")}
      >
        0
      </Button>
      <Button
        type="button"
        variant="secondary"
        disabled={disabled}
        aria-label="Delete last digit"
        onMouseDown={keepFocus}
        onClick={() => press("backspace")}
        className={cn(keyClass, "border-[1.5px] border-(--lp-ink)/20 bg-(--lp-surface) text-(--lp-ink) hover:text-(--lp-ink)")}
      >
        <Delete className={compact ? "size-6" : "size-7"} aria-hidden="true" />
      </Button>
    </div>
  );
}
