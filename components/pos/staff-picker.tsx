"use client";

import { RefreshCw, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { IPinLoginStaff } from "@/interface";
import { cn, initialsFromName } from "@/lib/utils";

export interface StaffPickerProps {
  title?: string;
  description: React.ReactNode;
  staff: IPinLoginStaff[];
  loading: boolean;
  error?: string | null;
  onRetry: () => void;
  onSelect: (member: IPinLoginStaff) => void;
  /** Below the list: "Sign in with email instead", "Pair this till". */
  footer?: React.ReactNode;
}

const SKELETON_ROWS = 3;

/** The till's first step: who is signing in? Names, roles and initials only; the id stays in memory. */
export function StaffPicker({
  title = "Who's signing in?",
  description,
  staff,
  loading,
  error,
  onRetry,
  onSelect,
  footer,
}: StaffPickerProps) {
  return (
    <section
      aria-labelledby="staff-picker-title"
      className="w-full max-w-[25rem] rounded-[1.25rem] border border-border bg-card px-5 py-7  sm:px-8 sm:py-9"
    >
      <div className="flex flex-col items-center gap-2 text-center">
        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-[1rem] bg-mint text-mint-ink [&_svg]:size-6"
        >
          <Users />
        </span>
        <h1 id="staff-picker-title" className="font-display text-[1.75rem] leading-tight font-semibold tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-(--lp-muted) sm:text-base">{description}</p>
      </div>

      <div className="mt-7" aria-live="polite" aria-busy={loading}>
        {loading ? (
          <ul className="flex flex-col gap-2.5" aria-label="Loading staff">
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <li key={index} className="h-16 animate-pulse rounded-[1rem] bg-(--lp-surface) motion-reduce:animate-none" />
            ))}
          </ul>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-[1rem] bg-alert-soft px-4 py-5 text-center">
            <p className="text-sm font-semibold text-alert-ink">{error}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              icon={<RefreshCw className="size-3.5" aria-hidden="true" />}
            >
              Try again
            </Button>
          </div>
        ) : staff.length === 0 ? (
          <p className="rounded-[1rem] bg-(--lp-surface) px-4 py-5 text-center text-sm text-(--lp-muted)">
            No one at this branch has a PIN yet. Ask your manager to set one in Staff.
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {staff.map((member) => (
              <li key={member.user_id}>
                <button
                  type="button"
                  onClick={() => onSelect(member)}
                  className={cn(
                    "pressable flex min-h-16 w-full items-center gap-3 rounded-[1rem] border border-border bg-(--lp-surface) px-4 text-left outline-none",
                    " transition-all .5 hover:bg-ember-soft/60 focus-visible:ring-4 focus-visible:ring-ember/30",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-mint font-display text-sm font-semibold text-mint-ink"
                  >
                    {initialsFromName(member.display_name)}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-display text-base font-semibold tracking-tight">
                      {member.display_name}
                    </span>
                    <span className="truncate text-xs text-(--lp-muted)">{member.role_label}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {footer && <div className="mt-6 flex flex-col items-center gap-2 text-sm">{footer}</div>}
    </section>
  );
}
