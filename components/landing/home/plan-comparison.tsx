"use client";

import { Check, Minus } from "lucide-react";
import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import type { ISubscriptionPlan } from "@/interface";
import {
  usePublicPricingQuery,
  useSubscriptionPlansQuery,
} from "@/hooks/use-subscriptions";
import {
  calculatePlanPricing,
  humanizePlanFeature,
  type BillingCycle,
} from "@/lib";
import { ROUTES } from "@/lib/constants";

import { BillingToggle } from "./billing-toggle";
import { LP_BUTTON_DARK } from "./button-styles";

export interface PlanComparisonProps {
  billing: BillingCycle;
  onBillingChange: (next: BillingCycle) => void;
}

function count(value: number | undefined, unit: string): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "–";
  if (value <= 0 || value >= 100) return "Unlimited";
  return `${value} ${unit}${value === 1 ? "" : "s"}`;
}

function days(value: unknown): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "–";
  return value <= 0 ? "Not included" : `${value} days`;
}

function staff(plan: ISubscriptionPlan): string {
  const value = plan.entitlements?.max_staff;
  return count(typeof value === "number" ? value : undefined, "person");
}

const LIMIT_ROWS: { label: string; value: (plan: ISubscriptionPlan) => string }[] = [
  { label: "Branches", value: (p) => count(p.branches_limit, "branch") },
  { label: "Tills", value: (p) => count(p.devices_limit, "till") },
  { label: "Staff", value: staff },
  { label: "Selling offline", value: (p) => days(p.entitlements?.offline_lease_days) },
];

export function PlanComparison({ billing, onBillingChange }: PlanComparisonProps) {
  const plansQuery = useSubscriptionPlansQuery();
  const pricing = usePublicPricingQuery().data;
  const discount = pricing?.annual_discount_percent ?? 0;
  const totalBp = pricing?.fees?.total_bp;
  const fee =
    typeof totalBp === "number" && Number.isFinite(totalBp) ? totalBp / 100 : undefined;
  const plans = (plansQuery.data ?? [])
    .filter((plan) => plan.active)
    .sort((a, b) => (a.tier_rank ?? 0) - (b.tier_rank ?? 0));
  const features = Array.from(new Set(plans.flatMap((plan) => plan.features ?? [])));

  return (
    <section
      id="compare"
      className="lp-chapter scroll-mt-20 bg-(--lp-bg) p-2 py-12 lg:p-6 lg:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-6 px-2 pb-8 lg:px-4">
        <h2
          data-reveal="0"
          className="lp-head text-[clamp(2.25rem,4.4vw,4.5rem)]"
        >
          Compare every plan
        </h2>
        <div data-reveal="1">
          <BillingToggle value={billing} onChange={onBillingChange} discountPercent={discount} />
        </div>
      </div>

      {plansQuery.isPending ? (
        <div aria-hidden="true" className="h-96 animate-pulse rounded-[1.25rem] bg-(--lp-surface)" />
      ) : plans.length === 0 ? (
        <p className="rounded-[1.25rem] bg-(--lp-surface) p-6 text-[18px]">
          Plans are not loading right now. Please try again in a moment.
        </p>
      ) : (
        <div data-reveal="2" className="overflow-x-auto rounded-[1.25rem] bg-(--lp-surface)">
          <table className="w-full min-w-[56rem] border-separate border-spacing-0 text-left text-[18px]">
            <caption className="sr-only">Plans compared side by side</caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 w-56 bg-(--lp-surface) p-5 align-bottom text-[16px] font-medium text-(--lp-muted)"
                >
                  {billing === "annual" ? "Prices per month, billed yearly" : "Prices per month"}
                </th>
                {plans.map((plan) => {
                  const price = calculatePlanPricing(
                    plan,
                    "GHS",
                    billing,
                    billing === "annual" ? discount : 0,
                    fee,
                  );
                  return (
                    <th key={plan.id} scope="col" className="min-w-44 p-5 align-bottom">
                      <p className="text-[22px] leading-tight font-semibold">
                        {plan.name.split(" (")[0]}
                      </p>
                      <p className="mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
                        {price.display}
                        {price.suffix && (
                          <span className="ml-1 text-[16px] font-normal text-(--lp-muted)">
                            {price.suffix}
                          </span>
                        )}
                      </p>
                      {billing === "annual" && price.originalDisplay && (
                        <p className="mt-1 text-[15px] font-normal text-(--lp-muted) line-through">
                          {price.originalDisplay}
                        </p>
                      )}
                      <div className="mt-4">
                        {plan.code === "enterprise" ? (
                          <a
                            href="mailto:sales@shikaly.app?subject=Enterprise%20plan"
                            className="inline-flex min-h-11 items-center text-[17px] font-medium underline decoration-2 underline-offset-4"
                          >
                            Talk to sales
                          </a>
                        ) : (
                          <ButtonLink
                            href={ROUTES.SIGN_UP}
                            variant="default"
                            className={`${LP_BUTTON_DARK} h-11 px-5 text-[17px]`}
                          >
                            {price.isFree ? "Start free" : "Choose"}
                          </ButtonLink>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={plans.length + 1}
                  className="bg-(--lp-raise) px-5 py-3 text-[17px] font-semibold"
                >
                  Limits
                </th>
              </tr>
              {LIMIT_ROWS.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-(--lp-surface) px-5 py-4 text-[18px] font-medium"
                  >
                    {row.label}
                  </th>
                  {plans.map((plan) => (
                    <td key={plan.id} className="px-5 py-4 font-medium">
                      {row.value(plan)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th
                  scope="colgroup"
                  colSpan={plans.length + 1}
                  className="bg-(--lp-raise) px-5 py-3 text-[17px] font-semibold"
                >
                  What is included
                </th>
              </tr>
              {features.map((feature) => (
                <tr key={feature}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-(--lp-surface) px-5 py-4 text-[18px] font-medium"
                  >
                    {humanizePlanFeature(feature)}
                  </th>
                  {plans.map((plan) => {
                    const has = (plan.features ?? []).includes(feature);
                    return (
                      <td key={plan.id} className="px-5 py-4">
                        {has ? (
                          <span className="flex size-7 items-center justify-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
                            <Check className="size-4" aria-label="Included" />
                          </span>
                        ) : (
                          <Minus className="size-5 text-(--lp-muted)" aria-label="Not included" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="px-4 pt-6 text-[17px] text-(--lp-muted)">
        Card and MoMo payments cost {fee === undefined ? "a small fee" : `${fee}%`} on every plan.{" "}
        <Link href="/#contact" className="font-medium underline decoration-2 underline-offset-4">
          Not sure which to pick? Talk to us.
        </Link>
      </p>
    </section>
  );
}
