"use client";

import {
  HeroicCTA,
  PageHero,
  PricingCalculator,
  PricingSection,
} from "@/components/landing";
import { PublicPageShell } from "@/components/layout";
import { useSubscriptionPlansQuery } from "@/hooks/use-subscriptions";

import { PricingFaq } from "./pricing-faq";

export function PricingPageView() {
  const plans = useSubscriptionPlansQuery();

  return (
    <PublicPageShell>
      <main>
        <PageHero
          eyebrow="Pricing"
          title={
            <>
              Simple plans for{" "}
              <span className="text-[#EA580C]">every shop.</span>
            </>
          }
          intro="Start free, add branches and tills as you grow, and see every fee before you pay it. No contracts and no hidden charges."
        />
        <PricingSection
          plans={plans.data}
          isLoading={plans.isPending}
          isError={plans.isError}
          onRetry={() => void plans.refetch()}
        />
        <PricingCalculator />
        <PricingFaq />
        <HeroicCTA />
      </main>
    </PublicPageShell>
  );
}
