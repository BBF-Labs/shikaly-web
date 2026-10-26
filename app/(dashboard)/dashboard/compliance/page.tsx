"use client";

import { useAccess } from "@/hooks/use-access";
import { useRouter } from "next/navigation";

import {
  ComplianceView,
  PayoutsAccessDenied,
  PayoutsLoadError,
  PayoutsSkeleton,
} from "@/components/compliance";
import { useComplianceStatusQuery } from "@/hooks/use-compliance";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { describeRequestError, isForbiddenError, ROUTES, useScopeStore, canManagePayouts } from "@/lib";

export default function CompliancePage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const { authorities } = useAccess();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const allowed = canManagePayouts(authorities);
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
    <ComplianceView
      compliance={compliance.data}
      onVerify={() => router.push(ROUTES.PAYOUTS_VERIFY)}
    />
  );
}
