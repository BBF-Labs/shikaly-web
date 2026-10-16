"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Clock,
  FileText,
  IdCard,
  Landmark,
  PencilLine,
  Save,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Eyebrow, PillButton } from "@/components/auth";
import type { IComplianceStatus } from "@/interface";
import { EASINGS, FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { cn, formatDate } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";
import { COMPLIANCE_SECTIONS, VERIFY_STEP_COPY } from "./compliance-steps";
import { PaymentChannelsCard } from "./payment-channels-card";
import { SettlementAccountSummary } from "./settlement-account-summary";
import { VerificationStatusBadge } from "./verification-status-badge";
import { VerificationTimeline } from "./verification-timeline";

const REQUIREMENTS: { label: string; icon: LucideIcon }[] = [
  { label: "Registrar-General (RGD) registration number and certificate", icon: FileText },
  { label: "GRA Taxpayer Identification Number (TIN)", icon: Landmark },
  { label: "Ghana Card (front and back) for each director or owner", icon: IdCard },
  { label: "The bank account or MoMo wallet to be paid into", icon: Users },
];

const QUICK_FACTS: { label: string; icon: LucideIcon }[] = [
  { label: "About 10 minutes", icon: Clock },
  { label: "Saved as you go", icon: Save },
  { label: "Checked in 1-2 business days", icon: ShieldCheck },
];

export interface PayoutsOverviewProps {
  compliance: IComplianceStatus;
  /** Start, continue or fix the verification. */
  onVerify: () => void;
  /** Change where payouts land (after approval). */
  onChangeAccount: () => void;
}

/** Journey 4's gate: where verification stands, what's live now and what it switches on. */
export function PayoutsOverview({ compliance, onVerify, onChangeAccount }: PayoutsOverviewProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;
  const approved = compliance.status === "approved";

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col gap-5 sm:gap-6"
    >
      <motion.div variants={item} className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className={COMPLIANCE_STYLES.PAGE_TITLE}>Card &amp; MoMo payouts</h1>
          <VerificationStatusBadge status={compliance.status} />
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-stone sm:text-base">
          Selling never waits on this. Cash and manual MoMo work from day one; verifying your business
          switches on Paystack card and MoMo collections with automatic settlement.
        </p>
      </motion.div>

      <div className="grid gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <motion.div variants={item}>
            <StatusHero compliance={compliance} onVerify={onVerify} onChangeAccount={onChangeAccount} />
          </motion.div>
          <motion.div variants={item}>
            <PaymentChannelsCard channels={compliance.channels} />
          </motion.div>
        </div>

        <motion.div variants={item} className="min-w-0">
          <section aria-labelledby="why-title" className={COMPLIANCE_STYLES.CARD}>
            <Eyebrow className="text-ember">{approved ? "Verified" : "Before you start"}</Eyebrow>
            <h2 id="why-title" className={cn(COMPLIANCE_STYLES.CARD_TITLE, "mt-1.5")}>
              {approved ? "Your business is verified" : "What you'll need"}
            </h2>
            {approved ? (
              <p className="mt-2 text-sm leading-relaxed text-stone">
                {compliance.decided_at ? `Approved on ${formatDate(compliance.decided_at)}. ` : ""}
                We&apos;ll ask you to check your details again if the registries tell us something changed.
              </p>
            ) : (
              <ul className="mt-4 flex flex-col gap-2">
                {REQUIREMENTS.map(({ label, icon: Icon }) => (
                  <li key={label} className="flex items-start gap-3 rounded-xl bg-sand/70 px-3 py-2.5 text-sm">
                    <Icon className="mt-0.5 size-4 shrink-0 text-ember" aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5 rounded-2xl bg-cream p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-charcoal">
                <ShieldCheck className="size-4 text-mint-ink" aria-hidden="true" />
                Why we ask
              </p>
              <p className="mt-1 text-xs leading-relaxed text-stone">
                Paystack and the Bank of Ghana need to know who receives card and MoMo settlements. We use
                these details only to verify your business, and only the owner and business admins can see
                them.
              </p>
            </div>
          </section>
        </motion.div>
      </div>
    </motion.div>
  );
}

function StatusHero({ compliance, onVerify, onChangeAccount }: PayoutsOverviewProps) {
  switch (compliance.status) {
    case "not_started":
      return (
        <section aria-labelledby="status-title" className="rounded-[1.75rem] bg-ember-soft p-5 sm:p-7">
          <Eyebrow className="text-ember">When you&apos;re ready</Eyebrow>
          <h2 id="status-title" className={cn(COMPLIANCE_STYLES.CARD_TITLE, "mt-1.5")}>
            Get paid by card and MoMo, automatically
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-charcoal/80">
            Verify your business once and customers can pay by card or a MoMo prompt at the till, with the
            money settled straight to your bank or wallet.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {QUICK_FACTS.map(({ label, icon: Icon }) => (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold">
                <Icon className="size-3.5 text-ember" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
          <PillButton size="md" arrow className="mt-5 sm:w-auto" onClick={onVerify}>
            Start verification
          </PillButton>
        </section>
      );

    case "in_progress":
      return <ProgressHero compliance={compliance} onVerify={onVerify} />;

    case "submitted":
    case "under_review":
      return (
        <section aria-labelledby="status-title" className={COMPLIANCE_STYLES.CARD}>
          <Eyebrow className="text-ember">Thanks, it&apos;s with us</Eyebrow>
          <h2 id="status-title" className={cn(COMPLIANCE_STYLES.CARD_TITLE, "mt-1.5")}>
            We&apos;re checking your details
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone">
            Keep selling as usual. We&apos;ll let you know by SMS and email as soon as payouts are on.
          </p>
          <VerificationTimeline className="mt-5" status={compliance.status} events={compliance.timeline ?? []} />
        </section>
      );

    case "needs_changes":
      return (
        <section aria-labelledby="status-title" className={cn(COMPLIANCE_STYLES.CARD, "ring-2 ring-alert-ink/15")}>
          <Eyebrow className="text-alert-ink">Almost there</Eyebrow>
          <h2 id="status-title" className={cn(COMPLIANCE_STYLES.CARD_TITLE, "mt-1.5")}>
            A few things need fixing
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-stone">
            Our reviewer couldn&apos;t confirm everything. Fix these and send it back; the rest is kept.
          </p>
          <ul className="mt-4 flex flex-col gap-2">
            {(compliance.review_notes ?? []).map((note) => (
              <li
                key={`${note.step}-${note.field ?? ""}-${note.message}`}
                className="flex items-start gap-3 rounded-xl bg-alert-soft px-3 py-2.5 text-sm text-alert-ink"
              >
                <PencilLine className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-semibold">{VERIFY_STEP_COPY[note.step]?.label ?? note.step}: </span>
                  {note.message}
                </span>
              </li>
            ))}
          </ul>
          <PillButton size="md" arrow className="mt-5 sm:w-auto" onClick={onVerify}>
            Fix and resubmit
          </PillButton>
        </section>
      );

    case "approved":
    case "verified" as any:
      return (
        <section aria-labelledby="status-title" className="rounded-[1.75rem] bg-mint p-5 text-mint-ink sm:p-7">
          <Eyebrow className="text-mint-ink">Active</Eyebrow>
          <h2 id="status-title" className="mt-1.5 font-display text-xl font-extrabold tracking-tight sm:text-2xl">
            Payouts are on
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-mint-ink/85">
            Card and automated MoMo payments settle to this account, usually the next business day.
          </p>
          {compliance.settlement_account && (
            <SettlementAccountSummary className="mt-4" account={compliance.settlement_account} />
          )}
          <PillButton size="md" variant="outline" className="mt-5 sm:w-auto" onClick={onChangeAccount}>
            Change settlement account
          </PillButton>
          <p className="mt-3 flex items-start gap-2 text-xs font-medium">
            <ShieldCheck className="mt-px size-4 shrink-0" aria-hidden="true" />
            Changing where money goes asks you to confirm it&apos;s you first.
          </p>
        </section>
      );
  }
}

function ProgressHero({ compliance, onVerify }: Pick<PayoutsOverviewProps, "compliance" | "onVerify">) {
  const reduceMotion = useReducedMotion();
  const done = COMPLIANCE_SECTIONS.filter((step) => compliance.steps?.[step]).length;
  const percent = Math.round((done / COMPLIANCE_SECTIONS.length) * 100);

  return (
    <section aria-labelledby="status-title" className={COMPLIANCE_STYLES.CARD}>
      <Eyebrow className="text-ember">Pick up where you left off</Eyebrow>
      <div className="mt-1.5 flex items-baseline justify-between gap-3">
        <h2 id="status-title" className={COMPLIANCE_STYLES.CARD_TITLE}>
          Verification in progress
        </h2>
        <p className="shrink-0 text-sm font-semibold text-stone">
          {done} of {COMPLIANCE_SECTIONS.length} done
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Verification progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-3 h-2 overflow-hidden rounded-full bg-sand"
      >
        <motion.div
          className="h-full rounded-full bg-ember"
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${Math.max(percent, 2)}%` }}
          transition={{ duration: 0.6, ease: EASINGS.easeOut }}
        />
      </div>
      <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
        {COMPLIANCE_SECTIONS.map((step) => {
          const complete = Boolean(compliance.steps?.[step]);
          return (
            <li key={step} className="flex items-center gap-3 rounded-xl px-1 py-1.5 text-sm">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full",
                  complete ? "bg-mint text-mint-ink" : "border-2 border-dashed border-charcoal/15",
                )}
              >
                {complete && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className={complete ? "text-charcoal" : "text-stone"}>
                {VERIFY_STEP_COPY[step].label}
                <span className="sr-only">{complete ? ", done" : ", to do"}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <PillButton size="md" arrow className="mt-5 sm:w-auto" onClick={onVerify}>
        Continue verification
      </PillButton>
    </section>
  );
}
