"use client";

import type { ReactNode } from "react";

import { WhatsAppPill } from "@/components/landing";
import { Footer } from "@/components/landing/home/footer";
import { LandingNav } from "@/components/landing/home/landing-nav";
import { LandingShell } from "@/components/landing/home/landing-shell";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { selectTillLocked, useAuthStore, useSignedIn } from "@/lib";

export function PublicPageShell({ children }: { children: ReactNode }) {
  const hydrated = useIsHydrated();
  const isSignedIn = useSignedIn();
  const isTillLocked = useAuthStore(selectTillLocked);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const signedIn = hydrated && isSignedIn;
  const profileQuery = useProfileQuery(signedIn);

  return (
    <LandingShell>
      <span id="top" />
      <LandingNav
        signedIn={signedIn}
        userName={profileQuery.data?.name}
        onSignOut={clearAuth}
        tillLocked={hydrated && isTillLocked}
      />
      {children}
      <Footer />
      <WhatsAppPill />
    </LandingShell>
  );
}
