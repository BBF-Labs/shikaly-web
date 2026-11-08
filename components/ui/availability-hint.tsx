import { Check, Loader2, X } from "lucide-react";

import type { TAvailabilityStatus } from "@/hooks/use-availability";
import { cn } from "@/lib/utils";

const COPY: Record<"email" | "phone", { taken: string; available: string }> = {
  email: { taken: "This email already has an account. Sign in instead, or use another one.", available: "This email is free." },
  phone: { taken: "This number already has an account. Sign in instead, or use another one.", available: "This number is free." },
};

export function AvailabilityHint({ status, field, className }: { status: TAvailabilityStatus; field: "email" | "phone"; className?: string }) {
  if (status === "idle" || status === "unknown") return <p aria-live="polite" className={cn("min-h-5", className)} />;

  return (
    <p
      aria-live="polite"
      className={cn(
        "flex min-h-5 items-center gap-1.5 text-sm",
        status === "taken" ? "font-medium text-(--lp-ember)" : "text-(--lp-muted)",
        className,
      )}
    >
      {status === "checking" && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
      {status === "available" && <Check className="size-3.5" aria-hidden="true" />}
      {status === "taken" && <X className="size-3.5" aria-hidden="true" />}
      {status === "checking" ? "Checking…" : status === "available" ? COPY[field].available : COPY[field].taken}
    </p>
  );
}
