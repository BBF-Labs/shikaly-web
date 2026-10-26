"use client";

import { Check, Users } from "lucide-react";
import React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { ICountry } from "@/interface";
import { PHONE_RULES, STAFF_SIZES, type StoreSetupValues } from "@/lib";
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
  const phoneRule = PHONE_RULES[countryCode];

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-ink mb-2 leading-tight">
          Business details
        </h1>
        <p className="text-sm sm:text-base text-ink-3 leading-normal">
          Your business code, team size, primary contact, and first branch.
        </p>
      </div>

      {/* Business code */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-ink" htmlFor="bc-input">
          Business code
        </label>
        <div className="flex rounded-xl border border-border bg-card transition-all focus-within:border-border focus-within: overflow-hidden">
          <span className="inline-flex items-center px-3.5 bg-[#f4efe6] border-r border-border font-mono text-xs font-bold text-ink select-none tracking-wider">
            SHKLY-
          </span>
          <Input
            id="bc-input"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            placeholder={businessCode || "STORECODE"}
            className="w-full border-none shadow-none focus-visible:shadow-none bg-transparent px-3.5 py-2.5 text-sm font-mono uppercase font-bold text-ink"
            {...register("businessCode", {
              setValueAs: (v: string) => v.toUpperCase().replace(/^SHKLY-?/i, "").replace(/[^A-Z0-9-]/g, ""),
            })}
          />
        </div>
        <p className="text-[11px] sm:text-xs text-ink-3">
          Permanent code for receipts &amp; cashier login: <span className="font-mono font-bold text-ink">SHKLY-{(businessCode?.replace(/^SHKLY-?/i, "") || "STORECODE").toUpperCase()}</span>
        </p>
        {errors.businessCode && (
          <p className="text-xs font-semibold text-danger">{errors.businessCode.message}</p>
        )}
      </div>

      {/* Staff size selection cards */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-ink">
          Staff size
        </span>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Staff size">
          {STAFF_SIZES.map((option) => {
            const active = option.value === staffSize;
            return (
              <Button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                variant={active ? "dark" : "outline"}
                onClick={() => onStaffSizeChange(option.value)}
                className={cn(
                  "flex items-center gap-2.5 sm:gap-3 rounded-xl p-3 sm:p-3.5 h-auto text-left border whitespace-normal font-normal",
                  active
                    ? "bg-[#082a1a] text-white border-border"
                    : "bg-card text-ink border-border"
                )}
              >
                <div
                  className={cn(
                    "size-8 sm:size-9 shrink-0 rounded-xl flex items-center justify-center transition-colors",
                    active ? "bg-accent text-white" : "bg-bg-2 text-ink"
                  )}
                >
                  <Users className="size-4 stroke-2" aria-hidden="true" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center justify-between gap-1 w-full">
                    <span
                      className={cn(
                        "text-xs sm:text-sm font-bold leading-tight",
                        active ? "text-white" : "text-ink"
                      )}
                    >
                      {option.label}
                    </span>
                    <span
                      className={cn(
                        "size-4 sm:size-4.5 rounded-full border grid place-items-center text-xs shrink-0 font-bold transition-all",
                        active
                          ? "bg-accent border-accent text-white"
                          : "border-border text-transparent"
                      )}
                    >
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-3" />
                    </span>
                  </div>
                  <p
                    className={cn(
                      "text-[11px] sm:text-xs leading-tight truncate mt-0.5",
                      active ? "text-[#cfe0d6]" : "text-ink-3"
                    )}
                  >
                    {option.hint}
                  </p>
                </div>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Store contact: Phone & Email with Same as account toggle */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-ink">
            Store contact
          </span>
          {(userEmail || userPhone) && (
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-ink-3 hover:text-ink transition-colors">
              <Checkbox
                checked={sameAsAccount}
                onChange={(e) => onToggleSameAsAccount(e.target.checked)}
                className="size-3.5"
              />
              <span className="text-xs font-medium">Same as account</span>
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-ink" htmlFor="phone-input">
              Shop phone
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-1.5 border-r border-border pr-2.5 pl-3 text-xs sm:text-sm font-semibold text-ink"
              >
                {currentCountryObj?.flag && <span className="text-sm leading-none">{currentCountryObj.flag}</span>}
                <span>{currentCountryObj?.dial_code ?? ""}</span>
              </span>
              <Input
                id="phone-input"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder={
                  currentCountryObj?.phone_placeholder
                    ? currentCountryObj.phone_placeholder.replace(currentCountryObj.dial_code || "", "").trim()
                    : (phoneRule?.example ?? "")
                }
                className={cn(
                  "w-full bg-card",
                  currentCountryObj?.flag ? "pl-22 sm:pl-23" : "pl-16 sm:pl-18"
                )}
                {...register("phone")}
                onChange={(e) => {
                  void register("phone").onChange(e);
                  onContactInputChange();
                }}
              />
            </div>
            {errors.phone && (
              <p className="text-xs font-semibold text-danger">{errors.phone.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-ink" htmlFor="email-input">
              Shop email
            </label>
            <Input
              id="email-input"
              type="email"
              autoComplete="email"
              placeholder="shop@example.com"
              className="w-full bg-card"
              {...register("email")}
              onChange={(e) => {
                void register("email").onChange(e);
                onContactInputChange();
              }}
            />
            {errors.email && (
              <p className="text-xs font-semibold text-danger">{errors.email.message}</p>
            )}
          </div>
        </div>
        <p className="text-[11px] sm:text-xs text-ink-3">
          Used for checkout receipts, order updates, and branch alerts.
        </p>
      </div>

      {/* Main branch details */}
      <div className="flex flex-col gap-1.5 pt-1">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-ink" htmlFor="main-branch-input">
            Main branch name
          </label>
          <button
            type="button"
            role="switch"
            aria-checked={isMain}
            onClick={() => onToggleIsMain(!isMain)}
            className="flex items-center gap-2 group cursor-pointer"
          >
            <span className="text-xs font-medium text-ink-3 group-hover:text-ink transition-colors">
              Set as main branch
            </span>
            <span
              className={cn(
                "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                isMain ? "bg-[#10251b]" : "bg-[#d9d5ce]"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none inline-block size-4 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out",
                  isMain ? "translate-x-4" : "translate-x-0"
                )}
              />
            </span>
          </button>
        </div>
        <Input
          id="main-branch-input"
          className="w-full bg-card"
          placeholder="e.g. Main Branch"
          {...register("mainBranchName")}
        />
        <p className="text-[11px] sm:text-xs text-ink-3">
          Your first branch is created as the designated Main Branch.
        </p>
      </div>
    </section>
  );
}
