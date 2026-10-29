"use client";

import { useState } from "react";
import { toast } from "sonner";

import { StaffShiftsView, type TStaffTab } from "@/components/dashboard";
import {
  useInviteStaffMutation,
  useSetStaffPinMutation,
  useStaffActivityQuery,
  useStaffListQuery,
  useUpdateStaffMutation,
} from "@/hooks/use-staff";
import { usePlanLimitGuard } from "@/hooks/use-plan-limits";
import { useBranchesQuery, useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IStaffMember, IUpdateStaffRequest } from "@/interface";
import { describeRequestError, formatNational, useScopeStore } from "@/lib";

export default function StaffPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const currentRole = membership?.role ?? "owner";

  const branchesQuery = useBranchesQuery(businessId);
  const staffQuery = useStaffListQuery(businessId || undefined);

  const staffLimit = usePlanLimitGuard("staff");
  const inviteMutation = useInviteStaffMutation();
  const updateMutation = useUpdateStaffMutation();
  const setPinMutation = useSetStaffPinMutation();

  const [activityStaffId, setActivityStaffId] = useState<string | null>(null);
  const activityQuery = useStaffActivityQuery(activityStaffId ?? "");

  const [initialTab] = useState<TStaffTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "") as TStaffTab;
      if (["staff", "shifts"].includes(hash)) {
        return hash;
      }
    }
    return "staff";
  });

  const handleInviteStaff = async (data: {
    name: string;
    role: string;
    phone: string;
    email?: string;
    branch_id?: string;
  }) => {
    try {
      await inviteMutation.mutateAsync({
        name: data.name,
        role: data.role,
        phone: data.phone,
        email: data.email || null,
        branch_id: data.branch_id || (branchId !== "all" ? branchId : membership?.branch_id) || null,
        business_id: businessId || null,
      });
      toast.success(`Invitation sent to ${formatNational(data.phone)}`);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to send staff invitation");
      throw error;
    }
  };

  const handleUpdateStaff = async (staffId: string, data: IUpdateStaffRequest) => {
    try {
      await updateMutation.mutateAsync({
        staffId,
        body: {
          ...data,
          business_id: businessId || undefined,
        },
      });
      toast.success("Staff profile updated successfully");
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to update staff member");
      throw error;
    }
  };

  const handleSetPin = async (staffId: string, pin: string) => {
    try {
      await setPinMutation.mutateAsync({
        staffId,
        body: {
          pin,
          action: "set",
          business_id: businessId || undefined,
        },
      });
      toast.success("Cashier PIN configured successfully");
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to set cashier PIN");
      throw error;
    }
  };

  return (
    <StaffShiftsView
      role={currentRole}
      initialTab={initialTab}
      staff={staffQuery.data?.staff}
      invitations={staffQuery.data?.invitations}
      branches={branchesQuery.data ?? []}
      isLoading={staffQuery.isLoading}
      planLimit={staffLimit.guard}
      onPlanLimitReached={staffLimit.showLimitDialog}
      onInviteStaff={handleInviteStaff}
      onUpdateStaff={handleUpdateStaff}
      onSetPin={handleSetPin}
      activityList={activityQuery.data}
      isActivityLoading={activityQuery.isLoading}
      activeActivityStaffId={activityStaffId}
      onSelectActivityStaff={(member: IStaffMember | null) => setActivityStaffId(member ? member.user_id : null)}
    />
  );
}
