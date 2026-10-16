"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Hourglass, ShieldCheck } from "lucide-react";

import { Eyebrow } from "@/components/auth";
import { Button } from "@/components/ui/button";
import type { IComplianceStatus } from "@/interface";
import { FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";
import { SettlementAccountSummary } from "./settlement-account-summary";
import { VerificationStatusBadge } from "./verification-status-badge";
import { VerificationTimeline } from "./verification-timeline";

export interface VerificationSubmittedProps {
  compliance: IComplianceStatus;
  onViewPayouts: () => void;
  onBackToDashboard: () => void;
}

/** After submitting: where the review is, with its timeline. Doubles as the "you're verified" screen. */
export function VerificationSubmitted({ compliance, onViewPayouts, onBackToDashboard }: VerificationSubmittedProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;
  const approved = compliance.status === "approved";
  const Icon = approved ? BadgeCheck : Hourglass;

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="mx-auto grid w-full max-w-5xl gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
    >
      <motion.section
        variants={item}
        aria-labelledby="submitted-title"
        className={cn(
          "flex flex-col rounded-[1.75rem] p-6 sm:p-8",
          approved ? "bg-mint text-mint-ink" : "bg-forest text-white",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-14 items-center justify-center rounded-full",
            approved ? "bg-white text-mint-ink" : "bg-forest-raised text-mint",
          )}
        >
          <Icon className="size-7" />
        </span>
        <Eyebrow className={cn("mt-6", approved ? "text-mint-ink" : "text-mint")}>
          {approved ? "Verified" : "Submitted"}
        </Eyebrow>
        <h1
          id="submitted-title"
          role="status"
          className="mt-2 font-display text-[1.875rem] leading-[1.1] font-extrabold tracking-tight text-balance sm:text-4xl"
        >
          {approved ? "You're verified. Payouts are on." : "Thanks! We're reviewing your business."}
        </h1>
        <p className={cn("mt-3 max-w-md text-sm leading-relaxed sm:text-base", approved ? "text-mint-ink/85" : "text-white/80")}>
          {approved
            ? "Customers can now pay by card and MoMo prompt, and your takings settle automatically."
            : "This usually takes 1-2 business days. We'll text and email you the moment it's done, and you can keep selling in cash and MoMo meanwhile."}
        </p>
        {approved && compliance.settlement_account && (
          <SettlementAccountSummary className="mt-5" account={compliance.settlement_account} />
        )}
        <div className="mt-auto flex flex-col gap-2.5 pt-7 sm:flex-row">
          <Button
            size="default"
            variant={approved ? "dark" : "accent"}
            arrow
            className="sm:w-auto"
            onClick={onViewPayouts}
          >
            {approved ? "Open payouts" : "View payout status"}
          </Button>
          <Button
            size="default"
            variant="outline"
            className={cn("sm:w-auto", !approved && "border-white/30 bg-transparent text-white hover:bg-forest-raised hover:text-white")}
            onClick={onBackToDashboard}
          >
            Back to dashboard
          </Button>
        </div>
      </motion.section>

      <motion.section variants={item} aria-labelledby="timeline-title" className={COMPLIANCE_STYLES.CARD}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="timeline-title" className={COMPLIANCE_STYLES.CARD_TITLE}>
            Progress
          </h2>
          <VerificationStatusBadge status={compliance.status} />
        </div>
        <VerificationTimeline className="mt-5" status={compliance.status} events={compliance.timeline} />
        <p className="mt-6 flex items-start gap-2 rounded-2xl bg-cream p-4 text-xs leading-relaxed text-stone">
          <ShieldCheck className="mt-px size-4 shrink-0 text-mint-ink" aria-hidden="true" />
          Your details are locked while we review them. If something needs fixing, we&apos;ll say exactly what and you
          can update just that part.
        </p>
      </motion.section>
    </motion.div>
  );
}
