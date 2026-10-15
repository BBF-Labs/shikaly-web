"use client";

import { Check, Users } from "lucide-react";
import React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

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
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-[#10251b] mb-2 leading-tight">
          Business details
        </h1>
        <p className="text-sm sm:text-base text-[#6b7570] leading-normal">
          Your business code, team size, primary contact, and first branch.
        </p>
      </div>

      {/* Business code */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-[#10251b]" htmlFor="bc-input">
          Business code
        </label>
        <div className="flex rounded-xl border-[1.5px] border-[#d9d5ce] bg-white transition-all focus-within:border-[#10251b] focus-within:shadow-[3px_3px_0_#10251b] overflow-hidden">
          <span className="inline-flex items-center px-3.5 bg-[#f4efe6] border-r border-[#d9d5ce] font-mono text-xs font-bold text-[#10251b] select-none tracking-wider">
            SHKLY-
          </span>
          <input
            id="bc-input"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            placeholder="MEDPLUS"
            className="w-full bg-transparent px-3.5 py-2.5 text-sm font-mono uppercase font-bold text-[#10251b] outline-none"
            {...register("businessCode", {
              setValueAs: (v: string) => v.toUpperCase().replace(/^SHKLY-?/i, "").replace(/[^A-Z0-9-]/g, ""),
            })}
          />
        </div>
        <p className="text-[11px] sm:text-xs text-[#6b7570]">
          Permanent code for receipts &amp; cashier login: <span className="font-mono font-bold text-[#10251b]">SHKLY-{(businessCode?.replace(/^SHKLY-?/i, "") || "MEDPLUS").toUpperCase()}</span>
        </p>
        {errors.businessCode && (
          <p className="text-xs font-semibold text-[#c0392b]">{errors.businessCode.message}</p>
        )}
      </div>

      {/* Staff size selection cards */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-[#10251b]">
          Staff size
        </span>
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Staff size">
          {STAFF_SIZES.map((option) => {
            const active = option.value === staffSize;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onStaffSizeChange(option.value)}
                className={cn(
                  "flex items-center gap-2.5 sm:gap-3 rounded-xl p-3 sm:p-3.5 text-left border-[1.5px] outline-none transition-all cursor-pointer",
                  active
                    ? "bg-[#082a1a] text-white border-[#10251b] shadow-[4px_4px_0_#f15a24]"
                    : "bg-white text-[#10251b] border-[#d9d5ce] hover:border-[#10251b]"
                )}
              >
                <div
                  className={cn(
                    "size-8 sm:size-9 shrink-0 rounded-xl flex items-center justify-center transition-colors",
                    active ? "bg-[#f15a24] text-white" : "bg-[#f1eee8] text-[#10251b]"
                  )}
                >
                  <Users className="size-4 stroke-[2]" aria-hidden="true" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={cn(
                        "text-xs sm:text-sm font-bold leading-tight",
                        active ? "text-white" : "text-[#10251b]"
                      )}
                    >
                      {option.label}
                    </span>
                    <span
                      className={cn(
                        "size-4 sm:size-4.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold transition-all",
                        active
                          ? "bg-[#f15a24] border-[#f15a24] text-white"
                          : "border-[#d9d5ce] text-transparent"
                      )}
                    >
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
                    </span>
                  </div>
                  <p
                    className={cn(
                      "text-[11px] sm:text-xs leading-tight truncate mt-0.5",
                      active ? "text-[#cfe0d6]" : "text-[#6b7570]"
                    )}
                  >
                    {option.hint}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Store contact: Phone & Email with Same as account toggle */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#10251b]">
            Store contact
          </span>
          {(userEmail || userPhone) && (
            <label className="flex items-center gap-1.5 cursor-pointer select-none text-[#6b7570] hover:text-[#10251b] transition-colors">
              <input
                type="checkbox"
                checked={sameAsAccount}
                onChange={(e) => onToggleSameAsAccount(e.target.checked)}
                className="size-3.5 rounded border-[#d9d5ce] accent-[#f15a24]"
              />
              <span className="text-xs font-medium">Same as account</span>
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#10251b]" htmlFor="phone-input">
              Shop phone
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-1.5 border-r border-[#d9d5ce] pr-2.5 pl-3 text-xs sm:text-sm font-semibold text-[#10251b]"
              >
                {currentCountryObj?.flag && <span className="text-sm leading-none">{currentCountryObj.flag}</span>}
                <span>{currentCountryObj?.dial_code ?? "+233"}</span>
              </span>
              <input
                id="phone-input"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder={phoneRule?.example ?? "24 123 4567"}
                className={cn(
                  "w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl py-2.5 pr-3 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]",
                  currentCountryObj?.flag ? "pl-[5.5rem] sm:pl-[5.75rem]" : "pl-16 sm:pl-[4.5rem]"
                )}
                {...register("phone")}
                onChange={(e) => {
                  void register("phone").onChange(e);
                  onContactInputChange();
                }}
              />
            </div>
            {errors.phone && (
              <p className="text-xs font-semibold text-[#c0392b]">{errors.phone.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-[#10251b]" htmlFor="email-input">
              Shop email
            </label>
            <input
              id="email-input"
              type="email"
              autoComplete="email"
              placeholder="shop@example.com"
              className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
              {...register("email")}
              onChange={(e) => {
                void register("email").onChange(e);
                onContactInputChange();
              }}
            />
            {errors.email && (
              <p className="text-xs font-semibold text-[#c0392b]">{errors.email.message}</p>
            )}
          </div>
        </div>
        <p className="text-[11px] sm:text-xs text-[#6b7570]">
          Used for checkout receipts, order updates, and branch alerts.
        </p>
      </div>

      {/* Main branch details */}
      <div className="flex flex-col gap-1.5 pt-1">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#10251b]" htmlFor="main-branch-input">
            Main branch name
          </label>
          <button
            type="button"
            role="switch"
            aria-checked={isMain}
            onClick={() => onToggleIsMain(!isMain)}
            className="flex items-center gap-2 group cursor-pointer"
          >
            <span className="text-xs font-medium text-[#6b7570] group-hover:text-[#10251b] transition-colors">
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
                  "pointer-events-none inline-block size-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                  isMain ? "translate-x-4" : "translate-x-0"
                )}
              />
            </span>
          </button>
        </div>
        <input
          id="main-branch-input"
          className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
          placeholder="e.g. Osu Main Branch"
          {...register("mainBranchName")}
        />
        <p className="text-[11px] sm:text-xs text-[#6b7570]">
          Your first branch is created as the designated Main Branch.
        </p>
      </div>
    </section>
  );
}
