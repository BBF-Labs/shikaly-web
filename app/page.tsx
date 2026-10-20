"use client";

import {
  AboutSection,
  ContactSection,
  FeaturesSection,
  HeroSection,
  HeroicCTA,
  HowItWorks,
  IndustrySwitcher,
  LandingFooter,
  LandingHeader,
  OverviewBento,
  PaymentBar,
  PricingCalculator,
  PricingSection,
  WhatsAppPill,
} from "@/components/landing";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { useSubscriptionPlansQuery } from "@/hooks/use-subscriptions";
import { useAuthStore } from "@/lib";

export default function LandingPage() {
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const subscriptionPlans = useSubscriptionPlansQuery();
  const signedIn = hydrated && isAuthenticated;
  const profileQuery = useProfileQuery(signedIn);
  const user = profileQuery.data
    ? { name: profileQuery.data.name, email: profileQuery.data.email }
    : null;

  return (
    <div className="relative min-h-screen bg-[#FAF7F2] text-[#141514] selection:bg-[#EA580C]/20 selection:text-[#EA580C] font-sans antialiased">
      {/* Navigation Bar */}
      <LandingHeader
        isAuthenticated={signedIn}
        user={user}
        onSignOut={clearAuth}
      />

      <main>
        {/* 1. Hero & Interactive Offline Till Simulator */}
        <HeroSection />

        {/* 2. Payment Methods Partner Bar */}
        <PaymentBar />

        {/* 3. Value Headline & 7 Bento Cards */}
        <OverviewBento />

        {/* 4. Industry Switcher (Pharmacy, Boutique, Supermarket, Hardware) */}
        <IndustrySwitcher />

        {/* 5. 3-Step Setup & Bottom CTA Banner */}
        <HowItWorks />

        {/* 6. Features Directory with Filter Tabs */}
        <FeaturesSection />

        {/* 7. Transparent Fee Math & Turnover Calculator */}
        <PricingCalculator />

        {/* 8. Commercial Plans (Flex, Starter, Growth, Scale, Enterprise) */}
        <PricingSection
          plans={subscriptionPlans.data}
          isLoading={subscriptionPlans.isPending}
          isError={subscriptionPlans.isError}
          onRetry={() => void subscriptionPlans.refetch()}
        />

        {/* 9. Ghanaian Compliance Guarantees & Promises */}
        <AboutSection />

        {/* 10. Book a Demo Form + WhatsApp Connect */}
        <ContactSection />

        {/* 11. Heroic Pre-Footer CTA Banner */}
        <HeroicCTA />
      </main>

      {/* Floating WhatsApp Quick-Chat Action */}
      <WhatsAppPill />

      {/* Global Footer */}
      <LandingFooter />
    </div>
  );
}
