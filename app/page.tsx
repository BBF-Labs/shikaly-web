import type { Metadata } from "next";
import {
  LandingHeader,
  HeroSection,
  PaymentBar,
  OverviewBento,
  IndustrySwitcher,
  HowItWorks,
  FeaturesSection,
  PricingCalculator,
  PricingSection,
  AboutSection,
  ContactSection,
  HeroicCTA,
  WhatsAppPill,
  LandingFooter,
} from "@/components/landing";

export const metadata: Metadata = {
  title: "Shikaly — Sell more. Worry less. Grow every day.",
  description:
    "One simple app for your sales, stock and money. It keeps working when the internet goes off, and tells you what's happening in every shop.",
};

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#FAF7F2] text-[#141514] selection:bg-[#EA580C]/20 selection:text-[#EA580C] font-sans antialiased">
      {/* Navigation Bar */}
      <LandingHeader />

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

        {/* 8. Pricing Section (Pilot, Business, Enterprise) */}
        <PricingSection />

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
