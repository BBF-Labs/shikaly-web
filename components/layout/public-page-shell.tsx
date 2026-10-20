"use client";

import type { ReactNode } from "react";

import { LandingFooter, LandingHeader } from "@/components/landing";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { useAuthStore } from "@/lib";

/** The landing header and footer around a public page, signed in or not. */
export function PublicPageShell({ children }: { children: ReactNode }) {
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const signedIn = hydrated && isAuthenticated;
  const profileQuery = useProfileQuery(signedIn);
  const user = profileQuery.data
    ? { name: profileQuery.data.name, email: profileQuery.data.email }
    : null;

  return (
    <div className="relative min-h-screen bg-[#FAF7F2] font-sans text-[#141514] antialiased selection:bg-[#EA580C]/20 selection:text-[#EA580C]">
      <LandingHeader
        isAuthenticated={signedIn}
        user={user}
        onSignOut={clearAuth}
      />
      {children}
      <LandingFooter />
    </div>
  );
}
