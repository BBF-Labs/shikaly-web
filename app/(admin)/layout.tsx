"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Building2, LoaderCircle, LogOut, Shield, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect } from "react";

import { AuthShell } from "@/components/auth";
import { ThemeToggle } from "@/components/dashboard";
import { BrandLockup } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import {
  handleAuthFailure,
  isPlatformOrSystemAdmin,
  ROUTES,
  useAuthStore,
  useScopeStore,
} from "@/lib";
import { cn, initialsFromName } from "@/lib/utils";

export default function AdminRouteGroupLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const locked = useAuthStore((state) => state.locked);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const resetScope = useScopeStore((state) => state.resetScope);

  const signedIn = hydrated && isAuthenticated && !locked;
  const profileQuery = useProfileQuery(signedIn);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      handleAuthFailure({ redirectUrl: ROUTES.ADMIN });
    }
  }, [hydrated, isAuthenticated]);

  useEffect(() => {
    if (hydrated && isAuthenticated && locked) router.replace(ROUTES.CASHIER_PIN_SIGN_IN);
  }, [hydrated, isAuthenticated, locked, router]);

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

  if (!hydrated || !isAuthenticated || locked || profileQuery.isLoading || !isPlatformAdmin) {
    return (
      <AuthShell variant="app">
        <div role="status" aria-label="Loading" className="flex min-h-dvh items-center justify-center">
          <LoaderCircle className="size-8 animate-spin text-(--lp-muted)" aria-hidden="true" />
        </div>
      </AuthShell>
    );
  }

  const links = [
    { href: ROUTES.ADMIN, label: "Businesses and queues", icon: Building2 },
    { href: ROUTES.ROLES, label: "Roles", icon: Shield },
    { href: ROUTES.PERMISSIONS, label: "Permissions", icon: ShieldCheck },
  ];

  return (
    <AuthShell variant="app">
      <div className="flex min-h-dvh flex-col bg-(--lp-bg) text-(--lp-ink)">
        <header className="sticky top-0 z-40 bg-(--lp-bg)">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <BrandLockup inverse size="md" href={ROUTES.ADMIN} wrapperClassName="lp-logo-on-dark" />
              <BrandLockup size="md" href={ROUTES.ADMIN} wrapperClassName="lp-logo-on-light" />
              <span className="hidden rounded-full bg-(--lp-ink) px-3 py-1 text-sm font-medium text-(--lp-bg) sm:inline">Platform admin</span>
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <span className="hidden items-center gap-2 rounded-full bg-(--lp-surface) py-1 pr-4 pl-1 sm:flex">
                <span className="grid size-8 place-items-center rounded-full bg-(--lp-ember) text-sm font-semibold text-(--lp-ember-ink)">
                  {profile?.name ? initialsFromName(profile.name) : "SA"}
                </span>
                <span className="max-w-40 truncate text-sm font-medium">{profile?.name ?? "Administrator"}</span>
              </span>
              <Button variant="outline" size="sm" onClick={handleSignOut} className="h-10 gap-1.5 rounded-full" aria-label="Sign out">
                <LogOut className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </div>
          </div>

          <nav aria-label="Admin sections" className="mx-auto max-w-7xl overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8">
            <ul className="flex w-max gap-1 rounded-full bg-(--lp-surface) p-1">
              {links.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap outline-none transition-[background-color,transform] duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
                        active ? "bg-(--lp-ink) text-(--lp-bg)" : "hover:bg-(--lp-raise)",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </AuthShell>
  );
}
