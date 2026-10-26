"use client";

import { useState } from "react";

import { ChapterHero } from "@/components/landing/home/chapter-hero";
import { Cta } from "@/components/landing/home/cta";
import { FeeCalculator } from "@/components/landing/home/fee-calculator";
import { PlanComparison } from "@/components/landing/home/plan-comparison";
import { Pricing } from "@/components/landing/home/pricing";
import { PublicPageShell } from "@/components/layout";
import type { BillingCycle } from "@/lib";

import { PricingFaq } from "./pricing-faq";

export function PricingPageView() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");

  return (
    <PublicPageShell>
      <main>
        <ChapterHero
          tone="green"
          scene="pricing"
          title="Simple plans for every shop."
          intro="Start free, add branches and tills as you grow, and see every fee before you pay it. No contracts and no hidden charges."
        />
        <Pricing billing={billing} onBillingChange={setBilling} compareHref="#compare" />
        <PlanComparison billing={billing} onBillingChange={setBilling} />
        <FeeCalculator />
        <PricingFaq />
        <Cta />
      </main>
    </PublicPageShell>
  );
}
