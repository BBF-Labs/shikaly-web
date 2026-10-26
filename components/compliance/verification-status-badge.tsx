import type { TVerificationStatus } from "@/interface";
import { cn } from "@/lib/utils";

/** What each status is called on screen; `approved` reads as "Active" to the owner. */
export const VERIFICATION_STATUS_LABELS: Record<TVerificationStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  submitted: "Submitted",
  under_review: "Under review",
  needs_changes: "Needs changes",
  approved: "Active",
};

const TONES: Record<TVerificationStatus, { chip: string; dot: string }> = {
  not_started: { chip: "bg-(--lp-surface) text-(--lp-ink)", dot: "bg-stone" },
  in_progress: { chip: "bg-(--lp-surface) text-ember", dot: "bg-ember" },
  submitted: { chip: "bg-(--lp-surface) text-(--lp-ink)", dot: "bg-forest" },
  under_review: { chip: "bg-(--lp-surface) text-(--lp-ink)", dot: "bg-ember animate-pulse motion-reduce:animate-none" },
  needs_changes: { chip: "bg-alert-soft text-alert-ink", dot: "bg-alert-ink" },
  approved: { chip: "bg-mint text-mint-ink", dot: "bg-mint-ink" },
};

/** A small pill naming where verification is. */
export function VerificationStatusBadge({
  status,
  className,
}: {
  status: TVerificationStatus;
  className?: string;
}) {
  const tone = TONES[status];
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-body text-xs font-semibold",
        tone.chip,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", tone.dot)} />
      {VERIFICATION_STATUS_LABELS[status]}
    </span>
  );
}
