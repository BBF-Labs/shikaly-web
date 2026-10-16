import { CreditCard, FileText, IdCard, Landmark, ShieldCheck, Users, type LucideIcon } from "lucide-react";

import { Eyebrow } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const REQUIREMENTS: { label: string; icon: LucideIcon }[] = [
  { label: "Registrar-General (RGD) business registration number", icon: FileText },
  { label: "GRA Taxpayer Identification Number (TIN)", icon: Landmark },
  { label: "Ghana Card for each director", icon: IdCard },
  { label: "Directors' names and phone numbers", icon: Users },
];

export interface PayoutsGateCardProps {
  onStartVerification: () => void;
  className?: string;
}

/**
 * Card & MoMo payouts: the one thing behind verification. Makes clear that verifying only turns on
 * automated Paystack collections and bank settlement; selling never waits on it.
 */
export function PayoutsGateCard({ onStartVerification, className }: PayoutsGateCardProps) {
  return (
    <section
      aria-labelledby="payouts-title"
      className={cn("rounded-[1.75rem] bg-ember-soft p-5 text-charcoal sm:p-7", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <Eyebrow className="text-ember">When you&apos;re ready</Eyebrow>
          <h2 id="payouts-title" className="mt-1.5 font-display text-xl font-extrabold tracking-tight sm:text-2xl">
            Card &amp; MoMo payouts
          </h2>
        </div>
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-ember"
        >
          <CreditCard className="size-5" />
        </span>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-charcoal/80">
        Verify your business once to take card and MoMo payments automatically through Paystack, with
        your money settled straight into your bank account. You don&apos;t need this to start selling.
      </p>

      <p className="mt-4 text-xs font-semibold tracking-wide text-stone uppercase">What you&apos;ll need</p>
      <ul className="mt-2 flex flex-col gap-2">
        {REQUIREMENTS.map(({ label, icon: Icon }) => (
          <li key={label} className="flex items-center gap-3 rounded-xl bg-white/70 px-3 py-2.5 text-sm">
            <Icon className="size-4 shrink-0 text-ember" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>

      <Button size="default" arrow className="mt-5 sm:w-auto" onClick={onStartVerification}>
        Start verification
      </Button>

      <p className="mt-3 flex items-start gap-2 text-xs font-medium text-mint-ink">
        <ShieldCheck className="mt-px size-4 shrink-0" aria-hidden="true" />
        Cash and manual MoMo sales keep working while you verify.
      </p>
    </section>
  );
}
