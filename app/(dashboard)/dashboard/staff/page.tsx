"use client";

import { useState } from "react";

import { StaffShiftsView, type TStaffTab } from "@/components/dashboard";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { useScopeStore } from "@/lib";

export default function StaffPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const [initialTab] = useState<TStaffTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "") as TStaffTab;
      if (["staff", "shifts"].includes(hash)) {
        return hash;
      }
    }
    return "staff";
  });

  return <StaffShiftsView role={role} initialTab={initialTab} />;
}
