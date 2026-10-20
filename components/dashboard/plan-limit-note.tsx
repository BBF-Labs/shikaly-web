import { Crown } from "lucide-react";

import { planLimitUsageLabel, type IPlanLimitGuard } from "@/lib";
import { cn } from "@/lib/utils";

export interface PlanLimitNoteProps {
  guard: IPlanLimitGuard | null | undefined;
  className?: string;
}

export function PlanLimitNote({ guard, className }: PlanLimitNoteProps) {
  if (!guard?.reached) return null;
  return (
    <p
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-border bg-ember/10 px-2.5 py-1 text-xs font-semibold text-charcoal dark:text-foreground",
        className,
      )}
    >
      <Crown className="size-3.5 text-ember" aria-hidden="true" />
      <span>Plan limit reached: {planLimitUsageLabel(guard)}</span>
    </p>
  );
}
