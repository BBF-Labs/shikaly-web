import { cn } from "@/lib/utils";

export interface StepListProps {
  steps: string[];
  /** Zero-based index of the step the person is on. */
  current: number;
  className?: string;
}

/** The numbered onboarding steps on a forest panel; the current one is lifted onto white. */
export function StepList({ steps, current, className }: StepListProps) {
  return (
    <ol className={cn("flex flex-col gap-3 sm:gap-4", className)}>
      {steps.map((step, index) => {
        const active = index === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex items-center gap-4 rounded-2xl px-4 py-4 font-body text-base sm:py-5",
              active ? "bg-white font-semibold text-charcoal" : "bg-forest-raised text-white/90",
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                active ? "bg-ember text-white" : "bg-white/10 text-white",
              )}
            >
              {index + 1}
            </span>
            {step}
          </li>
        );
      })}
    </ol>
  );
}
