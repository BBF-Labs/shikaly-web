import { Check, CircleAlert } from "lucide-react";

import type { IPayTrackStep } from "@/interface";
import { cn, formatDateTime } from "@/lib/utils";

function StepMark({ state }: { state: IPayTrackStep["state"] }) {
  if (state === "done") {
    return (
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-mint text-mint-ink">
        <Check className="size-4" strokeWidth={3} />
      </span>
    );
  }
  if (state === "attention") {
    return (
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-alert-soft text-alert-ink">
        <CircleAlert className="size-4" />
      </span>
    );
  }
  if (state === "current") {
    return (
      <span aria-hidden="true" className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-ember-soft">
        <span className="absolute inset-0 animate-ping rounded-full bg-ember/20 motion-reduce:hidden" />
        <span className="size-2.5 rounded-full bg-ember" />
      </span>
    );
  }
  return <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-charcoal/15" />;
}

export function OrderTimeline({ steps }: { steps: IPayTrackStep[] }) {
  return (
    <ol className="flex flex-col" aria-label="Order progress">
      {steps.map((step, index) => (
        <li key={step.key} aria-current={step.state === "current" ? "step" : undefined} className="relative flex gap-3.5 pb-5 last:pb-0">
          {index < steps.length - 1 && (
            <span aria-hidden="true" className={cn("absolute top-8 bottom-0 left-[0.9375rem] w-0.5 rounded-full", step.state === "done" ? "bg-mint-ink/30" : "bg-charcoal/10")} />
          )}
          <StepMark state={step.state} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
            <p className={cn("text-sm font-semibold", step.state === "upcoming" ? "text-stone" : "text-charcoal dark:text-foreground", step.state === "attention" && "text-alert-ink")}>
              {step.title}
            </p>
            <p className="text-xs leading-relaxed text-stone">{step.description}</p>
            {step.at && <p className="text-xs font-medium text-charcoal/70 dark:text-foreground/70">{formatDateTime(step.at)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
