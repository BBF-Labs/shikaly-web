"use client";

import { cn } from "@/lib/utils";

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Switch({ checked, onCheckedChange, label, disabled, id, className }: SwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full outline-none transition-colors duration-200 focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-(--lp-green)" : "bg-(--lp-raise)",
        className,
      )}
    >
      <span
        className={cn(
          "pointer-events-none absolute top-1 left-1 size-5 rounded-full bg-(--lp-bg) transition-transform duration-200",
          checked ? "translate-x-5" : "translate-x-0",
        )}
      />
    </button>
  );
}
