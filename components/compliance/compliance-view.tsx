"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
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

import { PageHeader, Panel, chipClass } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import type { IComplianceStatus } from "@/interface";
import { EASINGS, FADE_UP, STAGGER_CONTAINER } from "@/lib";
import { formatDate } from "@/lib/utils";

import { COMPLIANCE_SECTIONS, reviewNoteSectionLabel } from "./compliance-steps";
import { VerificationTimeline } from "./verification-timeline";

export interface ComplianceViewProps {
  compliance: IComplianceStatus;
  onVerify: () => void;
}

const ICON_TILE = "grid size-11 shrink-0 place-items-center rounded-full [&_svg]:size-5";
const FIELD_LABEL = "text-sm text-(--lp-muted)";
const FIELD_VALUE = "mt-0.5 text-[0.9375rem] font-medium text-(--lp-ink)";

const REGISTRATION_TYPES: Record<string, string> = {
  company: "Company",
  sole_proprietorship: "Sole proprietorship",
  partnership: "Partnership",
};

const HEADER_ACTIONS: Partial<Record<IComplianceStatus["status"], string>> = {
  needs_changes: "Fix and resubmit",
  in_progress: "Continue verification",
  not_started: "Start verification",
};

export function ComplianceView({ compliance, onVerify }: ComplianceViewProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;
  const headerAction = HEADER_ACTIONS[compliance.status];

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.div variants={item}>
        <PageHeader
          title="Business compliance"
          description="Confirm your business registration and tax details so we can switch on card and mobile money payments for you."
          actions={
            compliance.status === "approved" ? (
              <Button type="button" variant="outline" size="sm" onClick={onVerify}>
                <PencilLine aria-hidden="true" />
                <span>Update filing</span>
              </Button>
            ) : headerAction ? (
              <Button type="button" variant="forest" size="sm" onClick={onVerify} arrow>
                {headerAction}
              </Button>
            ) : null
          }
        />
      </motion.div>

      <motion.div variants={item}>
        <ComplianceHero compliance={compliance} onVerify={onVerify} />
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-2">
        <motion.div variants={item}>
          <RegistrationPanel compliance={compliance} onVerify={onVerify} />
        </motion.div>
        <motion.div variants={item}>
          <TaxPanel compliance={compliance} onVerify={onVerify} />
        </motion.div>
      </div>

      <motion.div variants={item}>
        <Panel
          title="Where things stand"
          actions={
            compliance.decided_at ? (
              <span className="text-sm text-(--lp-muted)">Last verified {formatDate(compliance.decided_at)}</span>
            ) : null
          }
        >
          <VerificationTimeline status={compliance.status} events={compliance.timeline ?? []} />
        </Panel>
      </motion.div>
    </motion.div>
  );
}

function ComplianceHero({ compliance, onVerify }: ComplianceViewProps) {
  const reduceMotion = useReducedMotion();

  switch (compliance.status) {
    case "approved":
      return (
        <Panel tone="green" aria-labelledby="compliance-hero-title" className="sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className={`${ICON_TILE} bg-(--lp-green-ink)/10`}>
                <ShieldCheck aria-hidden="true" />
              </div>
              <div>
                <h2 id="compliance-hero-title" className="text-2xl font-semibold tracking-tight">
                  Your business is verified
                </h2>
                <p className="mt-1 max-w-prose text-[0.9375rem]">
                  We have checked your registration and tax details.
                  {compliance.decided_at ? ` Verified on ${formatDate(compliance.decided_at)}.` : ""}
                </p>
              </div>
            </div>
            <Button type="button" size="sm" variant="dark" onClick={onVerify} arrow className="shrink-0">
              Review details
            </Button>
          </div>
        </Panel>
      );

    case "needs_changes":
      return (
        <Panel aria-labelledby="compliance-hero-title">
          <div className="flex items-start gap-4">
            <div className={`${ICON_TILE} bg-(--lp-ember) text-(--lp-ember-ink)`}>
              <ShieldAlert aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="compliance-hero-title" className="text-xl font-semibold tracking-tight">
                A few details need your attention
              </h2>
              <p className="mt-1 text-[0.9375rem] text-(--lp-muted)">
                We reviewed your details and need a few things fixed. Update them and send them back to us.
              </p>

              <ul className="mt-4 flex flex-col gap-2">
                {(compliance.review_notes ?? []).map((note, index) => {
                  const section = reviewNoteSectionLabel(note);
                  return (
                    <li
                      key={`${note.step}-${note.field ?? index}`}
                      className="flex items-start gap-2.5 rounded-[1rem] bg-(--lp-bg) p-3 text-sm text-(--lp-ink)"
                    >
                      <PencilLine className="mt-0.5 size-4 shrink-0 text-(--lp-muted)" aria-hidden="true" />
                      <p>
                        {section ? <span className="font-semibold">{section}: </span> : null}
                        {note.message}
                      </p>
                    </li>
                  );
                })}
              </ul>

              <Button type="button" variant="forest" size="sm" onClick={onVerify} arrow className="mt-5">
                Fix and resubmit
              </Button>
            </div>
          </div>
        </Panel>
      );

    case "submitted":
    case "under_review":
      return (
        <Panel tone="sand" aria-labelledby="compliance-hero-title">
          <div className="flex items-start gap-4">
            <div className={`${ICON_TILE} bg-(--lp-bg)`}>
              <Clock aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="compliance-hero-title" className="text-xl font-semibold tracking-tight">
                We are checking your details
              </h2>
              <p className="mt-1 max-w-prose text-[0.9375rem] text-(--lp-muted)">
                Your registration certificate and tax details have been sent to us. Reviews usually take 1-2 business days.
              </p>
              {compliance.submitted_at && (
                <p className="mt-2 text-sm font-medium">Submitted on {formatDate(compliance.submitted_at)}</p>
              )}
            </div>
          </div>
        </Panel>
      );

    case "in_progress": {
      const done = COMPLIANCE_SECTIONS.filter((step) => compliance.steps?.[step]).length;
      const percent = Math.round((done / COMPLIANCE_SECTIONS.length) * 100);

      return (
        <Panel aria-labelledby="compliance-hero-title">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="compliance-hero-title" className="text-xl font-semibold tracking-tight">
              Finish verifying your business
            </h2>
            <p className="text-sm font-medium text-(--lp-muted)">
              {done} of {COMPLIANCE_SECTIONS.length} sections completed
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="Verification progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="mt-4 h-2 overflow-hidden rounded-full bg-(--lp-raise)"
          >
            <motion.div
              className="h-full rounded-full bg-(--lp-ember)"
              initial={reduceMotion ? false : { width: 0 }}
              animate={{ width: `${Math.max(percent, 4)}%` }}
              transition={{ duration: 0.6, ease: EASINGS.easeOut }}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-(--lp-muted)">Your progress is saved as you go. You can leave and come back at any time.</p>
            <Button type="button" variant="forest" size="sm" onClick={onVerify} arrow>
              Continue verification
            </Button>
          </div>
        </Panel>
      );
    }

    case "not_started":
    default:
      return (
        <Panel aria-labelledby="compliance-hero-title">
          <h2 id="compliance-hero-title" className="text-xl font-semibold tracking-tight sm:text-2xl">
            Verify your business to take card and mobile money payments
          </h2>
          <p className="mt-2 max-w-prose text-[0.9375rem] text-(--lp-muted)">
            Upload your business registration certificate and enter your tax ID (TIN). We use these details to switch on card
            and mobile money payments.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button type="button" variant="forest" size="sm" onClick={onVerify} arrow>
              Start verification
            </Button>
            <span className="text-sm text-(--lp-muted)">Takes about 10 minutes</span>
          </div>
        </Panel>
      );
  }
}

function SectionHeading({
  icon,
  title,
  subtitle,
  complete,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  complete: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className={`${ICON_TILE} bg-(--lp-mint) text-(--lp-mint-ink)`}>{icon}</div>
        <div>
          <h2 className="font-semibold tracking-tight text-(--lp-ink)">{title}</h2>
          <p className="text-sm text-(--lp-muted)">{subtitle}</p>
        </div>
      </div>
      <span className={chipClass(complete ? "ok" : "neutral")}>
        {complete ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : null}
        {complete ? "Received" : "Pending"}
      </span>
    </div>
  );
}

function RegistrationPanel({ compliance, onVerify }: ComplianceViewProps) {
  const registration = compliance.business_registration;
  const complete = Boolean(compliance.steps?.business_registration);

  return (
    <Panel className="flex h-full flex-col gap-5">
      <SectionHeading
        icon={<Building2 aria-hidden="true" />}
        title="Business registration"
        subtitle="How your business is registered"
        complete={complete}
      />

      <dl className="flex flex-1 flex-col gap-4">
        <div>
          <dt className={FIELD_LABEL}>Registration number</dt>
          <dd className={`${FIELD_VALUE} ${registration?.registration_number ? "font-mono" : "text-(--lp-muted)"}`}>
            {registration?.registration_number || "Not yet submitted"}
          </dd>
        </div>
        <div>
          <dt className={FIELD_LABEL}>Type of business</dt>
          <dd className={FIELD_VALUE}>{REGISTRATION_TYPES[registration?.registration_type ?? ""] ?? "Not specified"}</dd>
        </div>
        <div>
          <dt className={FIELD_LABEL}>Registration certificate</dt>
          <dd className="mt-1.5">
            {registration?.certificate_document_id ? (
              <span className={chipClass("ok")}>
                <FileCheck className="size-3.5" aria-hidden="true" />
                Certificate uploaded
              </span>
            ) : (
              <span className={chipClass("neutral")}>
                <FileText className="size-3.5" aria-hidden="true" />
                Certificate needed
              </span>
            )}
          </dd>
        </div>
      </dl>

      <Button type="button" variant="outline" size="sm" onClick={onVerify} arrow className="self-start">
        {complete ? "Edit registration details" : "Add registration details"}
      </Button>
    </Panel>
  );
}

function TaxPanel({ compliance, onVerify }: ComplianceViewProps) {
  const tax = compliance.tax;
  const complete = Boolean(compliance.steps?.tax);

  return (
    <Panel className="flex h-full flex-col gap-5">
      <SectionHeading icon={<Landmark aria-hidden="true" />} title="Tax details" subtitle="Your tax ID and VAT" complete={complete} />

      <dl className="flex flex-1 flex-col gap-4">
        <div>
          <dt className={FIELD_LABEL}>Tax ID (TIN)</dt>
          <dd className={`${FIELD_VALUE} ${tax?.tin ? "font-mono" : "text-(--lp-muted)"}`}>{tax?.tin || "Not yet submitted"}</dd>
        </div>
        <div>
          <dt className={FIELD_LABEL}>VAT</dt>
          <dd className="mt-1.5">
            {tax?.vat_registered ? (
              <span className={chipClass("ok")}>
                <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                Registered for VAT
                {tax.vat_number ? <span className="font-mono">{tax.vat_number}</span> : null}
              </span>
            ) : (
              <span className={chipClass("neutral")}>Not registered for VAT</span>
            )}
          </dd>
        </div>
      </dl>

      <Button type="button" variant="outline" size="sm" onClick={onVerify} arrow className="self-start">
        {complete ? "Update tax details" : "Add tax details"}
      </Button>
    </Panel>
  );
}
