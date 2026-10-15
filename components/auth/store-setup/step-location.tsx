"use client";

import { ArrowLeftRight, ChevronDown, MapPin, Receipt } from "lucide-react";
import React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { ICountry, ICurrency } from "@/interface";
import { CURRENCY_SYMBOLS, type getExchangeRateSummary, type StoreSetupValues } from "@/lib";

import { CITY_EXAMPLES, COUNTRY_META } from "./constants";

export interface StoreSetupLocationStepProps {
  register: UseFormRegister<StoreSetupValues>;
  availableCountries: ICountry[];
  availableRegionList: string[];
  availableCurrencies: ICurrency[];
  currentCountryObj?: ICountry;
  countryCode: string;
  selectedCurrency: string;
  currentStatutoryTax: string;
  fxSummary: ReturnType<typeof getExchangeRateSummary>;
  errors: FieldErrors<StoreSetupValues>;
  onCountrySelect: (code: string) => void;
}

export function StoreSetupLocationStep({
  register,
  availableCountries,
  availableRegionList,
  availableCurrencies,
  currentCountryObj,
  countryCode,
  selectedCurrency,
  currentStatutoryTax,
  fxSummary,
  errors,
  onCountrySelect,
}: StoreSetupLocationStepProps) {
  return (
    <section>
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-[#10251b] mb-2 leading-tight">
        Where do you operate?
      </h1>
      <p className="text-sm sm:text-base text-[#6b7570] mb-7 flex items-center gap-2 flex-wrap">
        <span>Detected from your connection.</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#d9f2e3] text-[#1d7a4c]">
          <MapPin className="w-3.5 h-3.5" />
          <span>{currentCountryObj?.name ?? "Ghana"} detected</span>
        </span>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#10251b]" htmlFor="country-select">
            Country
          </label>
          <div className="relative">
            <select
              id="country-select"
              className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b] appearance-none"
              {...register("countryCode")}
              onChange={(e) => onCountrySelect(e.target.value)}
            >
              {availableCountries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6b7570] pointer-events-none" />
          </div>
          {errors.countryCode && (
            <p className="text-xs font-semibold text-[#c0392b]">{errors.countryCode.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#10251b]" htmlFor="region-select">
            Region
          </label>
          <div className="relative">
            <select
              id="region-select"
              className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b] appearance-none"
              {...register("region")}
            >
              {availableRegionList.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6b7570] pointer-events-none" />
          </div>
          {errors.region && (
            <p className="text-xs font-semibold text-[#c0392b]">{errors.region.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#10251b]" htmlFor="currency-select">
            Operating currency
          </label>
          <div className="relative">
            <select
              id="currency-select"
              className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b] appearance-none"
              {...register("currency")}
            >
              {availableCurrencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} · {c.code} — {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6b7570] pointer-events-none" />
          </div>
          {errors.currency && (
            <p className="text-xs font-semibold text-[#c0392b]">{errors.currency.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#10251b]" htmlFor="city-input">
            City / town
          </label>
          <input
            id="city-input"
            placeholder={CITY_EXAMPLES[countryCode] ?? "e.g. Accra"}
            className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
            {...register("city")}
          />
          {errors.city && (
            <p className="text-xs font-semibold text-[#c0392b]">{errors.city.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label className="text-xs font-bold text-[#10251b]" htmlFor="digital-addr-input">
            {currentCountryObj?.digital_address_pattern ? "Digital address (optional)" : "Store address (optional)"}
          </label>
          <input
            id="digital-addr-input"
            placeholder={currentCountryObj?.digital_address_pattern ? "GA-123-4567" : "e.g. 12 Main St"}
            className="w-full bg-white border-[1.5px] border-[#d9d5ce] rounded-xl px-3.5 py-2.5 text-sm font-mono uppercase text-[#10251b] outline-none transition-all focus:border-[#10251b] focus:shadow-[3px_3px_0_#10251b]"
            {...register("digitalAddress")}
          />
          {errors.digitalAddress && (
            <p className="text-xs font-semibold text-[#c0392b]">{errors.digitalAddress.message}</p>
          )}
        </div>
      </div>

      {/* Operative VAT & Price Card */}
      <div className="rounded-xl sm:rounded-2xl bg-[#082a1a] text-white border-[1.5px] border-[#10251b] shadow-[4px_4px_0_#f15a24] p-4 sm:p-5 mt-5 flex flex-col gap-4">
        {/* Top Row: Shelf Price on left, Statutory Tax on right */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="size-10 sm:size-11 rounded-xl bg-[#f15a24] text-white grid place-items-center shrink-0">
              <Receipt className="w-5 h-5 stroke-[2]" />
            </span>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[#cfe0d6] text-xs font-medium">Preview shelf price</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white border border-white/20">
                  {selectedCurrency}
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
                {CURRENCY_SYMBOLS[selectedCurrency] ?? selectedCurrency} 25.00
              </div>
            </div>
          </div>

          {/* Statutory Tax Box */}
          <div className="bg-black/30 border border-white/10 rounded-xl px-3.5 py-2.5 flex flex-col gap-1 sm:min-w-[210px] sm:text-right">
            <div className="flex sm:justify-end items-center gap-2">
              <span className="text-[11px] font-medium text-[#cfe0d6]">
                Statutory tax defaults
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#f15a24]/20 text-[#f15a24] border border-[#f15a24]/30">
                {selectedCurrency}
              </span>
            </div>
            <div className="font-bold text-sm sm:text-base text-white tracking-tight">
              {currentStatutoryTax}
            </div>
          </div>
        </div>

        {/* Bottom Section: Dedicated Exchange Rate and Settlement guidance with GH₵5 note */}
        <div className="pt-3.5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-xs bg-black/30 border border-white/15 text-white px-2.5 py-1 rounded-lg shrink-0">
              <ArrowLeftRight className="size-3 text-[#f15a24]" />
              {fxSummary.rateBadge}
            </span>
            <span className="text-[#cfe0d6] leading-normal">
              {fxSummary.isDomestic
                ? `Native ${currentCountryObj?.currency ?? "GHS"} · Zero FX conversion fees on local cash & MoMo`
                : `Settles locally in ${currentCountryObj?.currency ?? "GHS"} at mid-market benchmark`}
            </span>
          </div>

          <span className="text-[10px] font-bold uppercase tracking-wider text-[#f15a24] shrink-0 self-start sm:self-auto">
            {fxSummary.isDomestic ? "Domestic tender" : "Mid-market benchmark"}
          </span>
        </div>
      </div>
    </section>
  );
}
