"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Laptop, MessageCircle, Plus, Store, Users, Warehouse } from "lucide-react";

import { ButtonLink } from "@/components/ui/button";
import {
  usePublicPricingQuery,
  useSubscriptionPlansQuery,
} from "@/hooks/use-subscriptions";
import {
  addonPrice,
  calculatePlanPricing,
  humanizePlanFeature,
  selectLandingPlans,
  type BillingCycle,
} from "@/lib";
import { ROUTES } from "@/lib/constants";
import { formatMoney } from "@/lib/money";

import { BillingToggle } from "./billing-toggle";
import { LP_BUTTON_DARK } from "./button-styles";

const ADDON_META: Record<string, { icon: typeof Plus }> = {
  "addon.extra_branch": { icon: Store },
  "addon.extra_device": { icon: Laptop },
  "addon.extra_warehouse": { icon: Warehouse },
  "addon.extra_staff_seat": { icon: Users },
  "addon.extra_staff": { icon: Users },
  "addon.whatsapp_bot": { icon: MessageCircle },
};

const ADDON_TONES = [
  "bg-(--lp-black) text-(--lp-black-ink)",
  "bg-(--lp-ember) text-(--lp-ember-ink)",
  "bg-(--lp-mint) text-(--lp-mint-ink)",
  "bg-(--lp-bg) text-(--lp-ink)",
];

const PLAN_TONES = [
  "bg-(--lp-surface) text-(--lp-ink)",
  "bg-(--lp-ember) text-(--lp-ember-ink)",
  "bg-(--lp-black) text-(--lp-black-ink)",
];

function splitName(name: string): [string, string | null] {
  const match = name.match(/^(.*?)\s*\((.*)\)\s*$/);
  return match ? [match[1], match[2]] : [name, null];
}

function limitText(count: number | undefined, noun: string): string | null {
  if (typeof count !== "number" || !Number.isFinite(count)) return null;
  if (count <= 0 || count >= 100) return `Unlimited ${noun}s`;
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function featuresFor(
  features: string[] | undefined,
  previous: string[] | undefined,
): string[] {
  const own = Array.from(new Set(features ?? []));
  if (!previous) return own.slice(0, 3);
  return own.filter((feature) => !previous.includes(feature)).slice(0, 3);
}

export interface PricingProps {
  billing?: BillingCycle;
  onBillingChange?: (next: BillingCycle) => void;
  compareHref?: string;
}

export function Pricing({
  billing: controlled,
  onBillingChange,
  compareHref = "/pricing#compare",
}: PricingProps) {
  const [own, setOwn] = useState<BillingCycle>("monthly");
  const billing = controlled ?? own;
  const setBilling = onBillingChange ?? setOwn;
  const pricing = usePublicPricingQuery().data;
  const plansQuery = useSubscriptionPlansQuery();
  const plans = selectLandingPlans(plansQuery.data);
  const discount = pricing?.annual_discount_percent ?? 0;
  const totalBp = pricing?.fees?.total_bp;
  const fee =
    typeof totalBp === "number" && Number.isFinite(totalBp)
      ? totalBp / 100
      : null;
  const plansFailed = plansQuery.isError || (!plansQuery.isPending && plans.length === 0);
  const addons = (pricing?.addons ?? []).filter(
    (addon) => (addon.prices?.length ?? 0) > 0,
  );

  return (
    <section
      id="pricing"
      className="lp-chapter flex min-h-[90svh] scroll-mt-20 flex-col justify-center gap-6 bg-(--lp-green) p-2.5 py-10 text-(--lp-green-ink) lg:p-6"
    >
      <div
        data-reveal="0"
        className="relative grid w-full overflow-hidden rounded-[1.25rem] bg-(--lp-bg) text-(--lp-ink) lg:min-h-[64vh] lg:grid-cols-[3fr_1fr]"
      >
        <div className="flex flex-col p-6 pb-12 lg:p-10">
          <h2 className="text-[clamp(2.25rem,4.4vw,4.5rem)] font-semibold leading-none tracking-[-0.035em]">
            Pay when you get paid
          </h2>
          <p className="mt-4 max-w-[44ch] text-[18px] text-(--lp-muted)">
            Start on the free plan with no monthly bill. Move up when you add tills or branches.
            {discount > 0 ? ` Pay yearly and save ${discount}%.` : ""}
          </p>
          <div className="mt-6">
            <BillingToggle value={billing} onChange={setBilling} discountPercent={discount} />
          </div>
          <ul className="mt-8 grid flex-1 items-stretch gap-3 lg:grid-cols-3">
            {plansQuery.isPending &&
              [0, 1, 2].map((n) => (
                <li
                  key={n}
                  aria-hidden="true"
                  className="min-h-72 animate-pulse rounded-[1rem] bg-(--lp-surface)"
                />
              ))}
            {plansFailed && (
              <li className="rounded-[1rem] bg-(--lp-surface) p-5 text-[18px] sm:col-span-3">
                Plans are not loading right now.{" "}
                <a href="/pricing" className="font-medium underline underline-offset-4">
                  See every plan
                </a>
              </li>
            )}
            {plans.map((plan, i) => {
              const price = calculatePlanPricing(
                plan,
                "GHS",
                billing,
                billing === "annual" ? discount : 0,
                fee ?? undefined,
              );
              const [title, subtitle] = splitName(plan.name);
              const tone = PLAN_TONES[i % PLAN_TONES.length];
              const list = featuresFor(
                plan.features,
                i === 0 ? undefined : plans[i - 1].features,
              );
              const branches = limitText(plan.branches_limit, "branch");
              const tills = limitText(plan.devices_limit, "till");
              const noPrice =
                plan.prices?.length === 0 && plan.code !== "enterprise" && !price.isFree;
              return (
                <li
                  key={plan.id}
                  data-reveal={String(i + 1)}
                  className={`flex min-w-0 flex-col rounded-[1.25rem] p-6 ${tone}`}
                >
                  <div>
                    <p className="text-[26px] leading-tight font-semibold">{title}</p>
                    {subtitle && (
                      <p className="mt-1 text-[16px] font-medium opacity-80">{subtitle}</p>
                    )}
                  </div>

                  <div className="mt-6">
                    <p className="text-[clamp(1.75rem,2.5vw,3rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums whitespace-nowrap">
                      {noPrice ? "Contact us" : price.display}
                    </p>
                    {price.suffix && !noPrice && (
                      <p className="mt-1 text-[17px] opacity-80">per month</p>
                    )}
                    {billing === "annual" && price.originalDisplay && (
                      <div className="mt-3 grid gap-1.5">
                        <p className="text-[16px]">
                          <span className="line-through opacity-70">{price.originalDisplay}</span>
                          <span className="ml-2 font-medium">{price.annualTotalDisplay} billed yearly</span>
                        </p>
                        {price.savingsDisplay && (
                          <p className="w-fit rounded-full bg-(--lp-ink) px-3 py-1 text-[15px] font-medium text-(--lp-bg)">
                            {price.savingsDisplay}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {(branches || tills) && (
                    <div className="mt-6 flex flex-wrap gap-2">
                      {branches && (
                        <span className="inline-flex items-center gap-2 rounded-full bg-(--lp-ink)/10 px-4 py-2 text-[17px] font-medium">
                          <Store className="size-4" aria-hidden="true" />
                          {branches}
                        </span>
                      )}
                      {tills && (
                        <span className="inline-flex items-center gap-2 rounded-full bg-(--lp-ink)/10 px-4 py-2 text-[17px] font-medium">
                          <Laptop className="size-4" aria-hidden="true" />
                          {tills}
                        </span>
                      )}
                    </div>
                  )}

                  {list.length > 0 && (
                    <div className="mt-6">
                      <p className="text-[16px] font-semibold opacity-80">
                        {i === 0 ? "Includes" : `Everything in ${splitName(plans[i - 1].name)[0]}, plus`}
                      </p>
                      <ul className="mt-3 grid gap-2.5 text-[18px] leading-snug">
                        {list.map((feature) => (
                          <li key={feature} className="flex gap-3">
                            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-(--lp-ink) text-(--lp-bg)">
                              <Check className="size-3.5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0 [overflow-wrap:anywhere]">
                              {humanizePlanFeature(feature)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-auto pt-8">
                    {plan.code === "enterprise" ? (
                      <a
                        href="mailto:sales@shikaly.app?subject=Enterprise%20plan"
                        className="lp-btn flex h-12 items-center justify-center rounded-full bg-(--lp-ink) px-6 text-[18px] font-medium text-(--lp-bg)"
                      >
                        Talk to sales
                      </a>
                    ) : (
                      <ButtonLink
                        href={ROUTES.SIGN_UP}
                        variant="default"
                        className="lp-btn h-12 w-full rounded-full border-0 bg-(--lp-ink) px-6 text-[18px] font-medium text-(--lp-bg) hover:translate-x-0 hover:translate-y-0 hover:shadow-none hover:opacity-90"
                      >
                        {price.isFree ? "Start free" : "Choose this plan"}
                      </ButtonLink>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="relative flex flex-col items-center justify-center gap-6 bg-(--lp-ember) p-6 text-(--lp-ember-ink) max-lg:pt-14 lg:p-8">
          <span
            aria-hidden="true"
            className="absolute -top-3.5 -left-3.5 size-7 rounded-full bg-(--lp-green)"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-3.5 -left-3.5 hidden size-7 rounded-full bg-(--lp-green) lg:block"
          />
          <span
            aria-hidden="true"
            className="absolute inset-y-6 left-0 hidden border-l-[6px] border-dotted border-(--lp-green) lg:block"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-6 top-0 border-t-[6px] border-dotted border-(--lp-green) lg:hidden"
          />
          <div className="text-center">
            <p className="text-[clamp(4rem,7.5vw,8rem)] leading-none font-semibold tracking-[-0.045em] tabular-nums">
              {fee === null ? "Low" : `${fee}%`}
            </p>
            <p className="mt-3 text-[18px]">
              {fee === null ? "fee on card and MoMo sales" : "per card or MoMo sale"}
            </p>
          </div>
          <ButtonLink
            href={ROUTES.SIGN_UP}
            variant="default"
            className={`${LP_BUTTON_DARK} w-full rounded-[0.75rem]`}
          >
            Start free
          </ButtonLink>
          <Link
            href={compareHref}
            className="inline-flex min-h-11 items-center text-[18px] font-medium underline decoration-2 underline-offset-6"
          >
            Compare every plan
          </Link>
        </div>
      </div>
      {addons.length > 0 && (
        <div data-reveal="1" className="grid gap-2">
          <h3 className="px-2 pt-4 text-[clamp(1.75rem,2.6vw,2.5rem)] leading-none font-semibold tracking-[-0.03em]">
            Add more as you grow
          </h3>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-2">
            {addons.map((addon, i) => {
              const price = addonPrice(addon, "GHS");
              const meta = ADDON_META[addon.code];
              const Icon = meta?.icon ?? Plus;
              return (
                <li
                  key={addon.code}
                  className={`lp-lift flex min-h-40 flex-col justify-between rounded-[1.25rem] p-5 ${ADDON_TONES[i % ADDON_TONES.length]}`}
                >
                  <Icon className="size-9" aria-hidden="true" />
                  <div>
                    <p className="text-[18px] leading-snug font-medium">
                      {addon.name}
                    </p>
                    {price && (
                      <p className="mt-1 text-[24px] leading-none font-semibold tabular-nums">
                        {price.price_minor === 0
                          ? "Included"
                          : formatMoney(price.price_minor, price.currency)}
                        {price.price_minor > 0 && (
                          <span className="ml-1.5 text-[15px] font-normal whitespace-nowrap opacity-90">
                            / mo
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
