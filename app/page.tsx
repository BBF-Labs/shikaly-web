"use client";

import { WhatsAppPill } from "@/components/landing";
import { About } from "@/components/landing/home/about";
import { Contact } from "@/components/landing/home/contact";
import { Cta } from "@/components/landing/home/cta";
import { Features } from "@/components/landing/home/features";
import { Footer } from "@/components/landing/home/footer";
import { Hero } from "@/components/landing/home/hero";
import { HowItWorks } from "@/components/landing/home/how-it-works";
import { LandingNav } from "@/components/landing/home/landing-nav";
import { LandingShell } from "@/components/landing/home/landing-shell";
import { Pricing } from "@/components/landing/home/pricing";
import { Showcase } from "@/components/landing/home/showcase";
import { Stats } from "@/components/landing/home/stats";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { selectTillLocked, useAuthStore, useSignedIn } from "@/lib";

export default function LandingPage() {
  const hydrated = useIsHydrated();
  const isSignedIn = useSignedIn();
  const isTillLocked = useAuthStore(selectTillLocked);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const signedIn = hydrated && isSignedIn;
  const profileQuery = useProfileQuery(signedIn);

  return (
    <LandingShell>
      <span id="top" />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-(--lp-ember) focus:px-5 focus:py-3 focus:text-(--lp-ember-ink)"
      >
        Skip to content
      </a>
      <LandingNav
        signedIn={signedIn}
        userName={profileQuery.data?.name}
        onSignOut={clearAuth}
        tillLocked={hydrated && isTillLocked}
      />
      <main id="main">
        <Hero />
        <Showcase />
        <Features />
        <HowItWorks />
        <Stats />
        <Pricing />
        <About />
        <Contact />
        <Cta />
      </main>
      <WhatsAppPill />
      <Footer />
    </LandingShell>
  );
}
