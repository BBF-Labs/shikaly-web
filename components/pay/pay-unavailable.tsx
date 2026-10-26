import { CircleAlert } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { PAY_ROUTE } from "@/lib";

import { PayCard } from "./pay-shell";

export function PayUnavailable() {
  return (
    <PayCard>
      <div className="flex flex-col items-center gap-3 text-center" aria-live="polite">
        <span className="grid size-14 place-items-center rounded-[1rem] border-0 bg-card">
          <CircleAlert className="size-7 text-ember" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold">This payment link isn&apos;t available</h1>
        <p className="text-sm text-(--lp-muted)">It may have been mistyped or is no longer active. Look up your order, or ask the store for a new link.</p>
      </div>
      <ButtonLink href={PAY_ROUTE} variant="forest" className="h-12 w-full rounded-[1rem]">
        Look up my order
      </ButtonLink>
    </PayCard>
  );
}
