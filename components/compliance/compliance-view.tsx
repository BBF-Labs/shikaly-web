"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  IdCard,
  Landmark,
  PencilLine,
  Phone,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";

import { Eyebrow } from "@/components/auth";
import type { IComplianceStatus, IDirector, TVerificationStatus } from "@/interface";
import { EASINGS, FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { cn, formatDate } from "@/lib/utils";

import { COMPLIANCE_SECTIONS, VERIFY_STEP_COPY } from "./compliance-steps";
import { COMPLIANCE_STYLES } from "./compliance-styles";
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
              <button
                type="button"
                onClick={onVerify}
                className="btn btn-sm btn-ghost inline-flex items-center gap-1.5"
              >
                <PencilLine className="size-3.5 text-stone dark:text-muted-foreground" aria-hidden="true" />
                <span>Update filing</span>
              </button>
            ) : compliance.status === "needs_changes" ? (
              <button
                type="button"
                onClick={onVerify}
                className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
              >
                <span>Fix and resubmit</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            ) : compliance.status === "in_progress" ? (
              <button
                type="button"
                onClick={onVerify}
                className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
              >
                <span>Continue verification</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onVerify}
                className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
              >
                <span>Start verification</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-stone dark:text-muted-foreground sm:text-base">
          Official statutory registration with the Registrar-General&apos;s Department (ORC), Ghana
          Revenue Authority (GRA) tax identification, and director Ghana Card verification.
        </p>
      </motion.div>

      {/* Hero Status Banner */}
      <motion.div variants={item}>
        <ComplianceHero compliance={compliance} onVerify={onVerify} />
      </motion.div>

      {/* Main 3 Pillars Grid: Entity Registration, Tax, and Directors */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pillar 1: Registrar-General (ORC) */}
        <motion.div variants={item}>
          <EntityRegistrationCard compliance={compliance} onVerify={onVerify} />
        </motion.div>

        {/* Pillar 2: Ghana Revenue Authority (GRA) */}
        <motion.div variants={item}>
          <TaxIdentityCard compliance={compliance} onVerify={onVerify} />
        </motion.div>
      </div>

      {/* Pillar 3: Directors & Beneficial Owners */}
      <motion.div variants={item}>
        <DirectorsKycCard directors={compliance.directors} onVerify={onVerify} />
      </motion.div>

      {/* Bottom Section: Audit Trail & Legal Note */}
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <motion.div variants={item}>
          <section className="rounded-[1.5rem] border border-stone/15 bg-white p-6 shadow-sm dark:bg-card dark:border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Eyebrow className="text-stone dark:text-muted-foreground">Audit Trail</Eyebrow>
                <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground mt-1">
                  Verification History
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
          </section>
        </motion.div>

        <motion.div variants={item}>
          <section className="rounded-[1.5rem] border border-stone/15 bg-sand/40 p-6 dark:bg-muted/20 dark:border-border flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 text-charcoal dark:text-foreground font-bold text-sm">
                <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
                Statutory Compliance
              </div>
              <p className="mt-2 text-xs leading-relaxed text-stone dark:text-muted-foreground">
                In compliance with the Companies Act, 2019 (Act 992) and the Bank of Ghana Payment Systems
                and Services Act, 2019 (Act 987), Shikaly maintains verified records for all commercial
                merchants.
              </p>
              <div className="mt-4 space-y-2 border-t border-stone/15 pt-3 dark:border-border">
                <div className="flex items-center justify-between text-xs text-stone dark:text-muted-foreground">
                  <span>Data Protection</span>
                  <span className="font-semibold text-charcoal dark:text-foreground">Encrypted (AES-256)</span>
                </div>
                <div className="flex items-center justify-between text-xs text-stone dark:text-muted-foreground">
                  <span>Registry Checks</span>
                  <span className="font-semibold text-charcoal dark:text-foreground">ORC &amp; GRA Validated</span>
                </div>
                <div className="flex items-center justify-between text-xs text-stone dark:text-muted-foreground">
                  <span>Authorized Access</span>
                  <span className="font-semibold text-charcoal dark:text-foreground">Owners &amp; Admins Only</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-stone/15 dark:border-border flex items-center justify-between text-[11px] text-stone dark:text-muted-foreground">
              <span>Republic of Ghana</span>
              <span className="font-mono">GRA &amp; ORC Standard</span>
            </div>
          </section>
        </motion.div>
      </div>
    </motion.div>
  );
}

function ComplianceHero({ compliance, onVerify }: ComplianceViewProps) {
  const reduceMotion = useReducedMotion();

  switch (compliance.status) {
    case "approved":
      return (
        <section
          aria-labelledby="compliance-hero-title"
          className="relative overflow-hidden rounded-[1.75rem] bg-[#092E1E] p-6 sm:p-8 text-white shadow-[6px_6px_0_#f15a24]"
        >
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="size-3.5" />
                Verified Entity
              </div>
              <h2
                id="compliance-hero-title"
                className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
              >
                Business Legal Entity Verified &amp; In Good Standing
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-emerald-100/85">
                All statutory requirements with the Registrar-General&apos;s Department and Ghana Revenue
                Authority are certified.
                {compliance.decided_at ? ` Verified on ${formatDate(compliance.decided_at)}.` : ""}
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                onClick={onVerify}
                className="btn btn-sm bg-white text-forest hover:bg-white/90 border-0 font-bold inline-flex items-center gap-1.5 shadow-[2px_2px_0_var(--color-charcoal,#10251b)]"
              >
                <span>Review details</span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      );

    case "needs_changes":
      return (
        <section
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] border-2 border-red-500/30 bg-red-50/80 p-6 sm:p-7 dark:bg-red-950/20 dark:border-red-500/40"
        >
          <div className="flex items-start gap-4">
            <div className="size-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0 dark:bg-red-900/40">
              <ShieldAlert className="size-5 text-red-600 dark:text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <Eyebrow className="text-red-600 dark:text-red-400">Action Required</Eyebrow>
              <h2
                id="compliance-hero-title"
                className="font-heading text-xl font-bold text-charcoal dark:text-foreground mt-1"
              >
                Updates required on your compliance submission
              </h2>
              <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
                Our compliance desk identified items requiring your review. Correct these details and
                resubmit for validation.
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
                        {VERIFY_STEP_COPY[note.step]?.label ?? note.step}
                        {note.field ? ` (${note.field})` : ""}:
                      </span>{" "}
                      {note.message}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={onVerify}
                  className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
                >
                  <span>Fix and resubmit</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      );

    case "submitted":
    case "under_review":
      return (
        <section
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] border border-amber-500/30 bg-amber-50/70 p-6 sm:p-7 dark:bg-amber-950/20 dark:border-amber-500/40"
        >
          <div className="flex items-start gap-4">
            <div className="size-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 dark:bg-amber-900/40">
              <Clock className="size-5 text-amber-700 dark:text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <Eyebrow className="text-amber-700 dark:text-amber-400">Compliance Audit In Progress</Eyebrow>
              <h2
                id="compliance-hero-title"
                className="font-heading text-xl font-bold text-charcoal dark:text-foreground mt-1"
              >
                Verification details under review
              </h2>
              <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
                Your legal entity documents, GRA TIN, and director Ghana Cards have been submitted and are
                being validated with the national registries. Reviews typically conclude in 1-2 business
                days.
              </p>
              {compliance.submitted_at && (
                <p className="mt-2 text-xs font-semibold text-charcoal dark:text-foreground">
                  Submitted on {formatDate(compliance.submitted_at)}
                </p>
              )}
            </div>
          </div>
        </section>
      );

    case "in_progress": {
      const done = COMPLIANCE_SECTIONS.filter((step) => compliance.steps?.[step]).length;
      const percent = Math.round((done / COMPLIANCE_SECTIONS.length) * 100);

      return (
        <section
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] border border-stone/15 bg-white p-6 sm:p-7 shadow-sm dark:bg-card dark:border-border"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <Eyebrow className="text-ember">Filing In Progress</Eyebrow>
              <h2
                id="compliance-hero-title"
                className="font-heading text-xl font-bold text-charcoal dark:text-foreground mt-1"
              >
                Complete your statutory verification
              </h2>
            </div>
            <p className="text-sm font-semibold text-stone dark:text-muted-foreground">
              {done} of {COMPLIANCE_SECTIONS.length} sections completed
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="Filing progress"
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
        </section>
      );
    }

    case "not_started":
    default:
      return (
        <section
          aria-labelledby="compliance-hero-title"
          className="rounded-[1.75rem] border border-stone/15 bg-white p-6 sm:p-7 shadow-sm dark:bg-card dark:border-border"
        >
          <Eyebrow className="text-ember">Statutory Identity</Eyebrow>
          <h2
            id="compliance-hero-title"
            className="font-heading text-xl sm:text-2xl font-bold text-charcoal dark:text-foreground mt-1"
          >
            Verify your business with national registries
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone dark:text-muted-foreground">
            Complete your statutory filing by uploading your Registrar-General registration certificate,
            GRA Taxpayer Identification Number (TIN), and director Ghana Cards.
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
              Takes approx. 8-10 minutes
            </span>
          </div>
        </section>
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
      ? "Limited Liability Company (LLC)"
      : reg?.registration_type === "sole_proprietorship"
        ? "Sole Proprietorship"
        : reg?.registration_type === "partnership"
          ? "General Partnership"
          : "Not specified";

  return (
    <section className="rounded-[1.5rem] border border-stone/15 bg-white p-6 shadow-sm dark:bg-card dark:border-border flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center dark:bg-emerald-950/60 dark:text-emerald-400">
              <Building2 className="size-5" />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                Registrar-General (ORC)
              </h2>
              <span className="text-xs text-stone dark:text-muted-foreground">
                Corporate Registration &amp; Incorporation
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
                Filing on record
              </>
            ) : (
              "Pending"
            )}
          </span>
        </div>

        <div className="space-y-3.5 pt-2 border-t border-stone/10 dark:border-border">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Registration Number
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
              Entity Legal Structure
            </label>
            <div className="mt-1 text-sm font-medium text-charcoal dark:text-foreground">
              {typeLabel}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Registration Certificate
            </label>
            <div className="mt-1">
              {reg?.certificate_document_id ? (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <FileCheck className="size-3.5" />
                  Certificate Document Uploaded
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-sand/60 px-2.5 py-1 text-xs font-medium text-stone dark:bg-muted/40 dark:text-muted-foreground">
                  <FileText className="size-3.5" />
                  Certificate Document Required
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
          {isComplete ? "Edit registration details" : "Provide RGD details"} &rarr;
        </button>
      </div>
    </section>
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
    <section className="rounded-[1.5rem] border border-stone/15 bg-white p-6 shadow-sm dark:bg-card dark:border-border flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center dark:bg-emerald-950/60 dark:text-emerald-400">
              <Landmark className="size-5" />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-charcoal dark:text-foreground">
                Ghana Revenue Authority
              </h2>
              <span className="text-xs text-stone dark:text-muted-foreground">
                Tax Identification &amp; Standing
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
                Tax Record Validated
              </>
            ) : (
              "Pending"
            )}
          </span>
        </div>

        <div className="space-y-3.5 pt-2 border-t border-stone/10 dark:border-border">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Taxpayer Identification Number (TIN)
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
              Value Added Tax (VAT) Status
            </label>
            <div className="mt-1 text-sm font-medium text-charcoal dark:text-foreground">
              {tax?.vat_registered ? (
                <div className="flex items-center gap-2">
                  <span className="inline-block size-2 rounded-full bg-emerald-500" />
                  <span>VAT Registered</span>
                  {tax.vat_number && (
                    <span className="font-mono text-xs text-stone dark:text-muted-foreground">
                      ({tax.vat_number})
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-stone dark:text-muted-foreground text-xs">
                  Not registered for VAT (Standard statutory exemption)
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground block">
              Statutory Tax Compliance
            </label>
            <div className="mt-1 text-xs text-stone dark:text-muted-foreground leading-relaxed">
              Standard GRA withholding tax &amp; levy reporting active for Ghanaian retail operations.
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
          {isComplete ? "Update tax information" : "Provide GRA TIN"} &rarr;
        </button>
      </div>
    </section>
  );
}

function DirectorsKycCard({
  directors,
  onVerify,
}: {
  directors: IDirector[];
  onVerify: () => void;
}) {
  return (
    <section className="rounded-[1.5rem] border border-stone/15 bg-white p-6 shadow-sm dark:bg-card dark:border-border">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="size-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center dark:bg-emerald-950/60 dark:text-emerald-400">
            <IdCard className="size-5" />
          </div>
          <div>
            <h2 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
              Directors &amp; Beneficial Owners
            </h2>
            <span className="text-xs text-stone dark:text-muted-foreground">
              National Identification Authority (Ghana Card KYC)
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onVerify}
          className="text-xs font-bold text-forest dark:text-emerald-400 hover:underline flex items-center gap-1"
        >
          Manage directors &rarr;
        </button>
      </div>

      {directors.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-stone/20 p-8 text-center flex flex-col items-center">
          <Users className="size-8 text-stone/60 dark:text-muted-foreground mb-2" />
          <p className="text-sm font-semibold text-charcoal dark:text-foreground">
            No director or owner records uploaded
          </p>
          <p className="text-xs text-stone dark:text-muted-foreground max-w-md mt-1 mb-4">
            Ghanaian banking regulation requires the verified Ghana Card (front and back) of at least one
            registered business director or sole proprietor.
          </p>
          <button
            type="button"
            onClick={onVerify}
            className="btn btn-sm btn-primary inline-flex items-center gap-1.5"
          >
            <span>Add director Ghana Card</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {directors.map((director) => (
            <div
              key={director.id}
              className="rounded-xl border border-stone/15 bg-sand/20 p-4 dark:bg-muted/30 dark:border-border flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-charcoal dark:text-foreground truncate">
                      {director.full_name}
                    </p>
                    <p className="text-xs text-stone dark:text-muted-foreground capitalize">
                      {director.role} • {director.ownership_percent}% equity
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 p-1">
                    <CheckCircle2 className="size-3.5" />
                  </span>
                </div>

                <div className="mt-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between text-stone dark:text-muted-foreground">
                    <span>Ghana Card</span>
                    <span className="font-mono font-semibold text-charcoal dark:text-foreground">
                      {director.ghana_card_number}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-stone dark:text-muted-foreground">
                    <span>Phone</span>
                    <span className="font-mono text-charcoal dark:text-foreground">
                      {director.phone}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-stone/10 dark:border-border flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                <span className="inline-flex items-center gap-1">
                  <Check className="size-3" strokeWidth={3} /> Front ID
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="size-3" strokeWidth={3} /> Back ID
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
