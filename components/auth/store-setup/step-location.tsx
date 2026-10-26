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
import { Input } from "@/components/ui/input";
import type { ICountry, ICurrency } from "@/interface";
import { formatMoney, type getExchangeRateSummary, type StoreSetupValues } from "@/lib";
import { cn } from "@/lib/utils";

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
  return (
    <section>
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-ink mb-2 leading-tight">
        Where do you operate?
      </h1>
      <p className="text-sm sm:text-base text-ink-3 mb-7 flex items-center gap-2 flex-wrap">
        <span>Detected from your connection.</span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-mint text-ok">
          <MapPin className="w-3.5 h-3.5" />
          <span>{currentCountryObj?.name ?? "Your country"} detected</span>
        </span>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-ink" htmlFor="country-select">
            Country
          </label>
          <Select
            value={countryCode}
            onValueChange={(val) => val && onCountrySelect(val)}
          >
            <SelectTrigger id="country-select">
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
          {errors.countryCode && (
            <p className="text-xs font-semibold text-danger">{errors.countryCode.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-ink" htmlFor="region-select">
            Region
          </label>
          <Select
            value={selectedRegion}
            onValueChange={(val) => val && onRegionSelect?.(val)}
          >
            <SelectTrigger id="region-select">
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
          {errors.region && (
            <p className="text-xs font-semibold text-danger">{errors.region.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-ink" htmlFor="currency-select">
            Operating currency
          </label>
          <Select
            value={selectedCurrency}
            onValueChange={(val) => val && onCurrencySelect?.(val)}
          >
            <SelectTrigger id="currency-select">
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
          {errors.currency && (
            <p className="text-xs font-semibold text-danger">{errors.currency.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-ink" htmlFor="city-input">
            City / town
          </label>
          <Input
            id="city-input"
            placeholder={currentCountryObj?.city_example ?? "e.g. your city or town"}
            {...register("city")}
          />
          {errors.city && (
            <p className="text-xs font-semibold text-danger">{errors.city.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label className="text-xs font-bold text-ink" htmlFor="digital-addr-input">
            {currentCountryObj?.digital_address_pattern
              ? "Digital address / GhanaPost GPS (optional)"
              : "Store address (optional)"}
          </label>
          <Input
            id="digital-addr-input"
            placeholder={currentCountryObj?.address_example ?? "e.g. street and area"}
            className={currentCountryObj?.digital_address_pattern ? "font-mono uppercase" : undefined}
            {...register("digitalAddress")}
          />
          {errors.digitalAddress && (
            <p className="text-xs font-semibold text-danger">{errors.digitalAddress.message}</p>
          )}
        </div>
      </div>

      {/* Operative VAT & Price Card */}
      <div className="rounded-xl sm:rounded-2xl bg-[#082a1a] text-white border border-border  p-4 sm:p-5 mt-5 flex flex-col gap-4">
        {/* Top Row: Shelf Price on left, Statutory Tax on right */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="size-10 sm:size-11 rounded-xl bg-accent text-white grid place-items-center shrink-0">
              <Receipt className="w-5 h-5 stroke-2" />
            </span>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[#cfe0d6] text-xs font-medium">Preview shelf price</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white border border-white/20">
                  {selectedCurrency}
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight">
                {formatMoney(2500, selectedCurrency)}
              </div>
            </div>
          </div>

          {/* Statutory Tax Box */}
          <div className="bg-black/30 border border-white/10 rounded-xl px-3.5 py-2.5 flex flex-col gap-1 sm:min-w-52.5 sm:text-right">
            <div className="flex sm:justify-end items-center gap-2">
              <span className="text-[11px] font-medium text-[#cfe0d6]">
                Statutory tax defaults
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-accent/20 text-accent border border-accent/30">
                {selectedCurrency}
              </span>
            </div>
            <div className="font-bold text-sm sm:text-base text-white tracking-tight">
              {currentStatutoryTax}
            </div>
          </div>
        </div>

        {/* Bottom Section: Dedicated Exchange Rate and Settlement guidance */}
        <div className="pt-3.5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-xs bg-black/30 border border-white/15 text-white px-2.5 py-1 rounded-lg shrink-0">
              <ArrowLeftRight className="size-3 text-accent" />
              {fxSummary.rateBadge}
            </span>
            <span className="text-[#cfe0d6] leading-normal">
              {fxSummary.isDomestic
                ? `Native ${currentCountryObj?.currency ?? selectedCurrency} · Zero FX conversion fees on local cash & MoMo`
                : `Settles locally in ${currentCountryObj?.currency ?? selectedCurrency} at mid-market benchmark`}
            </span>
          </div>

          <span className="text-[10px] font-bold uppercase tracking-wider text-accent shrink-0 self-start sm:self-auto">
            {fxSummary.isDomestic ? "Domestic tender" : "Mid-market benchmark"}
          </span>
        </div>
      </div>
    </section>
  );
}
