import type { Metadata } from "next";
import {
  LandingHeader,
  HeroSection,
  PaymentBar,
  OverviewBento,
  HowItWorks,
  FeaturesSection,
  PricingSection,
  AboutSection,
  ContactSection,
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
        {/* Page 1: Hero & Real-Time Store Graphic */}
        <HeroSection />

        {/* Page 1: Payment Methods Partner Bar */}
        <PaymentBar />

        {/* Page 1: Value Headline & 7 Bento Cards */}
        <OverviewBento />

        {/* Page 1: 3-Step Setup & Bottom CTA Banner */}
        <HowItWorks />

        {/* Page 2: Features Section (Everything Shikaly Does) */}
        <FeaturesSection />

        {/* Page 3: Pricing Section (Start free. Grow when you're ready.) */}
        <PricingSection />

        {/* Page 4: About Us Section (Made for the shops that keep Ghana running) */}
        <AboutSection />

        {/* Page 5: Say Hello / Book a Demo Form */}
        <ContactSection />
      </main>

      {/* Global Footer */}
      <LandingFooter />
    </div>
  );
}
