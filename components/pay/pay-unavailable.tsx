import { CircleAlert } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import { PAY_ROUTE } from "@/lib";

import { PayCard } from "./pay-shell";

export function PayUnavailable() {
  return (
    <PayCard>
      <div className="flex flex-col items-center gap-3 text-center" aria-live="polite">
        <span className="grid size-14 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] dark:bg-card">
          <CircleAlert className="size-7 text-ember" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-extrabold">This payment link isn&apos;t available</h1>
        <p className="text-sm text-stone">It may have been mistyped or is no longer active. Look up your order, or ask the store for a new link.</p>
      </div>
      <ButtonLink href={PAY_ROUTE} variant="forest" className="h-12 w-full rounded-[12px]">
        Look up my order
      </ButtonLink>
    </PayCard>
  );
}
