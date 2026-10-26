import { Check, CircleAlert } from "lucide-react";

import type { IPayTrackStep } from "@/interface";
import { cn, formatDateTime } from "@/lib/utils";

function StepMark({ state }: { state: IPayTrackStep["state"] }) {
  if (state === "done") {
    return (
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
        <Check className="size-5" strokeWidth={3} />
      </span>
    );
  }
  if (state === "attention") {
    return (
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
        <CircleAlert className="size-5" />
      </span>
    );
  }
  if (state === "current") {
    return (
      <span aria-hidden="true" className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-ember)">
        <span className="size-3 rounded-full bg-(--lp-ember-ink) motion-safe:animate-pulse" />
      </span>
    );
  }
  return <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--lp-raise)" />;
}

export function OrderTimeline({ steps }: { steps: IPayTrackStep[] }) {
  return (
    <ol className="flex flex-col" aria-label="Order progress">
      {steps.map((step, index) => (
        <li key={step.key} aria-current={step.state === "current" ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
          {index < steps.length - 1 && (
            <span aria-hidden="true" className={cn("absolute top-9 bottom-0 left-[1.0625rem] w-0.5 rounded-full", step.state === "done" ? "bg-(--lp-mint-ink)/30" : "bg-(--lp-raise)")} />
          )}
          <StepMark state={step.state} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1.5">
            <p className={cn("text-base font-semibold", step.state === "upcoming" ? "text-(--lp-muted)" : "text-(--lp-ink)")}>{step.title}</p>
            <p className="text-sm leading-relaxed text-(--lp-muted)">{step.description}</p>
            {step.at && <p className="text-sm font-medium text-(--lp-ink)">{formatDateTime(step.at)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
