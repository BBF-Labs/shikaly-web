"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Banknote, Check, Zap } from "lucide-react";
import React from "react";

import type { IPaymentMode, IPaymentProviderRef } from "@/interface";
import { AuthHeading } from "@/components/auth/auth-heading";
import { EASINGS } from "@/lib";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

import { ProviderSwiper } from "./provider-swiper";

export interface StoreSetupPaymentStepProps {
  taxPricingMode: "inclusive" | "exclusive";
  onTaxPricingModeChange: (mode: "inclusive" | "exclusive") => void;
  vatRegistered: boolean;
  onVatRegisteredChange: (val: boolean) => void;
  currentStatutoryTax: string;
  paymentCollectionMode: "manual_only" | "integrated";
  onPaymentCollectionModeChange: (mode: "manual_only" | "integrated") => void;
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
  const reduceMotion = useReducedMotion();
  const modesList = (paymentModes ?? []).map((mode) => ({
    id: mode.id,
    title: mode.title,
    desc: mode.desc,
    badge: mode.badge,
    fee: mode.fee,
    icon: mode.id === "integrated" ? Zap : Banknote,
  }));

  const taxOptions = [
    { value: "inclusive", title: "Tax inclusive", desc: "Shelf price already includes taxes." },
    { value: "exclusive", title: "Tax exclusive", desc: "Taxes are added at checkout." },
  ] as const;

  const tileBase =
    "w-full rounded-[1.25rem] p-5 text-left outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-(--lp-ink) focus-visible:ring-offset-2 focus-visible:ring-offset-(--lp-bg)";

  const checkBadge = (
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--lp-ember-ink) text-(--lp-ember)">
      <Check className="size-4" strokeWidth={3} aria-hidden="true" />
    </span>
  );

  return (
    <section className="flex flex-1 flex-col gap-10">
      <AuthHeading
        title="Tax & payments"
        description="Start selling with cash and MoMo now. Cards can come later."
        descriptionClassName="max-w-xl"
        className="[&_h1]:text-[clamp(2rem,4vw,3.5rem)] [&_h1]:leading-[1.05]"
      />

      <div className="grid flex-1 gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-3">
          <span className="text-[16px] font-medium text-(--lp-ink)">How are your shelf prices set?</span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Tax pricing mode">
            {taxOptions.map((opt, index) => {
              const isSelected = taxPricingMode === opt.value;
              return (
                <motion.button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onTaxPricingModeChange(opt.value)}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASINGS.easeOut, delay: reduceMotion ? 0 : index * 0.04 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  className={cn(
                    tileBase,
                    "flex items-center justify-between gap-3",
                    isSelected
                      ? "bg-(--lp-ember) text-(--lp-ember-ink)"
                      : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
                  )}
                >
                  <span className="flex flex-col gap-1">
                    <span className="text-[20px] leading-tight font-semibold tracking-[-0.02em]">{opt.title}</span>
                    <span
                      className={cn(
                        "text-[17px] leading-snug",
                        isSelected ? "text-(--lp-ember-ink)/80" : "text-(--lp-muted)",
                      )}
                    >
                      {opt.desc}
                    </span>
                  </span>
                  {isSelected && checkBadge}
                </motion.button>
              );
            })}
          </div>

          <label className="mt-1 flex cursor-pointer items-center gap-3 text-(--lp-ink) select-none">
            <Checkbox checked={vatRegistered} onChange={(e) => onVatRegisteredChange(e.target.checked)} />
            <span className="text-[17px]">
              We&apos;re VAT registered (enforces {currentStatutoryTax} on receipts)
            </span>
          </label>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-[16px] font-medium text-(--lp-ink)">How will you collect payments?</span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment collection mode">
            {modesList.map((mode, index) => {
              const isSelected = paymentCollectionMode === mode.id;
              const Icon = mode.icon;
              return (
                <motion.button
                  key={mode.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onPaymentCollectionModeChange(mode.id)}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: EASINGS.easeOut, delay: reduceMotion ? 0 : index * 0.04 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  className={cn(
                    tileBase,
                    "flex flex-col gap-4",
                    isSelected
                      ? "bg-(--lp-ember) text-(--lp-ember-ink)"
                      : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
                  )}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        "grid size-12 shrink-0 place-items-center rounded-full",
                        isSelected ? "bg-(--lp-ember-ink) text-(--lp-ember)" : "bg-(--lp-raise) text-(--lp-ink)",
                      )}
                    >
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    {isSelected && checkBadge}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[20px] leading-tight font-semibold tracking-[-0.02em]">{mode.title}</span>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[14px] font-medium",
                          isSelected
                            ? "bg-(--lp-ember-ink) text-(--lp-ember)"
                            : "bg-(--lp-mint) text-(--lp-mint-ink)",
                        )}
                      >
                        {mode.badge}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "text-[17px] leading-snug",
                        isSelected ? "text-(--lp-ember-ink)/80" : "text-(--lp-muted)",
                      )}
                    >
                      {mode.desc}
                    </span>
                  </span>
                  <span className="text-[18px] font-semibold">{mode.fee}</span>
                </motion.button>
              );
            })}
          </div>

        </div>
        </div>

        <div className="flex flex-col">
          {paymentCollectionMode === "manual_only" && (
            <div className="flex flex-1 items-start gap-4 rounded-[1.25rem] bg-(--lp-surface) p-5 text-(--lp-ink) lg:p-7">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-(--lp-raise)">
                <Banknote className="size-6" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="text-[18px] font-semibold">Start selling immediately</p>
                <p className="text-[17px] leading-snug text-(--lp-muted)">
                  Record cash and counter MoMo with zero Shikaly fee. You can connect automated gateways anytime in store settings.
                </p>
              </div>
            </div>
          )}

          {paymentCollectionMode === "integrated" && (
            <ProviderSwiper
              selectedProvider={paymentProvider}
              onSelect={onPaymentProviderChange}
              providers={paymentProviders}
            />
          )}
        </div>
      </div>
    </section>
  );
}
