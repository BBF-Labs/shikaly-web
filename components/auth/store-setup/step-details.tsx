"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Users } from "lucide-react";
import React from "react";
import { Controller, useWatch, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";

import { AuthHeading } from "@/components/auth/auth-heading";
import { FormField, TextInput } from "@/components/auth/form-field";
import { Checkbox } from "@/components/ui/checkbox";
import { PhoneInput } from "@/components/ui/phone-input";
import { Switch } from "@/components/ui/switch";
import type { ICountry } from "@/interface";
import { EASINGS, formatNational, STAFF_SIZES, type StoreSetupValues } from "@/lib";
import { cn } from "@/lib/utils";

export interface StoreSetupDetailsStepProps {
  register: UseFormRegister<StoreSetupValues>;
  control: Control<StoreSetupValues>;
  businessCode?: string;
  staffSize: string;
  onStaffSizeChange: (size: string) => void;
  currentCountryObj?: ICountry;
  countryCode: string;
  userEmail?: string | null;
  userPhone?: string | null;
  sameAsAccount: boolean;
  onToggleSameAsAccount: (checked: boolean) => void;
  onContactInputChange: () => void;
  isMain: boolean;
  onToggleIsMain: (val: boolean) => void;
  errors: FieldErrors<StoreSetupValues>;
}

export function StoreSetupDetailsStep({
  register,
  control,
  businessCode,
  staffSize,
  onStaffSizeChange,
  currentCountryObj,
  countryCode,
  userEmail,
  userPhone,
  sameAsAccount,
  onToggleSameAsAccount,
  onContactInputChange,
  isMain,
  onToggleIsMain,
  errors,
}: StoreSetupDetailsStepProps) {
  const reduceMotion = useReducedMotion();
  const [phone, email, branchName] = useWatch({ control, name: ["phone", "email", "mainBranchName"] });

  return (
    <section className="flex flex-1 flex-col gap-10">
      <AuthHeading
        title="Business details"
        description="Your business code, team size, primary contact, and first branch."
        descriptionClassName="max-w-xl"
        className="[&_h1]:text-[clamp(2rem,4vw,3.5rem)] [&_h1]:leading-[1.05]"
      />

      <div className="grid flex-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-2">
          <FormField label="Business code" htmlFor="bc-input" error={errors.businessCode?.message}>
            <TextInput
              id="bc-input"
              readOnly
              aria-readonly="true"
              invalid={!!errors.businessCode}
              className="bg-(--lp-surface) font-semibold uppercase tracking-wider"
              {...register("businessCode")}
            />
          </FormField>
          <p className="text-[17px] text-(--lp-muted)">
            We made this from your business name. It is permanent and appears on receipts
            {businessCode ? (
              <>
                {" "}
                as <span className="font-semibold text-(--lp-ink)">{businessCode.toUpperCase()}</span>
              </>
            ) : null}
            .
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[16px] font-medium text-(--lp-ink)">Staff size</span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Staff size">
            {STAFF_SIZES.map((option, index) => {
              const active = option.value === staffSize;
              return (
                <motion.button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onStaffSizeChange(option.value)}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASINGS.easeOut, delay: reduceMotion ? 0 : index * 0.04 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  className={cn(
                    "flex items-center gap-4 rounded-[1.25rem] p-4 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-(--lp-ink) focus-visible:ring-offset-2 focus-visible:ring-offset-(--lp-bg)",
                    active
                      ? "bg-(--lp-ember) text-(--lp-ember-ink)"
                      : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-full",
                      active ? "bg-(--lp-ember-ink) text-(--lp-ember)" : "bg-(--lp-raise) text-(--lp-ink)",
                    )}
                  >
                    <Users className="size-5" aria-hidden="true" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[18px] leading-tight font-semibold">{option.label}</span>
                    <span
                      className={cn(
                        "truncate text-[16px]",
                        active ? "text-(--lp-ember-ink)/80" : "text-(--lp-muted)",
                      )}
                    >
                      {option.hint}
                    </span>
                  </span>
                  {active && (
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--lp-ember-ink) text-(--lp-ember)">
                      <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[16px] font-medium text-(--lp-ink)">Store contact</span>
            {(userEmail || userPhone) && (
              <label className="flex cursor-pointer items-center gap-2 text-(--lp-muted) transition-colors select-none hover:text-(--lp-ink)">
                <Checkbox
                  checked={sameAsAccount}
                  onChange={(e) => onToggleSameAsAccount(e.target.checked)}
                  className="size-4"
                />
                <span className="text-[16px] font-medium">Same as account</span>
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Shop phone" htmlFor="phone-input" error={errors.phone?.message}>
              <Controller
                control={control}
                name="phone"
                render={({ field }) => (
                  <PhoneInput
                    id="phone-input"
                    region={countryCode}
                    invalid={!!errors.phone}
                    placeholder={formatNational(currentCountryObj?.phone_placeholder, countryCode)}
                    className="h-14 rounded-[0.75rem] bg-(--lp-surface) px-4 text-[18px] md:text-[18px]"
                    name={field.name}
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={(value) => {
                      field.onChange(value);
                      onContactInputChange();
                    }}
                  />
                )}
              />
            </FormField>

            <FormField label="Shop email" htmlFor="email-input" error={errors.email?.message}>
              <TextInput
                id="email-input"
                type="email"
                autoComplete="email"
                invalid={!!errors.email}
                placeholder="shop@example.com"
                {...register("email")}
                onChange={(e) => {
                  void register("email").onChange(e);
                  onContactInputChange();
                }}
              />
            </FormField>
          </div>
          <p className="text-[17px] text-(--lp-muted)">
            Used for checkout receipts, order updates, and branch alerts.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <FormField label="Main branch name" htmlFor="main-branch-input" action={
            <span className="flex items-center gap-3">
              <span className="text-[16px] font-medium text-(--lp-muted)">Set as main branch</span>
              <Switch label="Set as main branch" checked={isMain} onCheckedChange={onToggleIsMain} />
            </span>
          }>
            <TextInput
              id="main-branch-input"
              placeholder="e.g. Main Branch"
              {...register("mainBranchName")}
            />
          </FormField>
          <p className="text-[17px] text-(--lp-muted)">
            Your first branch is created as the designated Main Branch.
          </p>
        </div>
      </div>

      <aside aria-label="Receipt preview" className="flex flex-col gap-4 rounded-[1.25rem] bg-(--lp-surface) p-5 lg:p-7">
        <p className="text-[16px] font-medium text-(--lp-muted)">How customers will see your shop on a receipt</p>
        <div className="flex flex-1 flex-col gap-4 rounded-[1rem] bg-(--lp-bg) p-6">
          <div className="text-center">
            <p className="text-[22px] leading-tight font-semibold tracking-[-0.02em] text-(--lp-ink)">
              {branchName?.trim() || "Main Branch"}
            </p>
            {businessCode ? <p className="font-mono text-[16px] text-(--lp-muted)">{businessCode.toUpperCase()}</p> : null}
          </div>
          <dl className="flex flex-col gap-3 text-[17px]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-(--lp-muted)">Phone</dt>
              <dd className="font-mono font-medium text-(--lp-ink)">{formatNational(phone, countryCode) || "Not added yet"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-(--lp-muted)">Email</dt>
              <dd className="min-w-0 truncate font-medium text-(--lp-ink)">{email?.trim() || "Not added yet"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-(--lp-muted)">Team</dt>
              <dd className="font-medium text-(--lp-ink)">{STAFF_SIZES.find((option) => option.value === staffSize)?.label ?? "Not chosen"}</dd>
            </div>
          </dl>
          <p className="mt-auto text-center text-[16px] text-(--lp-muted)">Thank you for shopping with us</p>
        </div>
      </aside>
      </div>
    </section>
  );
}
