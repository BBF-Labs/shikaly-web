"use client";

import { useState } from "react";
import { toast } from "sonner";

import { SettingsView, type TSettingsTab } from "@/components/dashboard";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import { useScopeStore } from "@/lib";

export default function SettingsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const [initialTab] = useState<TSettingsTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "") as TSettingsTab;
      if (["biz", "dev", "plans"].includes(hash)) {
        return hash;
      }
    }
    return "biz";
  });

  return (
    <SettingsView
      role={role}
      initialTab={initialTab}
      onSave={() => toast.success("Store settings updated successfully")}
    />
  );
}
