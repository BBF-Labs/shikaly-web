import type { Metadata } from "next";

import { PricingPageView } from "@/components/pricing/pricing-page-view";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple plans for every shop. Start free, grow at your own pace and see every fee before you pay it.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return <PricingPageView />;
}
