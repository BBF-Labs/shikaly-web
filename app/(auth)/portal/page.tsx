"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { BusinessPortal } from "@/components/auth";
import { CreateBusinessDialog } from "@/components/dashboard";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import {
  useBusinessesQuery,
  useCreateBusinessMutation,
} from "@/hooks/use-tenancy";
import type { IBusinessMembership } from "@/interface";
import {
  getErrorMessage,
  handleAuthFailure,
  isPlatformOrSystemAdmin,
  ROUTES,
  useAuthStore,
  useScopeStore,
  useSignedIn,
} from "@/lib";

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
  const isSignedIn = useSignedIn();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const businessId = useScopeStore((state) => state.businessId);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const resetScope = useScopeStore((state) => state.resetScope);

  const signedIn = hydrated && isSignedIn;
  const businessesQuery = useBusinessesQuery(signedIn);
  const profileQuery = useProfileQuery(signedIn);
  const [pendingBusinessId, setPendingBusinessId] = useState<string | null>(
    null,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const createBusiness = useCreateBusinessMutation();

  const businesses = businessesQuery.data ?? [];

  const isPlatformAdmin = isPlatformOrSystemAdmin(profileQuery.data);

  // If the user has a single business with incomplete setup, or an active business with incomplete setup, route to setup wizard
  const activeMembership = businesses.find((b) => b.id === businessId);
  const incompleteTarget =
    (activeMembership && !activeMembership.setup_complete
      ? activeMembership
      : null) ??
    (businesses.length === 1 && !businesses[0].setup_complete
      ? businesses[0]
      : null);

  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated) {
      handleAuthFailure();
      return;
    }
    // A locked till keeps its session for the PIN screen; choosing a business needs a password sign-in.
    if (!isSignedIn) router.replace(`${ROUTES.SIGN_IN}?redirect=${encodeURIComponent(ROUTES.PORTAL)}`);
  }, [hydrated, isAuthenticated, isSignedIn, router]);

  useEffect(() => {
    // Platform and system administrators solely route to the platform admin console.
    // Business administrators, owners, and merchants always proceed to the business portal.
    if (signedIn && !profileQuery.isLoading && isPlatformAdmin) {
      router.replace(ROUTES.ADMIN);
    }
  }, [signedIn, profileQuery.isLoading, isPlatformAdmin, router]);

  useEffect(() => {
    if (signedIn && !businessesQuery.isLoading && incompleteTarget) {
      if (businessId !== incompleteTarget.id) {
        setBusinessId(incompleteTarget.id);
      }
      router.replace(ROUTES.SIGN_UP_STORE);
    }
  }, [
    signedIn,
    businessesQuery.isLoading,
    incompleteTarget,
    businessId,
    setBusinessId,
    router,
  ]);

  // Prevent flash of portal UI while auth, businesses, platform admin, or setup checks are resolving
  const isRedirectingToSetup =
    signedIn && !businessesQuery.isLoading && Boolean(incompleteTarget);
  const isRedirectingToAdmin =
    signedIn && !profileQuery.isLoading && isPlatformAdmin;
  const isResolving =
    !hydrated ||
    !isSignedIn ||
    businessesQuery.isLoading ||
    profileQuery.isLoading;

  if (isResolving || isRedirectingToAdmin || isRedirectingToSetup) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-(--lp-bg)">
        <LoaderCircle className="size-8 animate-spin text-(--lp-ink)" />
      </div>
    );
  }

  const handleSelect = (business: IBusinessMembership) => {
    setPendingBusinessId(business.id);
    setBusinessId(business.id);
    router.push(businessHome(business));
  };

  const handleAddBusiness = () => {
    createBusiness.reset();
    setCreateOpen(true);
  };

  const handleSignOut = () => {
    clearAuth();
    resetScope();
    router.replace(ROUTES.SIGN_IN);
  };

  const handleCreateBusiness = (name: string) => {
    createBusiness.mutate(
      { name },
      {
        onSuccess: (created) => {
          setCreateOpen(false);
          setBusinessId(created.id);
          router.push(ROUTES.SIGN_UP_STORE);
        },
      },
    );
  };

  return (
    <>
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
            ? getErrorMessage(
                businessesQuery.error,
                "Check your connection and try again.",
              )
            : null
        }
        onRetry={() => void businessesQuery.refetch()}
      />
      <CreateBusinessDialog
        key={`create-business-${createOpen}`}
        open={createOpen}
        onOpenChange={setCreateOpen}
        pending={createBusiness.isPending}
        error={createBusiness.error}
        onSubmit={handleCreateBusiness}
      />
    </>
  );
}
