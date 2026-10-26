"use client";

import { Building2, Check, Layers, Rocket, Sprout, Store } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import type { ISubscriptionPlan } from "@/interface";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  EASINGS,
  calculatePlanPricing,
  humanizePlanFeature,
  type BillingCycle,
} from "@/lib";
import { cn } from "@/lib/utils";

export interface PlanCardProps {
  /** The backend's annual discount; annual pricing is shown only when it is above zero. */
  annualDiscountPercent?: number;
  /** The backend's total payment fee, shown on the free plan. */
  feePercent?: number;
  plan: ISubscriptionPlan;
  currency?: string;
  billingCycle?: BillingCycle;
  isCurrentPlan?: boolean;
  isPopular?: boolean;
  onSelectPlan?: (plan: ISubscriptionPlan) => void;
  ctaText?: string;
  ctaHref?: string;
  disabled?: boolean;
  className?: string;
}

const PLAN_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  flex: Sprout,
  starter: Store,
  growth: Rocket,
  scale: Layers,
  enterprise: Building2,
};

const PLAN_DESCRIPTIONS: Record<string, string> = {
  flex: "Solo sellers, popups & creators.",
  starter: "Single-store shops & pharmacies.",
  growth: "Multi-branch retail & growing teams.",
  scale: "Omnichannel & retail chains.",
  enterprise: "Custom scale for franchises & groups.",
};

export function PlanCard({
  plan,
  currency = "GHS",
  billingCycle = "monthly",
  isCurrentPlan = false,
  isPopular = plan.code === "growth",
  onSelectPlan,
  ctaText,
  ctaHref,
  disabled = false,
  annualDiscountPercent = 0,
  feePercent,
  className,
}: PlanCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = PLAN_ICONS[plan.code] ?? Store;
  const description =
    PLAN_DESCRIPTIONS[plan.code] ?? `${plan.name} retail tier.`;
  const pricing = calculatePlanPricing(
    plan,
    currency,
    billingCycle,
    annualDiscountPercent,
    feePercent,
  );

  const defaultCta = isCurrentPlan
    ? "Active Plan"
    : onSelectPlan
      ? `Switch to ${plan.name}`
      : plan.code === "enterprise"
        ? "Talk to sales"
        : plan.code === "flex"
          ? "Start free"
          : isPopular
            ? "Start 14-day trial"
            : `Choose ${plan.name}`;

  const resolvedCtaText = ctaText ?? defaultCta;

  const cardVariants = {
    hidden: {
      opacity: 0,
      transform: shouldReduceMotion ? "translateY(0)" : "translateY(16px)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0)",
      transition: { duration: 0.45, ease: EASINGS.easeOut },
    },
  };

  const renderAction = () => {
    if (isCurrentPlan) {
      return (
        <Button
          disabled
          variant="outline"
          className={cn(
            "w-full mb-6 opacity-75 cursor-default",
            isPopular
              ? "border-(--lp-ember-ink)/30 bg-transparent text-(--lp-ember-ink) hover:bg-transparent"
              : "border-forest/40 text-forest dark:border-mint/40 dark:text-mint",
          )}
        >
          {resolvedCtaText}
        </Button>
      );
    }

    if (onSelectPlan) {
      return (
        <Button
          type="button"
          onClick={() => onSelectPlan(plan)}
          disabled={disabled}
          variant={isPopular ? "accent" : "outline"}
          arrow={isPopular}
          className="w-full mb-6"
        >
          {resolvedCtaText}
        </Button>
      );
    }

    return (
      <ButtonLink
        href={ctaHref ?? (plan.code === "enterprise" ? "#contact" : "/signup")}
        variant={isPopular ? "accent" : "outline"}
        arrow={isPopular}
        className="w-full mb-6"
      >
        {resolvedCtaText}
      </ButtonLink>
    );
  };

  return (
    <motion.div
      whileHover={shouldReduceMotion ? {} : { y: isPopular ? -5 : -3 }}
      transition={{ duration: 0.2, ease: EASINGS.easeOut }}
      className="flex w-full"
    >
      <Card
        variant="default"
        className={cn(
          "p-6 sm:p-7 flex flex-col justify-between w-full rounded-[1.25rem] transition-all",
          isPopular
            ? "bg-(--lp-ember,#092E1E) text-(--lp-ember-ink,#fff)"
            : isCurrentPlan
              ? "bg-(--lp-mint,var(--card)) text-(--lp-mint-ink,var(--ink))"
              : "bg-(--lp-surface,var(--card)) text-(--lp-ink,var(--ink))",
          className,
        )}
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div
              className={cn(
                "flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider",
                isPopular ? "text-(--lp-ink)" : "text-(--lp-ink)",
              )}
            >
              <Icon className="size-4" />
              <span>{plan.name}</span>
            </div>

            {isCurrentPlan ? (
              <Badge variant={isPopular ? "secondary" : "forest"}>
                Active Tier
              </Badge>
            ) : isPopular ? (
              <Badge
                variant="secondary"
                className="bg-(--lp-ink) text-(--lp-bg) border-transparent"
              >
                Most Popular
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="text-muted-foreground uppercase text-[10px] font-bold"
              >
                {billingCycle === "annual" ? "Annual" : "Monthly"}
              </Badge>
            )}
          </div>

          {/* Price & Billing Cycle Display */}
          <div className="mb-2">
            {billingCycle === "annual" && pricing.originalDisplay && (
              <div className="flex items-center gap-1.5 mb-1.5">
                <span
                  className={cn(
                    "text-xs sm:text-sm line-through font-semibold",
                    isPopular ? "text-(--lp-ember-ink)/60" : "text-muted-foreground",
                  )}
                >
                  {pricing.originalDisplay}
                </span>
                <Badge
                  variant="secondary"
                  className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5",
                    isPopular
                      ? "bg-(--lp-ink) text-(--lp-bg) border-transparent"
                      : "bg-(--lp-raise) text-(--lp-ink) border-transparent",
                  )}
                >
                  Save {pricing.discountPercent ?? annualDiscountPercent}%
                </Badge>
              </div>
            )}

            <div className="flex items-baseline">
              <span
                className={cn(
                  "text-3xl sm:text-4xl font-extrabold tracking-tight font-heading",
                  isPopular
                    ? "text-(--lp-ember-ink)"
                    : "text-(--lp-ink)",
                )}
              >
                {pricing.display}
              </span>
              {pricing.suffix && (
                <span
                  className={cn(
                    "text-xs ml-1 font-medium",
                    isPopular
                      ? "text-(--lp-ember-ink)/60"
                      : "text-(--lp-muted)",
                  )}
                >
                  {pricing.suffix}
                </span>
              )}
            </div>

            {pricing.billingSubtext && (
              <div
                className={cn(
                  "text-[11px] font-medium mt-1 leading-tight",
                  isPopular
                    ? "text-(--lp-ember-ink)/70"
                    : "text-(--lp-muted)",
                )}
              >
                {pricing.billingSubtext}
              </div>
            )}
          </div>

          <p
            className={cn(
              "text-xs mb-6 leading-relaxed",
              isPopular
                ? "text-(--lp-ember-ink)/70"
                : "text-(--lp-muted)",
            )}
          >
            {description}
          </p>

          {/* Action Button via UI Primitives */}
          {renderAction()}

          {/* Features List */}
          <ul
            className={cn(
              "space-y-3 text-xs",
              isPopular
                ? "text-(--lp-ember-ink)/80"
                : "text-(--lp-muted)",
            )}
          >
            {plan.features.slice(0, 6).map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check
                  className={cn(
                    "size-3.5 shrink-0 mt-0.5",
                    isPopular ? "text-(--lp-ink)" : "text-(--lp-ink)",
                  )}
                />
                <span
                  className={cn(
                    isPopular
                      ? "text-(--lp-ember-ink)/90"
                      : "text-(--lp-ink)",
                  )}
                >
                  {humanizePlanFeature(feat)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </motion.div>
  );
}
