"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";

import { FormField, PhoneInput, TextInput } from "@/components/auth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  IComplianceDocument,
  IDirector,
  IReviewNote,
  IUploadComplianceDocumentRequest,
  TComplianceDocumentType,
} from "@/interface";
import {
  directorsSchema,
  EASINGS,
  formatGhanaCardInput,
  ownershipTotal,
  PAYOUTS,
  type DirectorValues,
  type DirectorsValues,
} from "@/lib";
import { cn } from "@/lib/utils";

import { NO_NOTES, stepFieldMessages, type TStepIntent } from "./compliance-steps";
import { DocumentUpload } from "./document-upload";
import { StepActions, VerifyStepCard } from "./verify-step-card";

const GHANA_DIAL_CODE = "+233";
const GHANA_FLAG = "🇬🇭";
const FULL_OWNERSHIP = 100;

/** The backend's per-director field names, mapped onto the form's. */
const FIELD_NAMES: Record<string, keyof DirectorValues> = {
  full_name: "fullName",
  phone: "phone",
  role: "role",
  ownership_percent: "ownershipPercent",
  ghana_card_number: "ghanaCardNumber",
  ghana_card_front_document_id: "ghanaCardFrontDocumentId",
  ghana_card_back_document_id: "ghanaCardBackDocumentId",
};

/** `+233241234567` → `0241234567`, the way people type their number. */
function nationalPhone(e164: string): string {
  return e164.startsWith(GHANA_DIAL_CODE) ? `0${e164.slice(GHANA_DIAL_CODE.length)}` : e164;
}

/** `024 123 4567` → `+233241234567`. */
function e164Phone(national: string): string {
  return `${GHANA_DIAL_CODE}${national.replace(/\D/g, "").replace(/^0/, "")}`;
}

function toValues(director: IDirector): DirectorValues {
  return {
    id: director.id,
    fullName: director.full_name,
    phone: nationalPhone(director.phone),
    role: director.role,
    ownershipPercent: director.ownership_percent,
    ghanaCardNumber: director.ghana_card_number,
    ghanaCardFrontDocumentId: director.ghana_card_front_document_id ?? "",
    ghanaCardBackDocumentId: director.ghana_card_back_document_id ?? "",
  };
}

function blankDirector(ownershipPercent: number, role: DirectorValues["role"]): DirectorValues {
  return {
    id: crypto.randomUUID(),
    fullName: "",
    phone: "",
    role,
    ownershipPercent,
    ghanaCardNumber: "",
    ghanaCardFrontDocumentId: "",
    ghanaCardBackDocumentId: "",
  };
}

export interface DirectorsStepProps {
  initial: IDirector[];
  documents: IComplianceDocument[];
  notes?: IReviewNote[];
  serverErrors?: Record<string, string[]>;
  onUpload: (request: IUploadComplianceDocumentRequest) => Promise<IComplianceDocument>;
  onBack: () => void;
  onSubmit: (directors: IDirector[], intent: TStepIntent) => void;
  pending?: boolean;
  focusHeading?: boolean;
}

/** Step 3: everyone who owns or directs the business, each with their Ghana Card. */
export function DirectorsStep({
  initial,
  documents,
  notes = NO_NOTES,
  serverErrors,
  onUpload,
  onBack,
  onSubmit,
  pending,
  focusHeading,
}: DirectorsStepProps) {
  const reduceMotion = useReducedMotion();
  const [intent, setIntent] = useState<TStepIntent>("next");
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<DirectorsValues>({
    resolver: zodResolver(directorsSchema),
    defaultValues: {
      directors: initial.length > 0 ? initial.map(toValues) : [blankDirector(FULL_OWNERSHIP, "owner")],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "directors", keyName: "key" });
  const directors = useWatch({ control, name: "directors" }) ?? [];
  const total = ownershipTotal(directors);
  const overOwned = total > FULL_OWNERSHIP;

  useEffect(() => {
    for (const [field, message] of Object.entries(stepFieldMessages("directors", serverErrors, notes))) {
      const [index, name] = field.split(".");
      const formField = FIELD_NAMES[name ?? ""];
      if (formField && index !== undefined && /^\d+$/.test(index)) {
        setError(`directors.${Number(index)}.${formField}` as FieldPath<DirectorsValues>, { type: "server", message });
      }
    }
  }, [serverErrors, notes, setError]);

  const submit = (nextIntent: TStepIntent) =>
    handleSubmit((values) => {
      setIntent(nextIntent);
      onSubmit(
        values.directors.map((director) => ({
          id: director.id,
          full_name: director.fullName,
          phone: e164Phone(director.phone),
          role: director.role,
          ownership_percent: director.ownershipPercent,
          ghana_card_number: director.ghanaCardNumber,
          ghana_card_front_document_id: director.ghanaCardFrontDocumentId,
          ghana_card_back_document_id: director.ghanaCardBackDocumentId,
        })),
        nextIntent,
      );
    });

  const listError = errors.directors?.root?.message ?? errors.directors?.message;
  const uploadFor =
    (index: number, type: TComplianceDocumentType, field: "ghanaCardFrontDocumentId" | "ghanaCardBackDocumentId") =>
    async (file: File) => {
      const document = await onUpload({ type, file, director_id: directors[index]?.id ?? null });
      setValue(`directors.${index}.${field}`, document.id, { shouldValidate: true, shouldDirty: true });
      return document;
    };

  return (
    <VerifyStepCard
      eyebrow="Step 3 of 5"
      title="Directors & owners"
      description="Add everyone who owns 5% or more, and every director. Names must match their Ghana Card."
      notes={notes.filter((note) => note.step === "directors")}
      focusHeading={focusHeading}
    >
      <form noValidate onSubmit={submit("next")} className="flex flex-col gap-5">
        <ol className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {fields.map((field, index) => {
              const fieldErrors = errors.directors?.[index];
              const id = (name: string) => `director-${index}-${name}`;
              const cardField = register(`directors.${index}.ghanaCardNumber`);
              const frontId = directors[index]?.ghanaCardFrontDocumentId;
              const backId = directors[index]?.ghanaCardBackDocumentId;
              return (
                <motion.li
                  key={field.key}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, transform: "translateY(8px)" }}
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25, ease: EASINGS.easeOut }}
                  className="rounded-2xl bg-cream p-4 ring-1 ring-charcoal/5 sm:p-5"
                  aria-labelledby={id("title")}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 id={id("title")} className="font-display text-base font-bold text-charcoal">
                      {directors[index]?.fullName?.trim() || `Person ${index + 1}`}
                    </h3>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="pressable inline-flex size-9 items-center justify-center rounded-full text-stone outline-none hover:bg-alert-soft hover:text-alert-ink focus-visible:ring-4 focus-visible:ring-ember/30"
                        aria-label={`Remove ${directors[index]?.fullName?.trim() || `person ${index + 1}`}`}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <FormField
                      label="Full name"
                      htmlFor={id("name")}
                      error={fieldErrors?.fullName?.message}
                      className="sm:col-span-2"
                    >
                      <TextInput
                        id={id("name")}
                        autoComplete="off"
                        placeholder="Ama Serwaa Mensah"
                        invalid={!!fieldErrors?.fullName}
                        {...register(`directors.${index}.fullName`)}
                      />
                    </FormField>
                    <FormField label="Phone number" htmlFor={id("phone")} error={fieldErrors?.phone?.message}>
                      <PhoneInput
                        id={id("phone")}
                        dialCode={GHANA_DIAL_CODE}
                        flag={GHANA_FLAG}
                        autoComplete="off"
                        placeholder="24 123 4567"
                        invalid={!!fieldErrors?.phone}
                        {...register(`directors.${index}.phone`)}
                      />
                    </FormField>
                    <FormField label="Role" htmlFor={id("role")} error={fieldErrors?.role?.message}>
                      <Select
                        value={directors[index]?.role ?? "director"}
                        onValueChange={(val) => {
                          if (val) {
                            setValue(`directors.${index}.role`, val as (typeof PAYOUTS.DIRECTOR_ROLES)[number]["value"], {
                              shouldValidate: true,
                              shouldDirty: true,
                            });
                          }
                        }}
                      >
                        <SelectTrigger id={id("role")} className={cn(fieldErrors?.role && "border-alert-ink")}>
                          <SelectValue placeholder="Role" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYOUTS.DIRECTOR_ROLES.map((role) => (
                            <SelectItem key={role.value} value={role.value}>
                              {role.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormField>
                    <FormField
                      label="Ownership (%)"
                      htmlFor={id("ownership")}
                      error={fieldErrors?.ownershipPercent?.message}
                    >
                      <div className="relative">
                        <TextInput
                          id={id("ownership")}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={FULL_OWNERSHIP}
                          step={1}
                          invalid={!!fieldErrors?.ownershipPercent}
                          className="pr-9"
                          {...register(`directors.${index}.ownershipPercent`, { valueAsNumber: true })}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm font-semibold text-stone"
                        >
                          %
                        </span>
                      </div>
                    </FormField>
                    <FormField
                      label="Ghana Card number"
                      htmlFor={id("card")}
                      error={fieldErrors?.ghanaCardNumber?.message}
                    >
                      <TextInput
                        id={id("card")}
                        autoCapitalize="characters"
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={15}
                        placeholder="GHA-123456789-0"
                        invalid={!!fieldErrors?.ghanaCardNumber}
                        className="font-mono tracking-wide uppercase"
                        {...cardField}
                        onChange={(event) => {
                          event.target.value = formatGhanaCardInput(event.target.value);
                          void cardField.onChange(event);
                        }}
                      />
                    </FormField>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <DocumentUpload
                      id={id("card-front")}
                      label="Ghana Card, front"
                      document={documents.find((document) => document.id === frontId)}
                      error={fieldErrors?.ghanaCardFrontDocumentId?.message}
                      onUpload={uploadFor(index, "ghana_card_front", "ghanaCardFrontDocumentId")}
                    />
                    <DocumentUpload
                      id={id("card-back")}
                      label="Ghana Card, back"
                      document={documents.find((document) => document.id === backId)}
                      error={fieldErrors?.ghanaCardBackDocumentId?.message}
                      onUpload={uploadFor(index, "ghana_card_back", "ghanaCardBackDocumentId")}
                    />
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ol>

        {fields.length < PAYOUTS.MAX_DIRECTORS && (
          <button
            type="button"
            onClick={() => append(blankDirector(Math.max(0, FULL_OWNERSHIP - total), "director"))}
            className="pressable flex h-12 items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-charcoal/15 text-sm font-semibold text-charcoal outline-none hover:border-ember/50 hover:bg-ember-soft/50 focus-visible:ring-4 focus-visible:ring-ember/25"
          >
            <Plus className="size-4 text-ember" aria-hidden="true" />
            Add another person
          </button>
        )}

        <div className={cn("rounded-2xl p-4", overOwned ? "bg-alert-soft" : "bg-sand/70")}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className={cn("font-semibold", overOwned ? "text-alert-ink" : "text-charcoal")}>Total ownership</span>
            <span className={cn("font-display text-lg font-bold", overOwned ? "text-alert-ink" : "text-charcoal")}>
              {total}%
            </span>
          </div>
          <div
            role="meter"
            aria-label="Total ownership"
            aria-valuemin={0}
            aria-valuemax={FULL_OWNERSHIP}
            aria-valuenow={Math.min(total, FULL_OWNERSHIP)}
            aria-valuetext={`${total}%`}
            className="mt-2 h-2 overflow-hidden rounded-full bg-white"
          >
            <div
              className={cn("h-full rounded-full transition-[width] duration-300", overOwned ? "bg-alert-ink" : "bg-mint-ink")}
              style={{ width: `${Math.min(total, FULL_OWNERSHIP)}%` }}
            />
          </div>
          <p aria-live="polite" className={cn("mt-2 text-xs", overOwned || listError ? "text-alert-ink" : "text-stone")}>
            {listError ??
              (overOwned
                ? `That's ${total - FULL_OWNERSHIP}% too much. Shares can't add up to more than 100%.`
                : total < FULL_OWNERSHIP
                  ? "Fine if the rest is held by people under 5%."
                  : "Every share is accounted for.")}
          </p>
        </div>

        <StepActions onBack={onBack} onSaveAndExit={submit("exit")} pending={pending} pendingAction={intent} />
      </form>
    </VerifyStepCard>
  );
}
