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
    <ol className={cn("flex flex-col gap-2.5 sm:gap-3.5 xl:gap-4 w-full min-w-0", className)}>
      {steps.map((step, index) => {
        const active = index === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex items-center gap-3.5 xl:gap-4 rounded-xl xl:rounded-2xl px-3.5 py-3 sm:py-4 lg:py-2.5 xl:py-3.5 font-body text-sm sm:text-base lg:text-[0.9375rem] xl:text-base transition-all duration-200 ease-out w-full min-w-0",
              active ? "bg-white font-semibold text-charcoal shadow-sm" : "bg-forest-raised text-white/90",
            )}
          >
            <span
              className={cn(
                "flex size-7 xl:size-8 shrink-0 items-center justify-center rounded-full text-xs xl:text-sm font-semibold transition-colors duration-200 ease-out",
                active ? "bg-ember text-white" : "bg-white/10 text-white",
              )}
            >
              {index + 1}
            </span>
            <span className="truncate min-w-0 flex-1">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
