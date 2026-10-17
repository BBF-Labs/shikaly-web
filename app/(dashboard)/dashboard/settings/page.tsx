"use client";

import { useState } from "react";
import { toast } from "sonner";

import { SettingsView, type TSettingsTab } from "@/components/dashboard";
import {
  useAuditExportMutation,
  useAuditLogsQuery,
  useAuditVerifyMutation,
  useAuditVerifyQuery,
} from "@/hooks/use-audit";
import {
  useBusinessSettingsQuery,
  useUpdateBusinessSettingsMutation,
} from "@/hooks/use-settings";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IBusinessSettings } from "@/interface";
import { describeRequestError, useScopeStore } from "@/lib";

export default function SettingsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const settingsQuery = useBusinessSettingsQuery(businessId || undefined);
  const updateSettingsMutation = useUpdateBusinessSettingsMutation();

  const auditVerifyQuery = useAuditVerifyQuery(!!businessId);
  const auditLogsQuery = useAuditLogsQuery({ per_page: 25 }, !!businessId);
  const auditVerifyMutation = useAuditVerifyMutation();
  const auditExportMutation = useAuditExportMutation();

  const [initialTab] = useState<TSettingsTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "") as TSettingsTab;
      if (["biz", "dev", "plans", "audit"].includes(hash)) {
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

  const handleVerifyAudit = async () => {
    try {
      const res = await auditVerifyMutation.mutateAsync();
      if (res.valid) {
        toast.success(`Cryptographic hash-chain verified: ${res.total_entries} entries intact.`);
      } else {
        toast.error(`Audit chain integrity violation at sequence #${res.broken_seq}: ${res.reason}`);
      }
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const handleExportAudit = async () => {
    try {
      const data = await auditExportMutation.mutateAsync({ business_id: businessId || undefined });
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shikaly-audit-trail-${businessId || "store"}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`Audit trail exported (${data.entries_count} entries).`);
    } catch (error) {
      toast.error(describeRequestError(error));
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
      auditVerification={auditVerifyQuery.data ?? null}
      auditLogs={auditLogsQuery.data ?? []}
      isVerifyingAudit={auditVerifyMutation.isPending}
      isExportingAudit={auditExportMutation.isPending}
      onVerifyAudit={handleVerifyAudit}
      onExportAudit={handleExportAudit}
    />
  );
}
