import type { Metadata } from "next";
import {
  LandingHeader,
  CountdownTimer,
  ProductPreview,
  FeatureGrid,
  RoadmapTimeline,
  WaitlistForm,
  FaqAccordion,
  LandingFooter,
} from "@/components/landing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, ShieldCheck, Zap, Store } from "lucide-react";

export const metadata: Metadata = {
  title: "We Launch Soon | Shikaly — Ghana's Modern Business Operating System",
  description:
    "Shikaly brings offline-first POS, real-time multi-branch inventory, instant Paystack & MoMo checkout, and GRA E-VAT compliant receipts to growing businesses across Ghana.",
};

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-[#07090e] text-foreground selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Background radial gradient mesh */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-gradient-to-tr from-emerald-600/15 via-teal-500/10 to-transparent blur-[120px]" />
        <div className="absolute top-[40%] -left-40 h-[500px] w-[600px] rounded-full bg-emerald-600/10 blur-[130px]" />
        <div className="absolute top-[60%] -right-40 h-[500px] w-[600px] rounded-full bg-teal-600/10 blur-[130px]" />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <LandingHeader />

        <main className="flex-1">
          {/* Hero Section */}
          <section className="relative pt-20 pb-24 sm:pt-28 sm:pb-32 overflow-hidden">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-400 backdrop-blur-md mb-8 shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>The Operating System for Ghanaian Retail & Commerce</span>
                <span className="hidden sm:inline text-emerald-400/50">·</span>
                <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                  Built by BetaForge Labs
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight text-white max-w-5xl mx-auto leading-[1.08]">
                WE LAUNCH SOON<span className="text-emerald-400">.</span>
                <br />
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Ghanaian Commerce, Upgraded.
                </span>
              </h1>

              {/* Value Proposition Subtitle */}
              <p className="mt-6 text-base sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                Lightning-fast <strong className="text-white font-medium">offline-first POS</strong>, real-time{" "}
                <strong className="text-white font-medium">multi-branch inventory</strong>, instant{" "}
                <strong className="text-white font-medium">Paystack & MoMo push checkout</strong>, and{" "}
                <strong className="text-white font-medium">GRA E-VAT compliant receipts</strong>. No more lost sales during network cuts or Dumsor.
              </p>

              {/* Countdown Section */}
              <div className="mt-12 mb-10">
                <p className="text-xs font-mono font-semibold uppercase tracking-widest text-muted-foreground mb-4">
                  Official Public Launch Ticking Down
                </p>
                <CountdownTimer />
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
                <a
                  href="#waitlist"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="flex items-center gap-2">
                    Request VIP Early Access
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </a>
                <a
                  href="#product"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] px-8 py-4 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/[0.08] hover:border-white/25"
                >
                  Explore Live Software Preview
                </a>
              </div>

              {/* Trust Indicators */}
              <div className="mt-14 pt-8 border-t border-white/[0.08] max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs text-muted-foreground">
                <span className="flex items-center gap-2 text-white/80">
                  <Zap className="h-4 w-4 text-emerald-400" />
                  Offline Sales Guaranteed
                </span>
                <span className="flex items-center gap-2 text-white/80">
                  <Store className="h-4 w-4 text-teal-400" />
                  Unified Multi-Branch
                </span>
                <span className="flex items-center gap-2 text-white/80">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Double-Entry Pesewas Ledger
                </span>
              </div>
            </div>
          </section>

          {/* Product Capabilities Section */}
          <section id="product" className="py-16 relative">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-12">
                <Badge
                  variant="outline"
                  className="mb-3 border-emerald-500/30 bg-emerald-500/10 text-emerald-400 px-3 py-1 text-xs"
                >
                  Interactive Architecture Preview
                </Badge>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                  Experience Shikaly Before Public Release.
                </h2>
                <p className="mt-3 text-base text-muted-foreground max-w-2xl mx-auto">
                  Click through the live terminal tabs below to explore how Shikaly handles everyday sales, multi-branch inventory, mobile payments, and financial auditing.
                </p>
              </div>

              <ProductPreview />
            </div>
          </section>

          {/* Feature Grid Section */}
          <FeatureGrid />

          {/* Roadmap Timeline Section */}
          <RoadmapTimeline />

          {/* Waitlist Form Section */}
          <WaitlistForm />

          {/* FAQ Section */}
          <FaqAccordion />
        </main>

        <LandingFooter />
      </div>
    </div>
  );
}
