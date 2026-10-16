"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, User, Users, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField, TextInput } from "@/components/auth";
import type {
  IBusinessRegistration,
  IComplianceDocument,
  IReviewNote,
  IUploadComplianceDocumentRequest,
  TRegistrationType,
} from "@/interface";
import { businessRegistrationSchema, PAYOUTS, type BusinessRegistrationValues } from "@/lib";
import { cn } from "@/lib/utils";

import { COMPLIANCE_STYLES } from "./compliance-styles";
import { NO_NOTES, stepFieldMessages, type TStepIntent } from "./compliance-steps";
import { DocumentUpload } from "./document-upload";
import { StepActions, VerifyStepCard } from "./verify-step-card";

const TYPE_ICONS: Record<TRegistrationType, LucideIcon> = {
  sole_proprietorship: User,
  partnership: Users,
  company: Building2,
};

/** What the registration number usually starts with, per registration type. */
const NUMBER_PLACEHOLDERS: Record<TRegistrationType, string> = {
  sole_proprietorship: "BN004512398",
  partnership: "PT000123456",
  company: "CS123456789",
};

/** The backend's field names within the section, mapped onto the form's. */
const FIELD_NAMES: Record<string, keyof BusinessRegistrationValues> = {
  registration_type: "registrationType",
  registration_number: "registrationNumber",
  certificate_document_id: "certificateDocumentId",
};

export interface BusinessRegistrationStepProps {
  initial: IBusinessRegistration | null;
  documents: IComplianceDocument[];
  notes?: IReviewNote[];
  serverErrors?: Record<string, string[]>;
  onUpload: (request: IUploadComplianceDocumentRequest) => Promise<IComplianceDocument>;
  onSubmit: (body: IBusinessRegistration, intent: TStepIntent) => void;
  pending?: boolean;
  focusHeading?: boolean;
}

/** Step 1: how the business is registered with the Registrar-General, and the certificate. */
export function BusinessRegistrationStep({
  initial,
  documents,
  notes = NO_NOTES,
  serverErrors,
  onUpload,
  onSubmit,
  pending,
  focusHeading,
}: BusinessRegistrationStepProps) {
  const [intent, setIntent] = useState<TStepIntent>("next");
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<BusinessRegistrationValues>({
    resolver: zodResolver(businessRegistrationSchema),
    defaultValues: {
      registrationType: initial?.registration_type,
      registrationNumber: initial?.registration_number ?? "",
      certificateDocumentId: initial?.certificate_document_id ?? "",
    },
  });

  const registrationType = useWatch({ control, name: "registrationType" });
  const certificateId = useWatch({ control, name: "certificateDocumentId" });

  useEffect(() => {
    for (const [field, message] of Object.entries(stepFieldMessages("business_registration", serverErrors, notes))) {
      const name = FIELD_NAMES[field];
      if (name) setError(name, { type: "server", message });
    }
  }, [serverErrors, notes, setError]);

  const submit = (nextIntent: TStepIntent) =>
    handleSubmit((values) => {
      setIntent(nextIntent);
      onSubmit(
        {
          registration_type: values.registrationType,
          registration_number: values.registrationNumber,
          certificate_document_id: values.certificateDocumentId,
        },
        nextIntent,
      );
    });

  return (
    <VerifyStepCard
      eyebrow="Step 1 of 5"
      title="Business registration"
      description="As it appears on your Registrar-General (ORC) certificate."
      notes={notes.filter((note) => note.step === "business_registration")}
      focusHeading={focusHeading}
    >
      <form noValidate onSubmit={submit("next")} className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-xs font-semibold text-charcoal sm:text-sm">How is the business registered?</legend>
          <div role="radiogroup" aria-label="Registration type" className="grid gap-2.5 sm:grid-cols-3">
            {PAYOUTS.REGISTRATION_TYPES.map((option) => {
              const Icon = TYPE_ICONS[option.value];
              const active = registrationType === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setValue("registrationType", option.value, { shouldValidate: true, shouldDirty: true })}
                  className={cn(
                    COMPLIANCE_STYLES.CHOICE,
                    active ? COMPLIANCE_STYLES.CHOICE_ACTIVE : COMPLIANCE_STYLES.CHOICE_IDLE,
                  )}
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-xl",
                      active ? "bg-ember text-white" : "bg-sand text-charcoal",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-sm leading-tight font-semibold text-charcoal">{option.label}</span>
                    <span className="text-xs leading-snug text-stone">{option.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {errors.registrationType && (
            <p className="text-xs text-alert-ink sm:text-sm">{errors.registrationType.message}</p>
          )}
        </fieldset>

        <FormField
          label="Registration number"
          htmlFor="registrationNumber"
          error={errors.registrationNumber?.message}
        >
          <TextInput
            id="registrationNumber"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            placeholder={NUMBER_PLACEHOLDERS[registrationType ?? "company"]}
            invalid={!!errors.registrationNumber}
            className="font-mono tracking-wide uppercase"
            {...register("registrationNumber")}
          />
        </FormField>

        <DocumentUpload
          id="certificateDocument"
          label="Registration certificate"
          hint="A clear photo or scan of the whole certificate. JPG, PNG or PDF, up to 5 MB"
          document={documents.find((document) => document.id === certificateId)}
          error={errors.certificateDocumentId?.message}
          onUpload={async (file) => {
            const document = await onUpload({ type: "registration_certificate", file });
            setValue("certificateDocumentId", document.id, { shouldValidate: true, shouldDirty: true });
            return document;
          }}
        />

        <StepActions onSaveAndExit={submit("exit")} pending={pending} pendingAction={intent} />
      </form>
    </VerifyStepCard>
  );
}
