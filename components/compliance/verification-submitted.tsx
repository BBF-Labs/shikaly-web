"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Hourglass, ShieldCheck } from "lucide-react";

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
      className="grid w-full gap-5 sm:gap-6 lg:min-h-[calc(100dvh-11rem)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
    >
      <motion.section
        variants={item}
        aria-labelledby="submitted-title"
        className={cn(
          "flex flex-col rounded-[1.25rem] p-6 sm:p-8",
          approved ? "bg-(--lp-mint) text-(--lp-mint-ink)" : "bg-(--lp-black) text-white",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-14 items-center justify-center rounded-full",
            approved ? "bg-(--lp-surface) text-(--lp-mint-ink)" : "bg-(--lp-raise) text-(--lp-ink) text-(--lp-mint-ink)",
          )}
        >
          <Icon className="size-7" />
        </span>
        <h1
          id="submitted-title"
          role="status"
          className="mt-4 text-[1.875rem] leading-[1.1] font-semibold tracking-tight text-balance sm:text-4xl lg:text-5xl"
        >
          {approved ? "You're verified. Payouts are on." : "Thanks! We're reviewing your business."}
        </h1>
        <p className={cn("mt-3 max-w-md text-sm leading-relaxed sm:text-base", approved ? "text-(--lp-mint-ink)/85" : "text-white/80")}>
          {approved
            ? "Customers can now pay by card and MoMo prompt, and your takings settle automatically."
            : "This usually takes 1-2 business days. We'll text and email you the moment it's done, and you can keep selling in cash and MoMo meanwhile."}
        </p>
        {approved && compliance.settlement_account && (
          <SettlementAccountSummary className="mt-5" account={compliance.settlement_account} />
        )}
        <div className="mt-auto flex flex-col flex-wrap gap-2.5 pt-7 sm:flex-row">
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
            className={cn("sm:w-auto", "bg-(--lp-bg)")}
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
        <p className="mt-6 flex items-start gap-2 rounded-[1.25rem] bg-(--lp-bg) p-4 text-sm leading-relaxed text-(--lp-muted)">
          <ShieldCheck className="mt-px size-4 shrink-0 text-(--lp-mint-ink)" aria-hidden="true" />
          {approved
            ? "Your details are verified. If your registration, tax or payout account changes, update them from the compliance page."
            : "Your details are locked while we review them. If something needs fixing, we'll say exactly what and you can update just that part."}
        </p>
      </motion.section>
    </motion.div>
  );
}
