"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AuthShell, PasskeyEnrollModal } from "@/components/auth";
import {
  BranchBadge,
  BranchBusinessSwitcher,
  DashboardLoadError,
  DashboardShell,
  AddBranchDialog,
  CreateBusinessDialog,
  DashboardSkeleton,
  PlanLimitDialog,
} from "@/components/dashboard";
import { PushPrompt } from "@/components/layout/push-prompt";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useNotificationFeed } from "@/hooks/use-notifications";
import { useIdleLock } from "@/hooks/use-idle-lock";
import {
  useAuthoritiesQuery,
  useProfileQuery,
  useRegisterPasskeyMutation,
} from "@/hooks/use-profile";
import { usePlanLimitGuard } from "@/hooks/use-plan-limits";
import {
  useBranchesQuery,
  useBusinessesQuery,
  useCreateBranchMutation,
  useCreateBusinessMutation,
} from "@/hooks/use-tenancy";
import type {
  IAuthority,
  IBranch,
  IBusinessMembership,
  ICreateBranchRequest,
  TMembershipRole,
} from "@/interface";
import {
  browserSupportsWebAuthn,
  can,
  canAccessBackOffice,
  clearSessionQueries,
  describeRequestError,
  getItem,
  isBusinessAdmin,
  PasskeyError,
  resolveEffectiveScope,
  usePlanLimitStore,
  ROUTES,
  SCOPE_ALL_VALUE,
  SUBSCRIPTIONS_MANAGE_PERMISSION,
  setItem,
  STORAGE_KEYS,
  useAuthStore,
  userAgentLabel,
  useScopeStore,
} from "@/lib";

/** Roles that work in one branch and see it as a fixed badge. */
const BRANCH_BOUND_ROLES: TMembershipRole[] = ["cashier", "stock_clerk"];
/** Roles that may look across every branch at once. */
const ALL_BRANCHES_ROLES: TMembershipRole[] = [
  "owner",
  "business_administrator",
];

function isBranchBound(membership: IBusinessMembership, userAuthorities?: IAuthority[]): boolean {
  if (userAuthorities && userAuthorities.length > 0) {
    const scope = resolveEffectiveScope(userAuthorities);
    return scope.level === "branch" || !!membership.branch_id;
  }
  return BRANCH_BOUND_ROLES.includes(membership.role) || !!membership.branch_id;
}

function canSeeAllBranches(membership: IBusinessMembership, userAuthorities?: IAuthority[]): boolean {
  if (userAuthorities && userAuthorities.length > 0) {
    return resolveEffectiveScope(userAuthorities).isAllBranches || can(userAuthorities, "*") || isBusinessAdmin(userAuthorities);
  }
  return ALL_BRANCHES_ROLES.includes(membership.role);
}

/**
 * The branches this person may switch between: all of them for owners and admins, otherwise only the
 * ones they're assigned to, unless a business-wide role gives them the rest.
 */
function visibleBranchesFor(
  membership: IBusinessMembership,
  branches: IBranch[],
  userAuthorities?: IAuthority[],
): IBranch[] {
  if (canSeeAllBranches(membership, userAuthorities)) return branches;
  if (isBranchBound(membership, userAuthorities)) {
    const own = branches.filter((branch) => branch.id === membership.branch_id);
    return own.length > 0 ? own : branches.slice(0, 1);
  }
  const assigned = new Set(
    (userAuthorities ?? []).map((authority) => authority.scope.branch_id).filter((id): id is string => !!id),
  );
  const businessWide = (userAuthorities ?? []).some((authority) => authority.scope.business_id !== null && authority.scope.branch_id === null);
  if (assigned.size > 0 && !businessWide) return branches.filter((branch) => assigned.has(branch.id));
  return branches;
}

/**
 * The branch the dashboard should show. One branch means that branch. Owners and admins keep the
 * last branch they used (or "all branches", when they last chose it) and start on the main branch;
 * everyone else stays inside the branches they can see.
 */
function resolveBranchId(
  membership: IBusinessMembership,
  branches: IBranch[],
  stored: string,
  userAuthorities?: IAuthority[],
): string {
  const main = branches.find((branch) => branch.is_main) ?? branches[0];
  const visible = visibleBranchesFor(membership, branches, userAuthorities);
  if (visible.length === 1) return visible[0].id;
  if (isBranchBound(membership, userAuthorities)) return membership.branch_id ?? main?.id ?? "";
  if (stored === SCOPE_ALL_VALUE && canSeeAllBranches(membership, userAuthorities)) return SCOPE_ALL_VALUE;
  if (visible.some((branch) => branch.id === stored)) return stored;
  return visible.find((branch) => branch.is_main)?.id ?? visible[0]?.id ?? main?.id ?? "";
}

/**
 * The signed-in frame. Owns the session guard, which business and branch are in view, and the
 * redirects to the portal (more than one business, none chosen) or the store setup step.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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

  const planLimit = usePlanLimitStore((state) => state.limit);
  const dismissPlanLimit = usePlanLimitStore((state) => state.dismiss);
  const branchLimit = usePlanLimitGuard("branches");
  const authorities = useAuthoritiesQuery(
    businessId || undefined,
    !!businessId,
  );

  const [showPasskeyNudge, setShowPasskeyNudge] = useState(false);
  const [addBranchOpen, setAddBranchOpen] = useState(false);
  const [createBusinessOpen, setCreateBusinessOpen] = useState(false);
  const createBranch = useCreateBranchMutation();
  const createBusiness = useCreateBusinessMutation();
  const registerPasskey = useRegisterPasskeyMutation();

  const signedIn = hydrated && isAuthenticated;
  const businesses = useBusinessesQuery(signedIn);
  const profile = useProfileQuery(signedIn);
  const notificationFeed = useNotificationFeed(signedIn);

  useEffect(() => {
    if (!hydrated || !signedIn) return;
    if (!profile.data || (profile.data.passkeys_count ?? 0) > 0) return;
    if (!browserSupportsWebAuthn()) return;

    const snoozedUntil = getItem<number>(
      STORAGE_KEYS.PASSKEY_NUDGE_SNOOZED_UNTIL,
    );
    if (snoozedUntil && Date.now() < snoozedUntil) return;

    const timer = setTimeout(() => {
      setShowPasskeyNudge(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, [hydrated, signedIn, profile.data]);

  const handleEnrollPasskeyNudge = async () => {
    try {
      const deviceName = userAgentLabel(
        typeof navigator !== "undefined" ? navigator.userAgent : null,
      );
      await registerPasskey.mutateAsync(deviceName);
      toast.success(
        "Passkey saved! You can now sign in with one tap on this device.",
      );
      setShowPasskeyNudge(false);
    } catch (caught) {
      if (caught instanceof PasskeyError) {
        if (caught.reason === "cancelled") {
          toast.info("Passkey setup was cancelled.");
        } else {
          toast.error(caught.message);
        }
      } else {
        toast.error(
          "Couldn't create the passkey. You can set it up anytime in profile settings.",
        );
      }
    }
  };

  const handleDismissPasskeyNudge = () => {
    setShowPasskeyNudge(false);
    setItem(
      STORAGE_KEYS.PASSKEY_NUDGE_SNOOZED_UNTIL,
      Date.now() + 30 * 24 * 60 * 60 * 1000,
    );
  };

  const memberships = businesses.data;
  const membership =
    memberships?.find((candidate) => candidate.id === businessId) ??
    (memberships?.length === 1 ? memberships[0] : undefined);
  const branches = useBranchesQuery(membership?.id ?? "");

  const userAuthorities = authorities.data ?? profile.data?.authorities;
  const hasAuthorities = Boolean(userAuthorities && userAuthorities.length > 0);
  const backOfficeAllowed = hasAuthorities
    ? canAccessBackOffice(userAuthorities)
    : (membership ? (membership.role !== "cashier" && membership.role !== "stock_clerk") : true);

  let redirectTo: string | null = null;
  if (hydrated && !isAuthenticated) redirectTo = ROUTES.SIGN_IN;
  else if (memberships && !membership) redirectTo = ROUTES.PORTAL;
  else if (membership && membership.setup_complete === false)
    redirectTo = ROUTES.SIGN_UP_STORE;
  else if (membership && hasAuthorities && !backOfficeAllowed)
    redirectTo = ROUTES.POS;
  else if (membership && !hasAuthorities && (membership.role === "cashier" || membership.role === "stock_clerk"))
    redirectTo = ROUTES.POS;

  useIdleLock({
    timeoutMs: 15 * 60 * 1000,
    enabled: signedIn,
    onIdle: () => {
      clearSessionQueries(queryClient);
      router.replace(ROUTES.CASHIER_PIN_SIGN_IN);
    },
  });

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  // Remember the business a single-business person landed in.
  useEffect(() => {
    if (membership && !redirectTo && businessId !== membership.id)
      setBusinessId(membership.id);
  }, [membership, redirectTo, businessId, setBusinessId]);

  const businessInScope = !!membership && businessId === membership.id;
  const resolvedBranchId =
    membership && branches.data
      ? resolveBranchId(membership, branches.data, branchId, userAuthorities)
      : null;

  useEffect(() => {
    if (
      businessInScope &&
      resolvedBranchId !== null &&
      resolvedBranchId !== branchId
    ) {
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

  const branchesSettled =
    branches.isError ||
    (resolvedBranchId !== null && branchId === resolvedBranchId);
  if (
    !membership ||
    !businessInScope ||
    !branchesSettled ||
    profile.isPending
  ) {
    return <DashboardSkeleton />;
  }

  const branchList = branches.data ?? [];
  const membershipList = memberships ?? [];

  const handleAddBranch = () => {
    if (branchLimit.guard?.reached) branchLimit.showLimitDialog();
    else {
      createBranch.reset();
      setAddBranchOpen(true);
    }
  };

  const handleCreateBranch = (data: ICreateBranchRequest) => {
    createBranch.mutate(
      { businessId, data },
      {
        onSuccess: (branch) => {
          setAddBranchOpen(false);
          setBranchId(branch.id);
          toast.success(`${branch.name} added.`);
        },
      },
    );
  };

  const handleCreateBusiness = (name: string) => {
    createBusiness.mutate(
      { name },
      {
        onSuccess: (created) => {
          setCreateBusinessOpen(false);
          setBusinessId(created.id);
          setBranchId("");
          queryClient.invalidateQueries();
          router.push(ROUTES.SIGN_UP_STORE);
        },
      },
    );
  };

  const handleSelectBusiness = (newBusinessId: string) => {
    if (newBusinessId === businessId) return;
    setBusinessId(newBusinessId);
    setBranchId("");
    queryClient.invalidateQueries();
  };

  const switchableBranches = visibleBranchesFor(membership, branchList, userAuthorities);
  const allowAllBranches = canSeeAllBranches(membership, userAuthorities) && switchableBranches.length > 1;
  const branchBound =
    isBranchBound(membership, userAuthorities) ||
    (!canSeeAllBranches(membership, userAuthorities) && switchableBranches.length < branchList.length);

  const branchControl = (
    <BranchBusinessSwitcher
      business={membership}
      businesses={membershipList}
      branches={switchableBranches}
      activeBranchId={branchId}
      onSelectBranch={setBranchId}
      onSelectBusiness={handleSelectBusiness}
      allowAll={allowAllBranches}
      isBranchBound={branchBound}
      onAddBranch={handleAddBranch}
      onCreateBusiness={() => {
        createBusiness.reset();
        setCreateBusinessOpen(true);
      }}
      branchLimitReached={branchLimit.guard?.reached ?? false}
      variant="header"
    />
  );

  const sidebarBranchControl = (
    <BranchBusinessSwitcher
      business={membership}
      businesses={membershipList}
      branches={switchableBranches}
      activeBranchId={branchId}
      onSelectBranch={setBranchId}
      onSelectBusiness={handleSelectBusiness}
      allowAll={allowAllBranches}
      isBranchBound={branchBound}
      onAddBranch={handleAddBranch}
      onCreateBusiness={() => {
        createBusiness.reset();
        setCreateBusinessOpen(true);
      }}
      branchLimitReached={branchLimit.guard?.reached ?? false}
      variant="sidebar"
    />
  );

  return (
    <AuthShell variant="app">
      <DashboardShell
        businessName={membership.name}
        canSwitchBusiness={membershipList.length > 1}
        branchControl={branchControl}
        sidebarBranchControl={sidebarBranchControl}
        userName={profile.data?.name ?? "Your account"}
        userSeed={profile.data?.id}
        userContact={profile.data?.email ?? profile.data?.phone}
        role={membership.role}
        authorities={userAuthorities}
        pathname={pathname}
        notifications={notificationFeed.items}
        unreadNotificationsCount={notificationFeed.unreadCount}
        onNotificationClick={notificationFeed.markRead}
        onMarkAllNotificationsRead={notificationFeed.markAllRead}
        onStartSelling={() => router.push(ROUTES.POS)}
        onComingSoon={(label) => toast.info(`${label} is coming soon.`)}
        onSignOut={handleSignOut}
      >
        {children}
        <PushPrompt />
      </DashboardShell>
      <AddBranchDialog
        key={`add-branch-${addBranchOpen}`}
        open={addBranchOpen}
        onOpenChange={setAddBranchOpen}
        businessName={membership.name}
        countryCode={membership.country_code}
        pending={createBranch.isPending}
        error={createBranch.error}
        onSubmit={handleCreateBranch}
      />
      <CreateBusinessDialog
        key={`create-business-${createBusinessOpen}`}
        open={createBusinessOpen}
        onOpenChange={setCreateBusinessOpen}
        pending={createBusiness.isPending}
        error={createBusiness.error}
        onSubmit={handleCreateBusiness}
      />
      <PlanLimitDialog
        limit={planLimit}
        canManageBilling={can(
          authorities.data,
          SUBSCRIPTIONS_MANAGE_PERMISSION,
        )}
        onDismiss={dismissPlanLimit}
      />
      <PasskeyEnrollModal
        open={showPasskeyNudge}
        onOpenChange={(open) => {
          if (!open) handleDismissPasskeyNudge();
        }}
        onEnroll={handleEnrollPasskeyNudge}
        onSkip={handleDismissPasskeyNudge}
        pending={registerPasskey.isPending}
        title="Sign into Shikaly in one tap"
        description="You just signed in with a password. Save a passkey on this device so you can unlock your store instantly using Face ID, Touch ID, or Windows Hello."
        confirmText="Enable passkey"
        cancelText="Maybe later"
      />
    </AuthShell>
  );
}
