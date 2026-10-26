"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Users } from "lucide-react";
import React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { AuthHeading } from "@/components/auth/auth-heading";
import { FormField, TextInput } from "@/components/auth/form-field";
import { Checkbox } from "@/components/ui/checkbox";
import type { ICountry } from "@/interface";
import { EASINGS, PHONE_RULES, STAFF_SIZES, type StoreSetupValues } from "@/lib";
import { cn } from "@/lib/utils";

export interface StoreSetupDetailsStepProps {
  register: UseFormRegister<StoreSetupValues>;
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
  const phoneRule = PHONE_RULES[countryCode];

  return (
    <section className="flex flex-col gap-10">
      <AuthHeading
        title="Business details"
        description="Your business code, team size, primary contact, and first branch."
        descriptionClassName="max-w-xl"
        className="[&_h1]:text-[clamp(2rem,4vw,3.5rem)] [&_h1]:leading-[1.05]"
      />

      <div className="flex max-w-2xl flex-col gap-10">
        <div className="flex flex-col gap-2">
          <FormField label="Business code" htmlFor="bc-input" error={errors.businessCode?.message}>
            <div className="flex">
              <span className="inline-flex h-14 items-center rounded-l-[0.75rem] bg-(--lp-raise) px-4 text-[18px] font-semibold tracking-wider text-(--lp-ink) select-none">
                SHKLY-
              </span>
              <TextInput
                id="bc-input"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                maxLength={20}
                invalid={!!errors.businessCode}
                placeholder={businessCode || "STORECODE"}
                className="rounded-l-none font-semibold uppercase"
                {...register("businessCode", {
                  setValueAs: (v: string) => v.toUpperCase().replace(/^SHKLY-?/i, "").replace(/[^A-Z0-9-]/g, ""),
                })}
              />
            </div>
          </FormField>
          <p className="text-[17px] text-(--lp-muted)">
            Permanent code for receipts &amp; cashier login:{" "}
            <span className="font-semibold text-(--lp-ink)">
              SHKLY-{(businessCode?.replace(/^SHKLY-?/i, "") || "STORECODE").toUpperCase()}
            </span>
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
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-2 pl-4 text-[18px] font-semibold text-(--lp-ink)"
                >
                  {currentCountryObj?.flag && <span className="leading-none">{currentCountryObj.flag}</span>}
                  <span>{currentCountryObj?.dial_code ?? ""}</span>
                </span>
                <TextInput
                  id="phone-input"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  invalid={!!errors.phone}
                  placeholder={
                    currentCountryObj?.phone_placeholder
                      ? currentCountryObj.phone_placeholder.replace(currentCountryObj.dial_code || "", "").trim()
                      : (phoneRule?.example ?? "")
                  }
                  className={currentCountryObj?.flag ? "pl-28" : "pl-20"}
                  {...register("phone")}
                  onChange={(e) => {
                    void register("phone").onChange(e);
                    onContactInputChange();
                  }}
                />
              </div>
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
            <button
              type="button"
              role="switch"
              aria-checked={isMain}
              onClick={() => onToggleIsMain(!isMain)}
              className="group flex cursor-pointer items-center gap-3 outline-none"
            >
              <span className="text-[16px] font-medium text-(--lp-muted) transition-colors group-hover:text-(--lp-ink)">
                Set as main branch
              </span>
              <span
                className={cn(
                  "relative inline-flex h-7 w-12 shrink-0 rounded-full transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-(--lp-ink)",
                  isMain ? "bg-(--lp-ember)" : "bg-(--lp-raise)",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-1 left-1 size-5 rounded-full transition-transform duration-200",
                    isMain ? "translate-x-5 bg-(--lp-ember-ink)" : "translate-x-0 bg-(--lp-muted)",
                  )}
                />
              </span>
            </button>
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
    </section>
  );
}
