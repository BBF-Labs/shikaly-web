"use client";

import React, { useEffect, useState } from "react";
import { Laptop, MessageSquare, Store, Tag, Warehouse } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import type { ISubscriptionPlan } from "@/interface";
import { usePublicPricingQuery } from "@/hooks/use-subscriptions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import {
  addonPrice,
  EASINGS,
  formatMoney,
  formatPercent,
  keepAfterFees,
  selectLandingPlans,
  type BillingCycle,
} from "@/lib";
import { cn } from "@/lib/utils";
import { PlanCard } from "./plan-card";

export interface PricingSectionProps {
  plans?: ISubscriptionPlan[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  currency?: string;
}

/** How each add-on reads on the page; its name and price come from the backend. */
const ADDON_COPY: Record<
  string,
  { description: string; icon: React.ComponentType<{ className?: string }> }
> = {
  "addon.extra_branch": {
    description: "New store location with dedicated stock pool & till series.",
    icon: Store,
  },
  "addon.extra_device": {
    description:
      "Additional counter till or floor tablet with offline continuous lease.",
    icon: Laptop,
  },
  "addon.extra_warehouse": {
    description:
      "Central fulfillment depot or stockroom with transfer receipts.",
    icon: Warehouse,
  },
  "addon.whatsapp_bot": {
    description:
      "Automated ordering catalog, loyalty CRM & instant e-receipts.",
    icon: MessageSquare,
  },
};

const FEE_EXAMPLE_SALE_MINOR = 10000;

export function PricingSection({
  plans,
  isLoading = false,
  isError = false,
  onRetry,
  currency = "GHS",
}: PricingSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [detectedCurrency, setDetectedCurrency] = useState<string>(currency);

  useEffect(() => {
    const COUNTRY_CURRENCIES: Record<string, string> = {
      GH: "GHS",
      NG: "NGN",
      KE: "KES",
      ZA: "ZAR",
      GB: "USD",
      US: "USD",
    };
    const handleCountryChange = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (custom.detail && COUNTRY_CURRENCIES[custom.detail]) {
        setDetectedCurrency(COUNTRY_CURRENCIES[custom.detail]);
      }
    };
    window.addEventListener("shikaly:country-change", handleCountryChange);
    return () =>
      window.removeEventListener("shikaly:country-change", handleCountryChange);
  }, []);

  const displayPlans = selectLandingPlans(plans);
  const pricing = usePublicPricingQuery().data;
  const annualDiscount = pricing?.annual_discount_percent ?? 0;
  const feePercent = pricing ? pricing.fees.total_bp / 100 : undefined;
  const monthsFree = (12 * annualDiscount) / 100;
  const feeExample = pricing
    ? {
        sale: formatMoney(FEE_EXAMPLE_SALE_MINOR, detectedCurrency),
        keep: formatMoney(
          keepAfterFees(FEE_EXAMPLE_SALE_MINOR, pricing.fees.total_bp),
          detectedCurrency,
        ),
      }
    : null;
  const addons = pricing?.addons ?? [];

  return (
    <section
      id="pricing"
      className="scroll-mt-24 py-20 md:py-28 bg-[#F3EDE4] text-[#141514]"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* Section Header */}
        <motion.div
          initial={{
            opacity: 0,
            transform: shouldReduceMotion
              ? "translateY(0)"
              : "translateY(14px)",
          }}
          whileInView={{ opacity: 1, transform: "translateY(0)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASINGS.easeOut }}
          className="max-w-3xl mb-10"
        >
          <div className="text-[13px] font-bold tracking-[0.12em] uppercase text-[#0F5132] mb-4">
            Commercial Plans &amp; Pricing
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.05] text-[#141514]">
            Start free.{" "}
            <span className="text-[#EA580C]">Grow when you&apos;re ready.</span>
          </h2>
          <p className="mt-5 text-base sm:text-lg text-[#444544] leading-relaxed">
            Transparent pricing with zero hidden hardware lockouts. Choose a
            plan tailored to your retail footprint.
          </p>
        </motion.div>

        {/* Billing Interval Toggle (Monthly vs Annual with Savings Badge) */}
        {annualDiscount > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div className="inline-flex items-center p-1.5 rounded-2xl bg-white border-[1.5px] border-[#E5DFD3] shadow-xs dark:bg-card">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={cn(
                  "px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer select-none",
                  billingCycle === "monthly"
                    ? "bg-[#141514] text-white shadow-xs dark:bg-foreground dark:text-background"
                    : "text-[#6B726C] hover:text-[#141514] dark:hover:text-foreground",
                )}
              >
                Monthly billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("annual")}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all cursor-pointer select-none",
                  billingCycle === "annual"
                    ? "bg-[#141514] text-white shadow-xs dark:bg-foreground dark:text-background"
                    : "text-[#6B726C] hover:text-[#141514] dark:hover:text-foreground",
                )}
              >
                <span>Annual billing</span>
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5",
                    billingCycle === "annual"
                      ? "bg-[#EA580C] text-white border-transparent"
                      : "bg-[#0F5132]/10 text-[#0F5132] border-[#0F5132]/20 dark:bg-mint/15 dark:text-mint",
                  )}
                >
                  Save {annualDiscount}%
                </Badge>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#6B726C] font-medium">
              <span className="inline-block size-2 rounded-full bg-[#EA580C]" />
              <span>
                {billingCycle === "annual"
                  ? `Annual commitment gives you ~${Number(monthsFree.toFixed(1))} months free every year`
                  : `Switch to annual to save ${annualDiscount}% across all commercial tiers`}
              </span>
            </div>
          </div>
        )}

        {/* Fee Callout */}
        {feeExample && (
          <motion.div
            initial={{
              opacity: 0,
              transform: shouldReduceMotion
                ? "translateY(0)"
                : "translateY(12px)",
            }}
            whileInView={{ opacity: 1, transform: "translateY(0)" }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: EASINGS.easeOut }}
            className="rounded-3xl bg-white p-3.5 sm:p-5 ring-1 ring-[#E5DFD3] shadow-sm w-full max-w-md mb-10"
          >
            <div className="flex items-center justify-between sm:justify-start gap-2.5 sm:gap-4">
              <div className="flex-1 sm:flex-initial bg-[#FAF7F2] sm:bg-transparent rounded-2xl sm:rounded-none p-3 sm:p-0">
                <span className="block sm:hidden text-[10px] font-mono font-semibold uppercase tracking-wider text-[#6B726C] mb-0.5">
                  Sale
                </span>
                <div className="text-lg sm:text-2xl font-extrabold text-[#141514] tracking-tight whitespace-nowrap">
                  {feeExample.sale}{" "}
                  <span className="hidden sm:inline text-sm font-bold text-[#6B726C]">
                    sale
                  </span>
                </div>
              </div>

              <div className="shrink-0 size-8 sm:size-auto rounded-full bg-[#EA580C]/10 sm:bg-transparent flex items-center justify-center text-[#EA580C] font-extrabold text-base sm:text-2xl">
                →
              </div>

              <div className="flex-1 sm:flex-initial bg-[#0F5132]/5 sm:bg-transparent rounded-2xl sm:rounded-none p-3 sm:p-0 text-right sm:text-left">
                <span className="block sm:hidden text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0F5132] mb-0.5">
                  You keep
                </span>
                <div className="text-lg sm:text-2xl font-extrabold text-[#0F5132] tracking-tight whitespace-nowrap">
                  <span className="hidden sm:inline text-sm">You keep </span>
                  {feeExample.keep}
                </div>
                <div className="text-[11px] sm:text-xs text-[#6B726C] font-medium whitespace-nowrap mt-0.5">
                  Flex plan: {formatPercent(feePercent ?? 0)} payment fees only
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Top 3 Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 items-stretch">
          {isLoading &&
            [0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-[420px] rounded-[20px]" />
            ))}
          {!isLoading && displayPlans.length === 0 && (
            <div className="md:col-span-3 flex flex-col items-center gap-3 rounded-[20px] border-[1.5px] border-border bg-white p-10 text-center shadow-[3px_3px_0_var(--ink)] dark:bg-card">
              <div className="flex size-11 items-center justify-center rounded-xl bg-forest/10 text-forest dark:bg-mint/15 dark:text-mint">
                <Tag className="size-5" aria-hidden="true" />
              </div>
              <h3 className="font-heading text-lg font-extrabold">
                {isError
                  ? "We couldn't load the plans"
                  : "Plans are being updated"}
              </h3>
              <p className="max-w-md text-sm text-[#6B726C]">
                {isError
                  ? "Check your connection and try again."
                  : "Pricing isn't available right now. Please check back shortly or contact us."}
              </p>
              {isError && onRetry && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                >
                  Try again
                </Button>
              )}
            </div>
          )}
          {!isLoading &&
            displayPlans.map((plan) => (
              <PlanCard
                key={plan.id || plan.code}
                plan={plan}
                currency={detectedCurrency}
                billingCycle={billingCycle}
                annualDiscountPercent={annualDiscount}
                feePercent={feePercent}
              />
            ))}
        </div>

        {/* Add-ons & Elastic Capacity Section */}
        <div className="pt-10 border-t border-[#E5DFD3]/80 mb-16">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
            <div>
              <div className="text-[12px] font-bold tracking-[0.1em] uppercase text-[#0F5132] mb-1.5">
                Elastic Add-Ons
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141514]">
                Scale without changing tiers.
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#6B726C] max-w-md">
              Add individual branches, extra tills, storage stockrooms, or
              WhatsApp automation as your retail footprint grows.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {addons.map((addon) => {
              const copy = ADDON_COPY[addon.code];
              const Icon = copy?.icon ?? Tag;
              const price = addonPrice(addon, detectedCurrency);
              return (
                <Card
                  key={addon.code}
                  className="p-5 rounded-[20px] border-[1.5px] border-border bg-white dark:bg-card flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex size-9 items-center justify-center rounded-[10px] bg-forest/10 text-forest dark:bg-mint/15 dark:text-mint">
                        <Icon className="size-4" />
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] font-bold text-muted-foreground uppercase"
                      >
                        Add-on
                      </Badge>
                    </div>

                    <h4 className="font-heading text-sm font-bold text-[#141514] dark:text-foreground">
                      {addon.name}
                    </h4>
                    <p className="text-xs text-[#6B726C] dark:text-muted-foreground mt-1 line-clamp-2">
                      {copy?.description ?? ""}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border flex items-baseline justify-between">
                    <span className="font-heading text-base font-extrabold text-forest dark:text-mint">
                      {price
                        ? formatMoney(price.price_minor, price.currency)
                        : ""}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      / month
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Pricing Footnote */}
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm text-[#6B726C] leading-relaxed">
            Prices only change at renewal, and we&apos;ll tell you first. If a
            payment fails, your data, cash sales and downloads stay open. Card
            details are handled by Paystack, never stored by Shikaly.
          </p>
        </div>
      </div>
    </section>
  );
}
