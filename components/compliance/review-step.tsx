"use client";

import { Check, CircleAlert, PencilLine } from "lucide-react";
import { useState } from "react";

import { NoticeBanner, PillButton } from "@/components/auth";
import type { IComplianceDocument, IComplianceStatus, TComplianceStep } from "@/interface";
import { PAYOUTS } from "@/lib";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";
import { COMPLIANCE_SECTIONS, VERIFY_STEP_COPY } from "./compliance-steps";
import { useSettlementProviders } from "@/hooks/use-settlement-providers";
import { VerifyStepCard } from "./verify-step-card";

interface IRow {
  term: string;
  detail: string;
}

function documentName(documents: IComplianceDocument[], id: string | null | undefined): string {
  if (!id) return "Not uploaded";
  return documents.find((document) => document.id === id)?.file_name ?? "Uploaded";
}

function sectionRows(
  step: TComplianceStep,
  compliance: IComplianceStatus,
  documents: IComplianceDocument[],
  providerName: ReturnType<typeof useSettlementProviders>["providerName"],
): IRow[] {
  switch (step) {
    case "business_registration": {
      const registration = compliance.business_registration;
      if (!registration) return [];
      return [
        {
          term: "Type",
          detail:
            PAYOUTS.REGISTRATION_TYPES.find((type) => type.value === registration.registration_type)?.label ??
            registration.registration_type,
        },
        { term: "Registration number", detail: registration.registration_number },
        { term: "Certificate", detail: documentName(documents, registration.certificate_document_id) },
      ];
    }
    case "tax": {
      const tax = compliance.tax;
      if (!tax) return [];
      return [
        { term: "TIN", detail: tax.tin },
        { term: "VAT", detail: tax.vat_registered ? (tax.vat_number ?? "Registered") : "Not registered" },
      ];
    }
    case "directors":
      return compliance.directors.map((director) => ({
        term: `${PAYOUTS.DIRECTOR_ROLES.find((role) => role.value === director.role)?.label ?? director.role} · ${director.ownership_percent}%`,
        detail: `${director.full_name} · ${director.ghana_card_number}`,
      }));
    case "settlement_account": {
      const account = compliance.settlement_account;
      if (!account) return [];
      return [
        { term: providerName(account), detail: account.account_number_masked },
        { term: "Name on account", detail: account.account_name },
      ];
    }
  }
}

export interface ReviewStepProps {
  compliance: IComplianceStatus;
  documents: IComplianceDocument[];
  onEdit: (step: TComplianceStep) => void;
  onBack: () => void;
  onSubmit: () => void;
  pending?: boolean;
  error?: string | null;
  focusHeading?: boolean;
}

/** Step 5: everything on one page, an attestation, then send it for review. */
export function ReviewStep({
  compliance,
  documents,
  onEdit,
  onBack,
  onSubmit,
  pending,
  error,
  focusHeading,
}: ReviewStepProps) {
  const [confirmed, setConfirmed] = useState(false);
  const { providerName } = useSettlementProviders();
  const missing = COMPLIANCE_SECTIONS.filter((step) => !compliance.steps[step]);
  const resubmitting = compliance.status === "needs_changes";

  return (
    <VerifyStepCard
      eyebrow="Step 5 of 5"
      title="Review and submit"
      description="Check everything once more. We'll review it within 1-2 business days; you can keep selling meanwhile."
      focusHeading={focusHeading}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (missing.length === 0 && confirmed) onSubmit();
        }}
        className="flex flex-col gap-4"
      >
        {missing.length > 0 && (
          <NoticeBanner title="A few sections aren't finished">
            Finish {missing.map((step) => VERIFY_STEP_COPY[step].label.toLowerCase()).join(", ")} before you submit.
          </NoticeBanner>
        )}

        <ul className="flex flex-col gap-3">
          {COMPLIANCE_SECTIONS.map((step) => {
            const complete = compliance.steps[step];
            const rows = sectionRows(step, compliance, documents, providerName);
            return (
              <li key={step} className="rounded-2xl bg-cream p-4 ring-1 ring-charcoal/5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full",
                        complete ? "bg-mint text-mint-ink" : "bg-alert-soft text-alert-ink",
                      )}
                    >
                      {complete ? <Check className="size-3.5" strokeWidth={3} /> : <CircleAlert className="size-3.5" />}
                    </span>
                    {VERIFY_STEP_COPY[step].label}
                    <span className="sr-only">{complete ? ", complete" : ", not finished"}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onEdit(step)}
                    className={COMPLIANCE_STYLES.TEXT_ACTION}
                    aria-label={`Edit ${VERIFY_STEP_COPY[step].label.toLowerCase()}`}
                  >
                    <PencilLine className="size-3.5" aria-hidden="true" />
                    {complete ? "Edit" : "Finish"}
                  </button>
                </div>
                {rows.length > 0 ? (
                  <dl className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                    {rows.map((row) => (
                      <div key={`${row.term}-${row.detail}`} className="flex min-w-0 flex-col gap-0.5">
                        <dt className="text-xs font-semibold tracking-wide text-stone uppercase">{row.term}</dt>
                        <dd className="truncate text-sm font-medium text-charcoal">{row.detail}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-2 text-sm text-stone">Nothing saved yet.</p>
                )}
              </li>
            );
          })}
        </ul>

        <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-2xl bg-sand/70 p-4 text-sm leading-relaxed text-charcoal">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-ember"
          />
          <span>
            I confirm these details are true and that I&apos;m allowed to act for this business. Shikaly may share
            them with Paystack and the registries to verify the business.
          </span>
        </label>

        {error && (
          <NoticeBanner live title="We couldn't submit it">
            {error}
          </NoticeBanner>
        )}

        <div className="mt-3 flex flex-col-reverse gap-3 border-t border-charcoal/5 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <PillButton size="md" variant="outline" className="sm:w-auto" onClick={onBack} disabled={pending}>
            Back
          </PillButton>
          <PillButton
            type="submit"
            size="md"
            arrow
            className="sm:w-auto"
            pending={pending}
            disabled={missing.length > 0 || !confirmed}
          >
            {resubmitting ? "Resubmit for review" : "Submit for review"}
          </PillButton>
        </div>
      </form>
    </VerifyStepCard>
  );
}
