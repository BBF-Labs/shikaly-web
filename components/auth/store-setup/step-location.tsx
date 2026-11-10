"use client";

import { ArrowLeftRight, MapPin, Receipt } from "lucide-react";
import React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AuthHeading } from "@/components/auth/auth-heading";
import { FormField, TextInput } from "@/components/auth/form-field";
import type { ICountry, ICurrency } from "@/interface";
import { formatMoney, type getExchangeRateSummary, type StoreSetupValues } from "@/lib";

export interface StoreSetupLocationStepProps {
  register: UseFormRegister<StoreSetupValues>;
  availableCountries: ICountry[];
  availableRegionList: string[];
  availableCurrencies: ICurrency[];
  currentCountryObj?: ICountry;
  countryCode: string;
  selectedRegion?: string;
  selectedCurrency: string;
  currentStatutoryTax: string;
  fxSummary: ReturnType<typeof getExchangeRateSummary>;
  errors: FieldErrors<StoreSetupValues>;
  onCountrySelect: (code: string) => void;
  onRegionSelect?: (region: string) => void;
  onCurrencySelect?: (currency: string) => void;
}

export function StoreSetupLocationStep({
  register,
  availableCountries,
  availableRegionList,
  availableCurrencies,
  currentCountryObj,
  countryCode,
  selectedRegion,
  selectedCurrency,
  currentStatutoryTax,
  fxSummary,
  errors,
  onCountrySelect,
  onRegionSelect,
  onCurrencySelect,
}: StoreSetupLocationStepProps) {
  const triggerClass =
    "h-14 w-full rounded-[0.75rem] border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) px-4 text-[18px] text-(--lp-ink) shadow-none hover:bg-(--lp-raise) focus-visible:ring-2 focus-visible:ring-(--lp-ink)";

  return (
    <section className="flex flex-1 flex-col gap-10">
      <AuthHeading
        title="Where do you operate?"
        description="Detected from your connection. Change anything that looks off."
        descriptionClassName="max-w-xl"
        className="[&_h1]:text-[clamp(2rem,4vw,3.5rem)] [&_h1]:leading-[1.05]"
      />

      <div className="grid flex-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-8">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-(--lp-mint) px-4 py-1.5 text-[16px] font-medium text-(--lp-mint-ink)">
          <MapPin className="size-4" aria-hidden="true" />
          {currentCountryObj?.name ?? "Your country"} detected
        </span>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField label="Country" htmlFor="country-select" error={errors.countryCode?.message}>
            <Select value={countryCode} onValueChange={(val) => val && onCountrySelect(val)}>
              <SelectTrigger id="country-select" className={triggerClass}>
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                {availableCountries.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Region" htmlFor="region-select" error={errors.region?.message}>
            <Select value={selectedRegion} onValueChange={(val) => val && onRegionSelect?.(val)}>
              <SelectTrigger id="region-select" className={triggerClass}>
                <SelectValue placeholder="Select region" />
              </SelectTrigger>
              <SelectContent>
                {availableRegionList.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Operating currency" htmlFor="currency-select" error={errors.currency?.message}>
            <Select value={selectedCurrency} onValueChange={(val) => val && onCurrencySelect?.(val)}>
              <SelectTrigger id="currency-select" className={triggerClass}>
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                {availableCurrencies.map((c) => (
                  <SelectItem key={c.code} value={c.code}>
                    {c.symbol} · {c.code} — {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="City / town" htmlFor="city-input" error={errors.city?.message}>
            <TextInput
              id="city-input"
              invalid={!!errors.city}
              placeholder={currentCountryObj?.city_example ?? "e.g. your city or town"}
              {...register("city")}
            />
          </FormField>

          <FormField
            className="sm:col-span-2"
            label={
              currentCountryObj?.digital_address_pattern
                ? "Digital address / GhanaPost GPS (optional)"
                : "Store address (optional)"
            }
            htmlFor="digital-addr-input"
            error={errors.digitalAddress?.message}
          >
            <TextInput
              id="digital-addr-input"
              invalid={!!errors.digitalAddress}
              placeholder={currentCountryObj?.address_example ?? "e.g. street and area"}
              className={currentCountryObj?.digital_address_pattern ? "font-mono uppercase" : undefined}
              {...register("digitalAddress")}
            />
          </FormField>
        </div>

        </div>

        <div className="flex flex-col justify-between gap-8 rounded-[1.25rem] bg-(--lp-surface) p-5 lg:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center lg:flex-col lg:items-stretch">
            <div className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-(--lp-raise) text-(--lp-ink)">
                <Receipt className="size-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col">
                <span className="text-[16px] text-(--lp-muted)">Preview shelf price ({selectedCurrency})</span>
                <span className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-(--lp-ink)">
                  {formatMoney(2500, selectedCurrency)}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-0.5 rounded-[0.75rem] bg-(--lp-raise) px-4 py-3 sm:text-right lg:text-left">
              <span className="text-[16px] text-(--lp-muted)">Statutory tax defaults</span>
              <span className="text-[18px] font-semibold text-(--lp-ink)">{currentStatutoryTax}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-(--lp-raise) px-3 py-1 font-mono text-[16px] font-semibold text-(--lp-ink)">
                <ArrowLeftRight className="size-4" aria-hidden="true" />
                {fxSummary.rateBadge}
              </span>
              <span className="text-[17px] leading-snug text-(--lp-muted)">
                {fxSummary.isDomestic
                  ? `Native ${currentCountryObj?.currency ?? selectedCurrency} · Zero FX conversion fees on local cash & MoMo`
                  : `Settles locally in ${currentCountryObj?.currency ?? selectedCurrency} at mid-market benchmark`}
              </span>
            </div>
            <span className="w-fit shrink-0 rounded-full bg-(--lp-mint) px-3 py-1 text-[16px] font-medium text-(--lp-mint-ink)">
              {fxSummary.isDomestic ? "Domestic tender" : "Mid-market benchmark"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
