import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { NoticeBanner } from "@/components/auth";
import type { TComplianceStep } from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";
import type { TVerifyStep } from "./compliance-steps";
import { VerifyStepper } from "./verify-stepper";

export interface VerifyWizardFrameProps {
  current: TVerifyStep;
  completed: Record<TComplianceStep, boolean>;
  /** Sections a reviewer asked to change. */
  flagged: TComplianceStep[];
  onSelectStep: (step: TVerifyStep) => void;
  /** Hides the stepper: a single step opened on its own (changing the account after approval). */
  single?: boolean;
  /** Why the last save failed, when it isn't about one field. */
  saveError?: string | null;
  children: React.ReactNode;
}

/** The verification wizard's page: back link, heading, the steps rail and the open step. */
export function VerifyWizardFrame({
  current,
  completed,
  flagged,
  onSelectStep,
  single,
  saveError,
  children,
}: VerifyWizardFrameProps) {
  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href={ROUTES.PAYOUTS}
          className="pressable inline-flex w-fit items-center gap-1.5 rounded-full text-sm font-semibold text-(--lp-muted) outline-none hover:text-(--lp-ink) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Payouts
        </Link>
        <h1 className={COMPLIANCE_STYLES.PAGE_TITLE}>{single ? "Settlement account" : "Verify your business"}</h1>
        {!single && (
          <p className="max-w-2xl text-sm leading-relaxed text-(--lp-muted) sm:text-base">
            About 10 minutes. Every step is saved as you go, so you can stop and come back any time. Your till keeps
            working the whole while.
          </p>
        )}
      </div>

      {flagged.length > 0 && !single && (
        <NoticeBanner title="A reviewer asked for changes">
          Fix the sections marked in red, then resubmit from the last step. Everything else is kept.
        </NoticeBanner>
      )}

      <div
        className={cn(
          "grid items-start gap-5 sm:gap-6",
          !single && "lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]",
        )}
      >
        {!single && (
          <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
            <VerifyStepper current={current} completed={completed} flagged={flagged} onSelect={onSelectStep} />
            <div className="hidden rounded-[1.25rem] bg-(--lp-black) p-5 text-white lg:block">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <span aria-hidden="true" className="size-2 rounded-full bg-(--lp-mint)" />
                Cash &amp; MoMo stay live
              </p>
              <p className="mt-1 text-sm leading-relaxed text-(--lp-muted)">
                Nothing here stops you selling. Verification only switches on card and automated MoMo payouts.
              </p>
            </div>
          </aside>
        )}
        <div className={cn("flex min-w-0 flex-col gap-4", single && "max-w-3xl")}>
          {saveError && (
            <NoticeBanner live title="We couldn't save this step">
              {saveError}
            </NoticeBanner>
          )}
          {children}
          <p className="flex items-center justify-center gap-2 text-sm text-(--lp-muted) lg:justify-start">
            <ShieldCheck className="size-4 text-(--lp-mint-ink)" aria-hidden="true" />
            Kept private. Only you and the Shikaly team reviewing your business can see these details.
          </p>
        </div>
      </div>
    </div>
  );
}
