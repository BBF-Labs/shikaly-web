"use client";

import { toast } from "sonner";

import { ApprovalsView, DashboardSkeleton } from "@/components/dashboard";
import {
  useApprovalPoliciesQuery,
  useApprovalRequestsQuery,
  useConfigureApprovalPolicyMutation,
  useDecideApprovalMutation,
  useSubmitApprovalMutation,
} from "@/hooks/use-approvals";
import { useProfileQuery } from "@/hooks/use-profile";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IApprovalPolicy, IApprovalRequest, IConfigurePolicyRequest, ISubmitApprovalRequest } from "@/interface";
import { describeRequestError, useScopeStore } from "@/lib";

const EMPTY_REQUESTS: IApprovalRequest[] = [];
const EMPTY_POLICIES: IApprovalPolicy[] = [];

export default function ApprovalsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const profile = useProfileQuery();
  const currentUserId = profile.data?.id ?? "";

  const requestsQuery = useApprovalRequestsQuery();
  const policiesQuery = useApprovalPoliciesQuery();

  const decideMutation = useDecideApprovalMutation();
  const configurePolicyMutation = useConfigureApprovalPolicyMutation();
  const submitRequestMutation = useSubmitApprovalMutation();

  const isLoading =
    businesses.isLoading || requestsQuery.isLoading || policiesQuery.isLoading;

  const handleDecide = async (id: string, decision: "granted" | "rejected", reason?: string) => {
    try {
      await decideMutation.mutateAsync({
        id,
        data: {
          decision,
          reason,
        },
      });
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to resolve approval request");
      throw error;
    }
  };

  const handleConfigurePolicy = async (data: IConfigurePolicyRequest) => {
    try {
      await configurePolicyMutation.mutateAsync(data);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to configure approval policy");
      throw error;
    }
  };

  const handleSubmitRequest = async (data: ISubmitApprovalRequest) => {
    try {
      await submitRequestMutation.mutateAsync(data);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to submit approval request");
      throw error;
    }
  };

  if (businesses.isLoading && !businesses.data) {
    return <DashboardSkeleton />;
  }

  return (
    <ApprovalsView
      role={role}
      authorities={profile.data?.authorities}
      currentUserId={currentUserId}
      requests={requestsQuery.data ?? EMPTY_REQUESTS}
      policies={policiesQuery.data ?? EMPTY_POLICIES}
      isLoading={isLoading}
      onDecide={handleDecide}
      onConfigurePolicy={handleConfigurePolicy}
      onSubmitRequest={handleSubmitRequest}
    />
  );
}
