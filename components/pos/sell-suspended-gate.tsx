import { ArrowLeft, ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ROUTES } from "@/lib";

export interface SellSuspendedGateProps {
  businessName: string;
  isOwnerOrManager: boolean;
}

export function SellSuspendedGate({ businessName, isOwnerOrManager }: SellSuspendedGateProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream p-4 font-body text-charcoal">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-[16px] border-[1.5px] border-ink bg-white p-6 text-center shadow-[4px_4px_0_var(--ink)] sm:p-8">
        <span className="mx-auto flex size-16 items-center justify-center rounded-[12px] bg-ember-soft text-ember border border-border">
          <ShieldAlert className="size-8" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl text-ink">
            Trading is unavailable
          </h1>
          <p className="text-sm leading-relaxed text-stone">
            {isOwnerOrManager
              ? `Your account for ${businessName} has been suspended. You cannot process sales or open shifts. Contact Shikaly support to reactivate.`
              : "Sales are unavailable right now. Contact your manager."}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          {isOwnerOrManager && (
            <ButtonLink
              href="mailto:support@shikaly.com?subject=Reactivate%20Business%20Account"
              variant="accent"
              size="lg"
              className="w-full"
            >
              Contact Shikaly Support
            </ButtonLink>
          )}
          <ButtonLink
            href={ROUTES.DASHBOARD}
            variant="outline"
            size="lg"
            className="w-full"
            icon={<ArrowLeft aria-hidden="true" />}
          >
            Back to dashboard
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
