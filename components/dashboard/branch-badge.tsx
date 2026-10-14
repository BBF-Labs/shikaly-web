import { Lock, MapPin } from "lucide-react";

import { cn } from "@/lib/utils";

export interface BranchBadgeProps {
  branchName: string;
  className?: string;
}

/** The fixed, read-only branch pill a branch-bound person (a cashier, a stock clerk) sees instead of the switcher. */
export function BranchBadge({ branchName, className }: BranchBadgeProps) {
  return (
    <div
      role="group"
      aria-label={`Your branch: ${branchName}`}
      title="You're assigned to this branch"
      className={cn(
        "inline-flex h-10 max-w-full min-w-0 items-center gap-2 rounded-full bg-mint px-3.5 font-body text-sm font-semibold text-mint-ink",
        className,
      )}
    >
      <MapPin className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{branchName}</span>
      <Lock className="size-3.5 shrink-0 opacity-70" aria-hidden="true" />
    </div>
  );
}
