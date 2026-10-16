"use client";

import { useState } from "react";
import { toast } from "sonner";

import { StaffShiftsView, type TStaffTab } from "@/components/dashboard";
import { useInviteStaffMutation, useStaffListQuery } from "@/hooks/use-staff";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { useScopeStore } from "@/lib";

export default function StaffPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const currentRole = membership?.role ?? "owner";

  const staffQuery = useStaffListQuery(businessId || undefined);
  const inviteMutation = useInviteStaffMutation();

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
      toast.success(`Invitation sent to ${data.phone}`);
    } catch {
      toast.error("Failed to send staff invitation");
    }
  };

  return (
    <StaffShiftsView
      role={currentRole}
      initialTab={initialTab}
      staff={staffQuery.data?.staff}
      invitations={staffQuery.data?.invitations}
      isLoading={staffQuery.isLoading}
      onInviteStaff={handleInviteStaff}
    />
  );
}
