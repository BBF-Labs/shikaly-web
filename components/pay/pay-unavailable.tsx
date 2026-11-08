import { CircleAlert } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { PAY_ROUTE } from "@/lib";

import { PayCard } from "./pay-shell";

export function PayUnavailable() {
  return (
    <PayCard>
      <div className="flex flex-col items-center gap-3 text-center" aria-live="polite">
        <span className="grid size-16 place-items-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
          <CircleAlert className="size-8" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight">This payment link isn&apos;t available</h1>
        <p className="text-[0.9375rem] text-(--lp-muted)">It may have been mistyped or is no longer active. Look up your order, or ask the store for a new link.</p>
      </div>
      <ButtonLink href={PAY_ROUTE} variant="dark" className="h-14 w-full text-base">
        Look up my order
      </ButtonLink>
    </PayCard>
  );
}
