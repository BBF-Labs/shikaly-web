import { Check, CircleAlert } from "lucide-react";

import type { TComplianceStep } from "@/interface";
import { cn } from "@/lib/utils";

import { VERIFY_STEP_COPY, VERIFY_STEP_IDS, type TVerifyStep } from "./compliance-steps";

export interface VerifyStepperProps {
  current: TVerifyStep;
  /** Sections already saved complete. */
  completed: Record<TComplianceStep, boolean>;
  /** Sections a reviewer asked to change. */
  flagged?: TComplianceStep[];
  onSelect: (step: TVerifyStep) => void;
  className?: string;
}

/**
 * The wizard's steps. Every step can be opened at any time (sections don't depend on each other);
 * on phones it folds into a segmented bar with the current step's name.
 */
export function VerifyStepper({ current, completed, flagged = [], onSelect, className }: VerifyStepperProps) {
  const currentIndex = VERIFY_STEP_IDS.indexOf(current);
  const isDone = (step: TVerifyStep) => step !== "review" && completed[step] && !flagged.includes(step);
  const isFlagged = (step: TVerifyStep) => step !== "review" && flagged.includes(step);

  return (
    <nav aria-label="Verification steps" className={className}>
      {/* Phones and tablets */}
      <div className="lg:hidden">
        <p className="text-sm font-semibold text-(--lp-muted)">
          Step {currentIndex + 1} of {VERIFY_STEP_IDS.length}
        </p>
        <p className="mt-0.5 text-lg font-semibold text-(--lp-ink)">{VERIFY_STEP_COPY[current].label}</p>
        <ol className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${VERIFY_STEP_IDS.length}, minmax(0, 1fr))` }}>
          {VERIFY_STEP_IDS.map((step, index) => (
            <li key={step}>
              <button
                type="button"
                onClick={() => onSelect(step)}
                aria-current={step === current ? "step" : undefined}
                aria-label={`${VERIFY_STEP_COPY[step].label}${isDone(step) ? ", done" : ""}${isFlagged(step) ? ", needs changes" : ""}`}
                className="group flex h-6 w-full items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
              >
                <span
                  className={cn(
                    "h-1.5 w-full rounded-full transition-colors",
                    isFlagged(step)
                      ? "bg-alert-ink"
                      : step === current
                        ? "bg-ember"
                        : isDone(step) || index < currentIndex
                          ? "bg-ember/40"
                          : "bg-(--lp-ink)/10",
                  )}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Desktop */}
      <ol className="hidden flex-col gap-1 rounded-[1.25rem] bg-(--lp-surface) p-3 lg:flex">
        {VERIFY_STEP_IDS.map((step, index) => {
          const active = step === current;
          const done = isDone(step);
          const flaggedStep = isFlagged(step);
          return (
            <li key={step}>
              <button
                type="button"
                onClick={() => onSelect(step)}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "pressable flex w-full items-center gap-3 rounded-[1.25rem] px-3 py-2.5 text-left outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
                  active ? "bg-(--lp-surface)" : "hover:bg-(--lp-surface)",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                    flaggedStep
                      ? "bg-alert-soft text-alert-ink"
                      : done
                        ? "bg-(--lp-mint) text-(--lp-mint-ink)"
                        : active
                          ? "bg-ember text-white"
                          : "bg-(--lp-surface) text-(--lp-ink)",
                  )}
                >
                  {flaggedStep ? (
                    <CircleAlert className="size-4" />
                  ) : done ? (
                    <Check className="size-4" strokeWidth={3} />
                  ) : (
                    index + 1
                  )}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className={cn("text-sm", active ? "font-semibold text-(--lp-ink)" : "font-medium text-(--lp-ink)/85")}>
                    {VERIFY_STEP_COPY[step].label}
                  </span>
                  <span className={cn("text-sm", flaggedStep ? "text-alert-ink" : "text-(--lp-muted)")}>
                    {flaggedStep ? "Needs changes" : done ? "Done" : VERIFY_STEP_COPY[step].description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
