"use client";

import { useRouter } from "next/navigation";

import { PayoutsAccessDenied, PayoutsLoadError, PayoutsOverview, PayoutsSkeleton } from "@/components/compliance";
import { useComplianceStatusQuery } from "@/hooks/use-compliance";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { describeRequestError, isForbiddenError, PAYOUTS, ROUTES, useScopeStore } from "@/lib";

/** The wizard opened straight on the settlement account step, for changing it after approval. */
const CHANGE_ACCOUNT_HREF = `${ROUTES.PAYOUTS_VERIFY}?step=settlement_account`;

/**
 * Journey 4: Card & MoMo payouts. Shows where verification stands and what's live; selling never
 * waits on it. Owners and business admins only.
 */
export default function PayoutsPage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const allowed = !!membership && PAYOUTS.ROLES.includes(membership.role);
  const compliance = useComplianceStatusQuery(businessId, allowed);

  if (membership && !allowed) return <PayoutsAccessDenied />;
  if (compliance.isError) {
    if (isForbiddenError(compliance.error)) return <PayoutsAccessDenied />;
    return (
      <PayoutsLoadError
        message={describeRequestError(compliance.error)}
        onRetry={() => void compliance.refetch()}
        retrying={compliance.isFetching}
      />
    );
  }
  if (!compliance.data) return <PayoutsSkeleton />;

  return (
    <PayoutsOverview
      compliance={compliance.data}
      onVerify={() => router.push(ROUTES.PAYOUTS_VERIFY)}
      onChangeAccount={() => router.push(CHANGE_ACCOUNT_HREF)}
    />
  );
}
