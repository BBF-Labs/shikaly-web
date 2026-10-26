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
    <ol className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      {steps.map((step, index) => {
        const active = index === current;
        return (
          <li
            key={step}
            aria-current={active ? "step" : undefined}
            className={cn(
              "flex w-full min-w-0 items-start gap-3 rounded-[0.75rem] px-4 py-3 text-[17px] transition-colors duration-200 ease-out",
              active ? "bg-(--lp-bg) font-medium text-(--lp-ink)" : "bg-(--lp-ink)/10",
            )}
          >
            <span
              className={cn(
                "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-200 ease-out",
                active ? "bg-(--lp-ember) text-(--lp-ember-ink)" : "bg-(--lp-ink)/15",
              )}
            >
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 leading-snug break-words">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
