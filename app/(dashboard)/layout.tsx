"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import {
  BranchBadge,
  BranchBusinessSwitcher,
  DashboardLoadError,
  DashboardShell,
  DashboardSkeleton,
} from "@/components/dashboard";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IBranch, IBusinessMembership, TMembershipRole } from "@/interface";
import { LoaderCircle } from "lucide-react";
import { describeRequestError, ROUTES, SCOPE_ALL_VALUE, useAuthStore, useScopeStore } from "@/lib";

/** Roles that work in one branch and see it as a fixed badge. */
const BRANCH_BOUND_ROLES: TMembershipRole[] = ["cashier", "stock_clerk"];
/** Roles that may look across every branch at once. */
const ALL_BRANCHES_ROLES: TMembershipRole[] = ["owner", "business_administrator"];

function isBranchBound(membership: IBusinessMembership): boolean {
  return BRANCH_BOUND_ROLES.includes(membership.role) || !!membership.branch_id;
}

/**
 * The branch the dashboard should show: a branch-bound person's own branch; otherwise the stored
 * choice when it's still valid, falling back to every branch (owners, admins) or the main branch.
 */
function resolveBranchId(membership: IBusinessMembership, branches: IBranch[], stored: string): string {
  const main = branches.find((branch) => branch.is_main) ?? branches[0];
  const allowAll = ALL_BRANCHES_ROLES.includes(membership.role);
  const fallback = allowAll ? SCOPE_ALL_VALUE : (main?.id ?? "");

  if (isBranchBound(membership)) return membership.branch_id ?? main?.id ?? "";
  if (stored === SCOPE_ALL_VALUE) return fallback;
  if (branches.some((branch) => branch.id === stored)) return stored;
  return fallback;
}

/**
 * The signed-in frame. Owns the session guard, which business and branch are in view, and the
 * redirects to the portal (more than one business, none chosen) or the store setup step.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const hydrated = useIsHydrated();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const setBusinessId = useScopeStore((state) => state.setBusinessId);
  const setBranchId = useScopeStore((state) => state.setBranchId);
  const resetScope = useScopeStore((state) => state.resetScope);

  const signedIn = hydrated && isAuthenticated;
  const businesses = useBusinessesQuery(signedIn);
  const profile = useProfileQuery(signedIn);

  const memberships = businesses.data;
  const membership =
    memberships?.find((candidate) => candidate.id === businessId) ??
    (memberships?.length === 1 ? memberships[0] : undefined);
  const branches = useBranchesQuery(membership?.id ?? "");

  let redirectTo: string | null = null;
  if (hydrated && !isAuthenticated) redirectTo = ROUTES.SIGN_IN;
  else if (memberships && !membership) redirectTo = ROUTES.PORTAL;
  else if (membership && membership.setup_complete === false) redirectTo = ROUTES.SIGN_UP_STORE;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  // Remember the business a single-business person landed in.
  useEffect(() => {
    if (membership && !redirectTo && businessId !== membership.id) setBusinessId(membership.id);
  }, [membership, redirectTo, businessId, setBusinessId]);

  const businessInScope = !!membership && businessId === membership.id;
  const resolvedBranchId =
    membership && branches.data ? resolveBranchId(membership, branches.data, branchId) : null;

  useEffect(() => {
    if (businessInScope && resolvedBranchId !== null && resolvedBranchId !== branchId) {
      setBranchId(resolvedBranchId);
    }
  }, [businessInScope, resolvedBranchId, branchId, setBranchId]);

  const handleSignOut = () => {
    clearAuth();
    resetScope();
    queryClient.clear();
    router.replace(ROUTES.SIGN_IN);
  };

  if (businesses.isError) {
    return (
      <DashboardLoadError
        message={describeRequestError(businesses.error)}
        onRetry={() => void businesses.refetch()}
        retrying={businesses.isFetching}
        onSignOut={handleSignOut}
      />
    );
  }

  if (!signedIn || Boolean(redirectTo)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <LoaderCircle className="size-8 animate-spin text-forest dark:text-mint" />
      </div>
    );
  }

  const branchesSettled = branches.isError || (resolvedBranchId !== null && branchId === resolvedBranchId);
  if (!membership || !businessInScope || !branchesSettled || profile.isPending) {
    return <DashboardSkeleton />;
  }

  const branchList = branches.data ?? [];
  const membershipList = memberships ?? [];

  const handleSelectBusiness = (newBusinessId: string) => {
    if (newBusinessId === businessId) return;
    setBusinessId(newBusinessId);
    setBranchId(SCOPE_ALL_VALUE);
    queryClient.invalidateQueries();
  };

  const branchControl = (
    <BranchBusinessSwitcher
      business={membership}
      businesses={membershipList}
      branches={branchList}
      activeBranchId={branchId}
      onSelectBranch={setBranchId}
      onSelectBusiness={handleSelectBusiness}
      allowAll={ALL_BRANCHES_ROLES.includes(membership.role)}
      isBranchBound={isBranchBound(membership)}
      onAddBranch={() => router.push(ROUTES.SETTINGS)}
      variant="header"
    />
  );

  const sidebarBranchControl = (
    <BranchBusinessSwitcher
      business={membership}
      businesses={membershipList}
      branches={branchList}
      activeBranchId={branchId}
      onSelectBranch={setBranchId}
      onSelectBusiness={handleSelectBusiness}
      allowAll={ALL_BRANCHES_ROLES.includes(membership.role)}
      isBranchBound={isBranchBound(membership)}
      onAddBranch={() => router.push(ROUTES.SETTINGS)}
      variant="sidebar"
    />
  );

  return (
    <DashboardShell
      businessName={membership.name}
      canSwitchBusiness={membershipList.length > 1}
      branchControl={branchControl}
      sidebarBranchControl={sidebarBranchControl}
      userName={profile.data?.name ?? "Your account"}
      userContact={profile.data?.email ?? profile.data?.phone}
      role={membership.role}
      pathname={pathname}
      onStartSelling={() => router.push(ROUTES.POS)}
      onComingSoon={(label) => toast.info(`${label} is coming soon.`)}
      onSignOut={handleSignOut}
    >
      {children}
    </DashboardShell>
  );
}
