"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField, TextInput } from "@/components/auth";
import type { IReviewNote, ITaxDetails } from "@/interface";
import { EASINGS, taxDetailsSchema, type TaxDetailsValues } from "@/lib";
import { cn } from "@/lib/utils";

import { NO_NOTES, stepFieldMessages, type TStepIntent } from "./compliance-steps";
import { StepActions, VerifyStepCard } from "./verify-step-card";

const FIELD_NAMES: Record<string, keyof TaxDetailsValues> = {
  tin: "tin",
  vat_registered: "vatRegistered",
  vat_number: "vatNumber",
};

const VAT_OPTIONS: { value: boolean; label: string }[] = [
  { value: false, label: "No" },
  { value: true, label: "Yes" },
];

export interface TaxStepProps {
  initial: ITaxDetails | null;
  notes?: IReviewNote[];
  serverErrors?: Record<string, string[]>;
  onBack: () => void;
  onSubmit: (body: ITaxDetails, intent: TStepIntent) => void;
  pending?: boolean;
  focusHeading?: boolean;
}

/** Step 2: the TIN, and the VAT number when the business is VAT-registered. */
export function TaxStep({ initial, notes = NO_NOTES, serverErrors, onBack, onSubmit, pending, focusHeading }: TaxStepProps) {
  const reduceMotion = useReducedMotion();
  const [intent, setIntent] = useState<TStepIntent>("next");
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<TaxDetailsValues>({
    resolver: zodResolver(taxDetailsSchema),
    defaultValues: {
      tin: initial?.tin ?? "",
      vatRegistered: initial?.vat_registered ?? false,
      vatNumber: initial?.vat_number ?? "",
    },
  });
  const vatRegistered = useWatch({ control, name: "vatRegistered" });

  useEffect(() => {
    for (const [field, message] of Object.entries(stepFieldMessages("tax", serverErrors, notes))) {
      const name = FIELD_NAMES[field];
      if (name) setError(name, { type: "server", message });
    }
  }, [serverErrors, notes, setError]);

  const submit = (nextIntent: TStepIntent) =>
    handleSubmit((values) => {
      setIntent(nextIntent);
      onSubmit(
        {
          tin: values.tin,
          vat_registered: values.vatRegistered,
          vat_number: values.vatRegistered ? values.vatNumber : null,
        },
        nextIntent,
      );
    });

  return (
    <VerifyStepCard
      eyebrow="Step 2 of 4"
      title="Tax details"
      description="Your tax ID (TIN) and VAT number. Sole proprietors can use their Ghana Card number as their TIN."
      notes={notes.filter((note) => note.step === "tax")}
      focusHeading={focusHeading}
    >
      <form noValidate onSubmit={submit("next")} className="flex flex-col gap-6">
        <FormField label="Taxpayer Identification Number (TIN)" htmlFor="tin" error={errors.tin?.message}>
          <TextInput
            id="tin"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={15}
            placeholder="C0012345678"
            invalid={!!errors.tin}
            className="font-mono tracking-wide uppercase"
            {...register("tin")}
          />
        </FormField>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-xs font-semibold text-charcoal sm:text-sm">Is the business registered for VAT?</legend>
          <div role="radiogroup" aria-label="VAT registered" className="inline-flex w-full rounded-full bg-sand p-1 sm:w-72">
            {VAT_OPTIONS.map((option) => {
              const active = vatRegistered === option.value;
              return (
                <button
                  key={option.label}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setValue("vatRegistered", option.value, { shouldDirty: true })}
                  className={cn(
                    "pressable h-10 flex-1 rounded-full text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ember",
                    active ? "bg-white text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.08)]" : "text-stone hover:text-charcoal",
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-stone">
            Businesses with yearly sales above the tax authority threshold must register. You can add it later.
          </p>
        </fieldset>

        <AnimatePresence initial={false}>
          {vatRegistered && (
            <motion.div
              key="vat-number"
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: EASINGS.easeOut }}
              className="overflow-hidden"
            >
              <FormField label="VAT number" htmlFor="vatNumber" error={errors.vatNumber?.message} className="p-0.5">
                <TextInput
                  id="vatNumber"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={15}
                  placeholder="C0012345678"
                  invalid={!!errors.vatNumber}
                  className="font-mono tracking-wide uppercase"
                  {...register("vatNumber")}
                />
              </FormField>
            </motion.div>
          )}
        </AnimatePresence>

        <StepActions onBack={onBack} onSaveAndExit={submit("exit")} pending={pending} pendingAction={intent} />
      </form>
    </VerifyStepCard>
  );
}
