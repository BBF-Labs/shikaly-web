"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  LoaderCircle,
  LogOut,
  Shield,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect } from "react";

import { ThemeToggle } from "@/components/dashboard";
import { BrandLockup } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import {
  handleAuthFailure,
  isPlatformOrSystemAdmin,
  ROUTES,
  useAuthStore,
  useScopeStore,
} from "@/lib";
import { initialsFromName } from "@/lib/utils";

export default function AdminRouteGroupLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const resetScope = useScopeStore((state) => state.resetScope);

  const signedIn = hydrated && isAuthenticated;
  const profileQuery = useProfileQuery(signedIn);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      handleAuthFailure({ redirectUrl: ROUTES.ADMIN });
    }
  }, [hydrated, isAuthenticated]);

  const profile = profileQuery.data;

  // Platform administrator verification check — strictly for platform and system admins
  const isPlatformAdmin = isPlatformOrSystemAdmin(profile);

  // Non-platform admins visiting the platform admin console are automatically redirected to the business portal
  useEffect(() => {
    if (signedIn && !profileQuery.isLoading && !isPlatformAdmin) {
      router.replace(ROUTES.PORTAL);
    }
  }, [signedIn, profileQuery.isLoading, isPlatformAdmin, router]);

  const handleSignOut = () => {
    clearAuth();
    resetScope();
    queryClient.clear();
    router.replace(ROUTES.SIGN_IN);
  };

  // State 1: Hydrating or Unauthenticated -> Zero flash, clean loader while redirecting to sign-in
  if (!hydrated || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
      </div>
    );
  }

  // State 2: Authenticated, verifying IAM profile -> Clean layout skeleton with zero flash of unauthorized UI
  if (profileQuery.isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <header className="h-16 border-b border-border/60 px-6 flex items-center justify-between">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-8 w-24" />
        </header>
        <main className="mx-auto max-w-7xl w-full p-8 space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </main>
      </div>
    );
  }

  // State 3: Authenticated, but lacking platform admin authorities -> Redirecting to business portal
  if (!isPlatformAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
      </div>
    );
  }

  // State 4: Fully verified platform admin -> Render console frame and content
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Top Console Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href={ROUTES.ADMIN} className="flex items-center gap-2.5 transition-opacity hover:opacity-90">
              <BrandLockup />
              <Badge variant="outline" className="gap-1 font-mono text-[10px] text-primary">
                <Terminal className="size-2.5" aria-hidden="true" />
                Console
              </Badge>
            </Link>

            <nav className="hidden md:flex items-center gap-2">
              <Button
                variant={pathname === ROUTES.ADMIN ? "forest" : "outline"}
                size="sm"
                onClick={() => router.push(ROUTES.ADMIN)}
              >
                <Building2 className="size-3.5" aria-hidden="true" />
                <span>Tenants & Queues</span>
              </Button>

              <Button
                variant={pathname === ROUTES.ROLES ? "forest" : "outline"}
                size="sm"
                onClick={() => router.push(ROUTES.ROLES)}
              >
                <Shield className="size-3.5" aria-hidden="true" />
                <span>IAM Roles</span>
              </Button>

              <Button
                variant={pathname === ROUTES.PERMISSIONS ? "forest" : "outline"}
                size="sm"
                onClick={() => router.push(ROUTES.PERMISSIONS)}
              >
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                <span>Permissions Matrix</span>
              </Button>
            </nav>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5">
              <Badge variant="success" className="gap-1 font-mono text-[11px] uppercase tracking-wider">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                Cluster Live
              </Badge>
            </div>

            <ThemeToggle />

            <div className="h-4 w-px bg-border/60" />

            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-full bg-forest text-xs font-bold text-mint font-mono shadow-xs">
                {profile?.name ? initialsFromName(profile.name) : "SA"}
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-semibold text-foreground leading-tight">
                  {profile?.name ?? "Administrator"}
                </span>
                <span className="font-mono text-[10px] text-stone dark:text-muted-foreground leading-tight">
                  System Operator
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="h-8 gap-1 text-xs text-stone hover:text-foreground"
              aria-label="Sign out"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Administrative Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
