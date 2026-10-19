"use client";

import { Banknote, Check, Zap } from "lucide-react";
import React from "react";

import type { IPaymentMode, IPaymentProviderRef } from "@/interface";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

import { ProviderSwiper } from "./provider-swiper";

export interface StoreSetupPaymentStepProps {
  taxPricingMode: "inclusive" | "exclusive";
  onTaxPricingModeChange: (mode: "inclusive" | "exclusive") => void;
  vatRegistered: boolean;
  onVatRegisteredChange: (val: boolean) => void;
  currentStatutoryTax: string;
  paymentCollectionMode: "manual" | "integrated";
  onPaymentCollectionModeChange: (mode: "manual" | "integrated") => void;
  paymentProvider: string;
  onPaymentProviderChange: (provider: string) => void;
  paymentModes?: IPaymentMode[];
  paymentProviders?: IPaymentProviderRef[];
}

export function StoreSetupPaymentStep({
  taxPricingMode,
  onTaxPricingModeChange,
  vatRegistered,
  onVatRegisteredChange,
  currentStatutoryTax,
  paymentCollectionMode,
  onPaymentCollectionModeChange,
  paymentProvider,
  onPaymentProviderChange,
  paymentModes,
  paymentProviders,
}: StoreSetupPaymentStepProps) {
  const defaultModes = [
    {
      id: "manual",
      title: "Manual payments",
      desc: "Cash & personal till MoMo",
      badge: "Ready now",
      fee: "0% Shikaly fee",
      icon: Banknote,
    },
    {
      id: "integrated",
      title: "Automated gateway",
      desc: "Cards, USSD prompt & sweeps",
      badge: "GH₵5 / settlement",
      fee: "From 1.25%",
      icon: Zap,
    },
  ];

  const modesList =
    paymentModes && paymentModes.length > 0
      ? paymentModes.map((mode) => ({
          id: mode.id,
          title: mode.title,
          desc: mode.desc,
          badge: mode.badge,
          fee: mode.fee,
          icon: mode.id === "manual" ? Banknote : Zap,
        }))
      : defaultModes;

  return (
    <section>
      <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-[32px] tracking-tight text-[#10251b] mb-2 leading-tight">
        Tax &amp; payments
      </h1>
      <p className="text-sm sm:text-base text-[#6b7570] mb-6 leading-normal">
        Start selling with cash and MoMo now. Cards can come later.
      </p>

      <h3 className="font-bold text-sm sm:text-base text-[#10251b] mb-2.5">
        How are your shelf prices set?
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3.5" role="radiogroup" aria-label="Tax pricing mode">
        {[
          {
            value: "inclusive",
            title: "Tax inclusive",
            desc: "Shelf price already includes taxes.",
          },
          {
            value: "exclusive",
            title: "Tax exclusive",
            desc: "Taxes are added at checkout.",
          },
        ].map((opt) => {
          const isSelected = taxPricingMode === opt.value;
          return (
            <Button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              variant={isSelected ? "dark" : "outline"}
              onClick={() => onTaxPricingModeChange(opt.value as "inclusive" | "exclusive")}
              className={cn(
                "w-full text-left rounded-xl p-3 sm:p-3.5 h-auto border-[1.5px] flex items-center justify-between gap-3 whitespace-normal font-normal",
                isSelected
                  ? "bg-[#082a1a] text-white border-[#10251b]"
                  : "bg-white text-[#10251b] border-[#d9d5ce]"
              )}
            >
              <div>
                <b className="block font-bold text-sm leading-tight mb-0.5">{opt.title}</b>
                <p className={cn("text-xs leading-normal", isSelected ? "text-[#cfe0d6]" : "text-[#6b7570]")}>
                  {opt.desc}
                </p>
              </div>
              <span
                className={cn(
                  "size-4.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                  isSelected
                    ? "bg-[#f15a24] border-[#f15a24] text-white"
                    : "border-[#d9d5ce] text-transparent"
                )}
              >
                <Check className="w-3 h-3 stroke-3" />
              </span>
            </Button>
          );
        })}
      </div>

      <label className="flex items-center gap-2.5 text-xs sm:text-sm text-[#10251b] mb-6 cursor-pointer select-none">
        <Checkbox
          checked={vatRegistered}
          onChange={(e) => onVatRegisteredChange(e.target.checked)}
        />
        <span>We&apos;re VAT registered (enforces {currentStatutoryTax} on receipts)</span>
      </label>

      <h3 className="font-bold text-sm sm:text-base text-[#10251b] mb-2.5">
        How will you collect payments?
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3.5" role="radiogroup" aria-label="Payment collection mode">
        {modesList.map((mode) => {
          const isSelected = paymentCollectionMode === mode.id;
          const Icon = mode.icon;
          return (
            <Button
              key={mode.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              variant={isSelected ? "dark" : "outline"}
              onClick={() => onPaymentCollectionModeChange(mode.id as "manual" | "integrated")}
              className={cn(
                "w-full text-left rounded-xl p-3.5 h-auto border-[1.5px] flex flex-col justify-between gap-2.5 whitespace-normal font-normal",
                isSelected
                  ? "bg-[#082a1a] text-white border-[#10251b]"
                  : "bg-white text-[#10251b] border-[#d9d5ce]"
              )}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-7 rounded-lg grid place-items-center shrink-0",
                      isSelected ? "bg-white/10 text-white" : "bg-[#f1eee8] text-[#10251b]"
                    )}
                  >
                    <Icon className="size-4 stroke-2" />
                  </span>
                  <div>
                    <b className="font-bold text-sm leading-tight block">{mode.title}</b>
                    <span
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider",
                        isSelected ? "text-[#f15a24]" : "text-[#1d7a4c]"
                      )}
                    >
                      {mode.badge}
                    </span>
                  </div>
                </div>
                <span
                  className={cn(
                    "size-4.5 rounded-full border-[1.5px] grid place-items-center text-xs shrink-0 font-bold",
                    isSelected
                      ? "bg-[#f15a24] border-[#f15a24] text-white"
                      : "border-[#d9d5ce] text-transparent"
                  )}
                >
                  <Check className="w-3 h-3 stroke-3" />
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-current/10 w-full">
                <p className={cn("text-xs leading-normal", isSelected ? "text-[#cfe0d6]" : "text-[#6b7570]")}>
                  {mode.desc}
                </p>
                <span className="text-xs font-mono font-bold text-[#f15a24] shrink-0">
                  {mode.fee}
                </span>
              </div>
            </Button>
          );
        })}
      </div>

      {/* Manual Payment Summary */}
      {paymentCollectionMode === "manual" && (
        <div className="p-3.5 rounded-xl bg-[#f1eee8] border-[1.5px] border-[#d9d5ce] text-[#10251b] flex items-center gap-3">
          <span className="size-8 rounded-lg bg-white border border-[#d9d5ce] grid place-items-center shrink-0 text-[#10251b]">
            <Banknote className="size-4" />
          </span>
          <div className="text-xs">
            <p className="font-bold text-[#10251b] mb-0.5">Start selling immediately</p>
            <p className="text-[#6b7570] leading-normal">
              Record cash and counter MoMo with zero Shikaly fee. You can connect automated gateways anytime in store settings.
            </p>
          </div>
        </div>
      )}

      {/* Provider Swiper Cards when Integrated is active */}
      {paymentCollectionMode === "integrated" && (
        <ProviderSwiper
          selectedProvider={paymentProvider}
          onSelect={onPaymentProviderChange}
          providers={paymentProviders}
        />
      )}
    </section>
  );
}
