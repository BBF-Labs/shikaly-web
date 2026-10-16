"use client";

import { useState } from "react";
import { toast } from "sonner";

import { SettingsView, type TSettingsTab } from "@/components/dashboard";
import {
  useBusinessSettingsQuery,
  useUpdateBusinessSettingsMutation,
} from "@/hooks/use-settings";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IBusinessSettings } from "@/interface";
import { useScopeStore } from "@/lib";

export default function SettingsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const settingsQuery = useBusinessSettingsQuery(businessId || undefined);
  const updateSettingsMutation = useUpdateBusinessSettingsMutation();

  const [initialTab] = useState<TSettingsTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "") as TSettingsTab;
      if (["biz", "dev", "plans"].includes(hash)) {
        return hash;
      }
    }
    return "biz";
  });

  const handleSaveSettings = async (settings: IBusinessSettings) => {
    if (!businessId) {
      toast.success("Store settings updated successfully");
      return;
    }
    try {
      await updateSettingsMutation.mutateAsync({
        businessId,
        body: { settings },
      });
      toast.success("Store settings updated successfully");
    } catch {
      toast.error("Failed to update store settings");
    }
  };

  return (
    <SettingsView
      role={role}
      initialTab={initialTab}
      business={membership}
      settings={settingsQuery.data}
      isLoading={settingsQuery.isLoading}
      onSaveSettings={handleSaveSettings}
    />
  );
}
