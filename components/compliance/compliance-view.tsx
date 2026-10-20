"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  FileCheck,
  FileText,
  Landmark,
  PencilLine,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { Eyebrow } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { IComplianceStatus } from "@/interface";
import { EASINGS, FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { cn, formatDate } from "@/lib/utils";

import { COMPLIANCE_SECTIONS, reviewNoteSectionLabel } from "./compliance-steps";
import { VerificationTimeline } from "./verification-timeline";

export interface ComplianceViewProps {
  compliance: IComplianceStatus;
  /** Start, continue or edit the compliance verification filing. */
  onVerify: () => void;
}

export function ComplianceView({ compliance, onVerify }: ComplianceViewProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;
  const approved = compliance.status === "approved";

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col gap-6"
    >
      {/* Page Title & Actions Header */}
      <motion.div variants={item} className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl dark:text-foreground">
            Business Compliance
          </h1>

          <div className="flex items-center gap-2">
            {approved ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onVerify}
              >
                <PencilLine className="size-3.5 text-stone dark:text-muted-foreground" aria-hidden="true" />
                <span>Update filing</span>
              </Button>
            ) : compliance.status === "needs_changes" ? (
              <Button
                type="button"
                variant="forest"
                size="sm"
                onClick={onVerify}
              >
                <span>Fix and resubmit</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            ) : compliance.status === "in_progress" ? (
              <Button
                type="button"
                variant="forest"
                size="sm"
                onClick={onVerify}
              >
                <span>Continue verification</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="forest"
                size="sm"
                onClick={onVerify}
              >
                <span>Start verification</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-stone dark:text-muted-foreground sm:text-base">
          Confirm your business registration and tax details so we can switch on card and mobile money
          payments for you.
        </p>
      </motion.div>

      {/* Hero Status Banner */}
      <motion.div variants={item}>
        <ComplianceHero compliance={compliance} onVerify={onVerify} />
      </motion.div>

      {/* Registration and tax details */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div variants={item}>
          <EntityRegistrationCard compliance={compliance} onVerify={onVerify} />
        </motion.div>

        <motion.div variants={item}>
          <TaxIdentityCard compliance={compliance} onVerify={onVerify} />
        </motion.div>
      </div>

      {/* Verification history */}
      <motion.div variants={item}>
        <Card variant="interactive" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Eyebrow className="text-stone dark:text-muted-foreground">Verification history</Eyebrow>
              <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground mt-1">
                Where things stand
              </h2>
            </div>
            {compliance.decided_at && (
              <span className="text-xs text-stone dark:text-muted-foreground">
                Last verified: {formatDate(compliance.decided_at)}
              </span>
            )}
          </div>
          <VerificationTimeline
            status={compliance.status}
            events={compliance.timeline ?? []}
            className="mt-2"
          />
        </Card>
      </motion.div>
    </motion.div>
  );
}

function ComplianceHero({ compliance, onVerify }: ComplianceViewProps) {
  const reduceMotion = useReducedMotion();

  switch (compliance.status) {
    case "approved":
      return (
        <Card
          variant="forest"
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] p-6 sm:p-8 shadow-[6px_6px_0_#f15a24]"
        >
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="size-3.5" />
                Verified
              </div>
              <h2
                id="compliance-hero-title"
                className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
              >
                Your business is verified
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-emerald-100/85">
                We have checked your registration and tax details.
                {compliance.decided_at ? ` Verified on ${formatDate(compliance.decided_at)}.` : ""}
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onVerify}
                className="bg-white text-forest hover:bg-white/90 border-0"
              >
                <span>Review details</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>
      );

    case "needs_changes":
      return (
        <Card
          variant="interactive"
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] border-2 border-red-500/30 bg-red-50/80 p-6 sm:p-7 dark:bg-red-950/20 dark:border-red-500/40"
        >
          <div className="flex items-start gap-4">
            <div className="size-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0 dark:bg-red-900/40">
              <ShieldAlert className="size-5 text-red-600 dark:text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <Eyebrow className="text-red-600 dark:text-red-400">Action needed</Eyebrow>
              <h2
                id="compliance-hero-title"
                className="font-heading text-xl font-bold text-charcoal dark:text-foreground mt-1"
              >
                A few details need your attention
              </h2>
              <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
                We reviewed your details and need a few things fixed. Update them and send them back to us.
              </p>

              <ul className="mt-4 space-y-2">
                {(compliance.review_notes ?? []).map((note, index) => (
                  <li
                    key={`${note.step}-${note.field ?? index}`}
                    className="flex items-start gap-2.5 rounded-xl bg-white/90 p-3 text-xs font-medium text-red-900 border border-red-200 dark:bg-red-950/40 dark:text-red-200 dark:border-red-900/60"
                  >
                    <PencilLine className="size-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
                    <div>
                      <span className="font-bold">
                        {reviewNoteSectionLabel(note)}
                        {reviewNoteSectionLabel(note) ? ":" : ""}
                      </span>{" "}
                      {note.message}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <Button
                  type="button"
                  variant="forest"
                  size="sm"
                  onClick={onVerify}
                >
                  <span>Fix and resubmit</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      );

    case "submitted":
    case "under_review":
      return (
        <Card
          variant="interactive"
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] border border-amber-500/30 bg-amber-50/70 p-6 sm:p-7 dark:bg-amber-950/20 dark:border-amber-500/40"
        >
          <div className="flex items-start gap-4">
            <div className="size-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 dark:bg-amber-900/40">
              <Clock className="size-5 text-amber-700 dark:text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <Eyebrow className="text-amber-700 dark:text-amber-400">Review in progress</Eyebrow>
              <h2
                id="compliance-hero-title"
                className="font-heading text-xl font-bold text-charcoal dark:text-foreground mt-1"
              >
                We are checking your details
              </h2>
              <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
                Your registration certificate and tax details have been sent to us. Reviews usually take
                1-2 business days.
              </p>
              {compliance.submitted_at && (
                <p className="mt-2 text-xs font-semibold text-charcoal dark:text-foreground">
                  Submitted on {formatDate(compliance.submitted_at)}
                </p>
              )}
            </div>
          </div>
        </Card>
      );

    case "in_progress": {
      const done = COMPLIANCE_SECTIONS.filter((step) => compliance.steps?.[step]).length;
      const percent = Math.round((done / COMPLIANCE_SECTIONS.length) * 100);

      return (
        <Card
          variant="interactive"
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] p-6 sm:p-7"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <Eyebrow className="text-ember">In progress</Eyebrow>
              <h2
                id="compliance-hero-title"
                className="font-heading text-xl font-bold text-charcoal dark:text-foreground mt-1"
              >
                Finish verifying your business
              </h2>
            </div>
            <p className="text-sm font-semibold text-stone dark:text-muted-foreground">
              {done} of {COMPLIANCE_SECTIONS.length} sections completed
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="Verification progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="mt-4 h-2 overflow-hidden rounded-full bg-sand dark:bg-muted"
          >
            <motion.div
              className="h-full rounded-full bg-ember"
              initial={reduceMotion ? false : { width: 0 }}
              animate={{ width: `${Math.max(percent, 4)}%` }}
              transition={{ duration: 0.6, ease: EASINGS.easeOut }}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-stone dark:text-muted-foreground">
              Save as you go. You can exit and return at any time.
            </p>
            <button
              type="button"
              onClick={onVerify}
              className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
            >
              <span>Continue verification</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </Card>
      );
    }

    case "not_started":
    default:
      return (
        <Card
          variant="interactive"
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] p-6 sm:p-7"
        >
          <Eyebrow className="text-ember">Get verified</Eyebrow>
          <h2
            id="compliance-hero-title"
            className="font-heading text-xl sm:text-2xl font-bold text-charcoal dark:text-foreground mt-1"
          >
            Verify your business to take card and mobile money payments
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone dark:text-muted-foreground">
            Upload your business registration certificate and enter your tax ID (TIN). We use these
            details to switch on card and mobile money payments.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onVerify}
              className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
            >
              <span>Start verification</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
            <span className="text-xs text-stone dark:text-muted-foreground">
              Takes about 10 minutes
            </span>
          </div>
        </Card>
      );
  }
}

function EntityRegistrationCard({
  compliance,
  onVerify,
}: {
  compliance: IComplianceStatus;
  onVerify: () => void;
}) {
  const reg = compliance.business_registration;
  const isComplete = Boolean(compliance.steps?.business_registration);

  const typeLabel =
    reg?.registration_type === "company"
      ? "Company"
      : reg?.registration_type === "sole_proprietorship"
        ? "Sole Proprietorship"
        : reg?.registration_type === "partnership"
          ? "Partnership"
          : "Not specified";

  return (
    <Card variant="interactive" className="p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center dark:bg-emerald-950/60 dark:text-emerald-400">
              <Building2 className="size-5" />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                Business registration
              </h2>
              <span className="text-xs text-stone dark:text-muted-foreground">
                How your business is registered
              </span>
            </div>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
              isComplete
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground",
            )}
          >
            {isComplete ? (
              <>
                <Check className="size-3" strokeWidth={3} />
                Received
              </>
            ) : (
              "Pending"
            )}
          </span>
        </div>

        <div className="space-y-3.5 pt-2 border-t border-stone/10 dark:border-border">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Registration number
            </label>
            <div className="mt-1 font-mono text-sm font-bold text-charcoal dark:text-foreground">
              {reg?.registration_number ? (
                reg.registration_number
              ) : (
                <span className="text-stone/60 dark:text-muted-foreground font-sans font-normal text-xs">
                  Not yet submitted
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Type of business
            </label>
            <div className="mt-1 text-sm font-medium text-charcoal dark:text-foreground">
              {typeLabel}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Registration certificate
            </label>
            <div className="mt-1">
              {reg?.certificate_document_id ? (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <FileCheck className="size-3.5" />
                  Certificate uploaded
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-sand/60 px-2.5 py-1 text-xs font-medium text-stone dark:bg-muted/40 dark:text-muted-foreground">
                  <FileText className="size-3.5" />
                  Certificate needed
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-stone/10 dark:border-border">
        <button
          type="button"
          onClick={onVerify}
          className="text-xs font-bold text-forest dark:text-emerald-400 hover:underline flex items-center gap-1"
        >
          {isComplete ? "Edit registration details" : "Add registration details"} &rarr;
        </button>
      </div>
    </Card>
  );
}

function TaxIdentityCard({
  compliance,
  onVerify,
}: {
  compliance: IComplianceStatus;
  onVerify: () => void;
}) {
  const tax = compliance.tax;
  const isComplete = Boolean(compliance.steps?.tax);

  return (
    <Card variant="interactive" className="p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center dark:bg-emerald-950/60 dark:text-emerald-400">
              <Landmark className="size-5" />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                Tax details
              </h2>
              <span className="text-xs text-stone dark:text-muted-foreground">
                Your tax ID and VAT
              </span>
            </div>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
              isComplete
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-stone/10 text-stone dark:bg-muted dark:text-muted-foreground",
            )}
          >
            {isComplete ? (
              <>
                <Check className="size-3" strokeWidth={3} />
                Received
              </>
            ) : (
              "Pending"
            )}
          </span>
        </div>

        <div className="space-y-3.5 pt-2 border-t border-stone/10 dark:border-border">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Tax ID (TIN)
            </label>
            <div className="mt-1 font-mono text-sm font-bold text-charcoal dark:text-foreground">
              {tax?.tin ? (
                tax.tin
              ) : (
                <span className="text-stone/60 dark:text-muted-foreground font-sans font-normal text-xs">
                  Not yet submitted
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              VAT
            </label>
            <div className="mt-1 text-sm font-medium text-charcoal dark:text-foreground">
              {tax?.vat_registered ? (
                <div className="flex items-center gap-2">
                  <span className="inline-block size-2 rounded-full bg-emerald-500" />
                  <span>Registered for VAT</span>
                  {tax.vat_number && (
                    <span className="font-mono text-xs text-stone dark:text-muted-foreground">
                      ({tax.vat_number})
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-stone dark:text-muted-foreground text-xs">
                  Not registered for VAT
                </span>
              )}
            </div>
          </div>

        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-stone/10 dark:border-border flex justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onVerify}
          className="gap-1.5"
        >
          <span>{isComplete ? "Update tax details" : "Add tax details"}</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
