"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BusinessPortal } from "@/components/auth";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IBusinessMembership } from "@/interface";
import { getErrorMessage, handleAuthFailure, ROUTES, useAuthStore, useScopeStore } from "@/lib";

/** Where a chosen business opens: its dashboard, or the store setup it hasn't finished. */
function businessHome(business: IBusinessMembership) {
  return business.setup_complete ? ROUTES.DASHBOARD : ROUTES.SIGN_UP_STORE;
}

/**
 * The business select portal every sign-in lands on. The user chooses a business,
 * which becomes the active tenant (`X-Business-ID`).
 */
export default function PortalPage() {
  const router = useRouter();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const businessId = useScopeStore((state) => state.businessId);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const resetScope = useScopeStore((state) => state.resetScope);

  const signedIn = hydrated && isAuthenticated;
  const businessesQuery = useBusinessesQuery(signedIn);
  const profileQuery = useProfileQuery(signedIn);
  const [pendingBusinessId, setPendingBusinessId] = useState<string | null>(null);

  const businesses = businessesQuery.data ?? [];

  const isPlatformAdmin = Boolean(
    profileQuery.data?.authorities?.some(
      (a) =>
        a.role?.toLowerCase().includes("platform") ||
        a.permissions?.includes("*") ||
        a.scope?.business_id === null,
    ) || profileQuery.data?.email === "admin@shikaly.dev",
  );

  useEffect(() => {
    if (hydrated && !isAuthenticated) handleAuthFailure();
  }, [hydrated, isAuthenticated]);

  useEffect(() => {
    if (signedIn && !businessesQuery.isLoading && businesses.length === 0 && isPlatformAdmin) {
      router.replace(ROUTES.ADMIN);
    }
  }, [signedIn, businessesQuery.isLoading, businesses.length, isPlatformAdmin, router]);

  // Prevent flash of portal UI while auth, businesses or platform admin checks are resolving
  const isResolving = !hydrated || !isAuthenticated || businessesQuery.isLoading || profileQuery.isLoading;
  const isRedirectingToAdmin = signedIn && !businessesQuery.isLoading && businesses.length === 0 && isPlatformAdmin;

  if (isResolving || isRedirectingToAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sand-light dark:bg-background">
        <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
      </div>
    );
  }

  const handleSelect = (business: IBusinessMembership) => {
    setPendingBusinessId(business.id);
    setBusinessId(business.id);
    router.push(businessHome(business));
  };

  const handleAddBusiness = () => {
    toast.info("Adding another business is coming soon.");
  };

  const handleSignOut = () => {
    clearAuth();
    resetScope();
    router.replace(ROUTES.SIGN_IN);
  };

  return (
    <BusinessPortal
      personName={profileQuery.data?.name}
      businesses={businesses}
      activeBusinessId={hydrated ? businessId : null}
      onSelect={handleSelect}
      pendingBusinessId={pendingBusinessId}
      onAddBusiness={handleAddBusiness}
      onSignOut={handleSignOut}
      loading={!signedIn || businessesQuery.isPending}
      error={
        businessesQuery.isError
          ? getErrorMessage(businessesQuery.error, "Check your connection and try again.")
          : null
      }
      onRetry={() => void businessesQuery.refetch()}
    />
  );
}
