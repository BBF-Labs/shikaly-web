"use client";

import { useAccess } from "@/hooks/use-access";
import { usePushAlerts } from "@/hooks/use-push-alerts";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { NumberingTemplatesCard, PaymentOptionsCard, SettingsView, type TSettingsTab } from "@/components/dashboard";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import {
  useIdentifierTemplatesQuery,
  usePreviewIdentifierTemplateMutation,
  useUpdateIdentifierTemplatesMutation,
} from "@/hooks/use-identifiers";
import { usePaymentOptionsQuery, useUpdatePaymentOptionsMutation } from "@/hooks/use-payment-options";
import {
  useAuditCategoriesQuery,
  useAuditExportMutation,
  useAuditLogsQuery,
  useAuditVerifyMutation,
  useAuditVerifyQuery,
} from "@/hooks/use-audit";
import { useBillingActions } from "@/hooks/use-billing-actions";
import { useStockLocationsQuery } from "@/hooks/use-inventory";
import {
  useNotificationPreferencesQuery,
  useNotificationUsageQuery,
  useUpdateNotificationPreferencesMutation,
} from "@/hooks/use-notifications";
import {
  useBusinessSettingsQuery,
  useSetCashDrawerMutation,
  useUpdateBusinessSettingsMutation,
} from "@/hooks/use-settings";
import { useProfileQuery } from "@/hooks/use-profile";
import { useStaffListQuery } from "@/hooks/use-staff";
import { useRevokeSyncDeviceMutation, useSyncDevicesQuery } from "@/hooks/use-sync";
import { useBusinessTypesQuery, useTaxCodesQuery } from "@/hooks/use-reference";
import { useBranchesQuery, useBusinessesQuery, useUpdateBusinessMutation } from "@/hooks/use-tenancy";
import type { IBusinessSettings, INotificationPreferenceUpdate, IPreviewIdentifierTemplateRequest } from "@/interface";
import type { DateRangeValue } from "@/components/ui/date-picker";
import {
  AUDIT_ALL_CATEGORIES,
  buildAuditFilterParams,
  buildPreferenceRows,
  describeRequestError,
  formatDayISO,
  summarizeSmsUsage,
  canChooseFeeBearer,
  canManagePayouts,
  canManageSettings,
  useScopeStore,
} from "@/lib";

export default function SettingsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const profile = useProfileQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const { authorities: accessList } = useAccess();
  const canEditPayments = canManagePayouts(accessList);
  const identifierTemplates = useIdentifierTemplatesQuery();
  const updateIdentifierTemplates = useUpdateIdentifierTemplatesMutation();
  const { mutateAsync: previewIdentifierTemplate } = usePreviewIdentifierTemplateMutation();
  const handlePreviewIdentifierTemplate = useCallback(
    async (body: IPreviewIdentifierTemplateRequest) => {
      try {
        const result = await previewIdentifierTemplate(body);
        return { preview: result.preview, error: null };
      } catch (error) {
        return { preview: null, error: describeRequestError(error) || "This template can't be used." };
      }
    },
    [previewIdentifierTemplate],
  );
  const canEditFeeBearer = canChooseFeeBearer(membership?.role);
  const { currency: businessCurrency, exponent: currencyExponent } = useBusinessCurrency();
  const paymentOptions = usePaymentOptionsQuery(!!businessId);
  const updatePaymentOptions = useUpdatePaymentOptionsMutation();
  const settingsQuery = useBusinessSettingsQuery(businessId || undefined);
  const updateSettingsMutation = useUpdateBusinessSettingsMutation();
  const cashDrawerMutation = useSetCashDrawerMutation();
  const updateBusinessMutation = useUpdateBusinessMutation();
  const businessTypes = useBusinessTypesQuery();
  const taxCodes = useTaxCodesQuery(membership?.country_code ?? undefined);

  const auditVerifyQuery = useAuditVerifyQuery(!!businessId);
  const [auditCategory, setAuditCategory] = useState(AUDIT_ALL_CATEGORIES);
  const [auditRange, setAuditRange] = useState<DateRangeValue | undefined>(undefined);
  const [auditPage, setAuditPage] = useState(1);
  const auditParams = useMemo(
    () => buildAuditFilterParams({ category: auditCategory, range: auditRange, page: auditPage }),
    [auditCategory, auditRange, auditPage],
  );
  const auditLogsQuery = useAuditLogsQuery(auditParams, !!businessId);
  const auditCategoriesQuery = useAuditCategoriesQuery(!!businessId);
  const auditVerifyMutation = useAuditVerifyMutation();
  const auditExportMutation = useAuditExportMutation();

  const billing = useBillingActions();
  const staffQuery = useStaffListQuery(businessId || undefined);
  const branchesQuery = useBranchesQuery(businessId || "");
  const locationsQuery = useStockLocationsQuery({ active_only: true });
  const devicesQuery = useSyncDevicesQuery();
  const revokeDeviceMutation = useRevokeSyncDeviceMutation();

  const notifPrefsQuery = useNotificationPreferencesQuery();
  const pushAlerts = usePushAlerts();
  const notifUsageQuery = useNotificationUsageQuery();
  const updateNotifPrefsMutation = useUpdateNotificationPreferencesMutation();
  const notificationRows = useMemo(() => buildPreferenceRows(notifPrefsQuery.data), [notifPrefsQuery.data]);
  const smsUsage = useMemo(() => summarizeSmsUsage(notifUsageQuery.data), [notifUsageQuery.data]);

  const branchCount = branchesQuery.data?.length ?? membership?.branch_count ?? 1;
  const warehouseCount = locationsQuery.data?.filter((l) => l.kind === "warehouse").length ?? 0;
  const deviceCount = devicesQuery.data?.length ?? 0;

  const [initialTab] = useState<TSettingsTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "") as TSettingsTab;
      if (hash === ("addons" as TSettingsTab)) return "plans";
      if (["biz", "dev", "plans", "audit", "notif"].includes(hash)) {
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

  const handleCashDrawer = async (enabled: boolean) => {
    if (!businessId) return;
    try {
      await cashDrawerMutation.mutateAsync({ businessId, enabled });
      toast.success(enabled ? "Cash counting turned on" : "Cash counting turned off");
    } catch (error) {
      toast.error(describeRequestError(error));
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
      a.download = `shikaly-audit-trail-${businessId || "store"}-${formatDayISO(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`Audit trail exported (${data.entries_count} entries).`);
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const activePlan = billing.plans.find(
    (plan) => plan.code === (billing.subscription?.effective_plan_code ?? billing.subscription?.plan_code),
  );
  const maxBranches = billing.subscription?.branches_limit ?? activePlan?.entitlements?.max_branches ?? 1;
  const maxWarehouses = billing.subscription?.locations_limit ?? activePlan?.entitlements?.max_non_branch_locations ?? 1;
  const maxDevices = billing.subscription?.devices_limit ?? activePlan?.devices_limit ?? 2;
  const maxStaff = billing.subscription?.staff_limit ?? activePlan?.entitlements?.max_staff ?? 3;
  const staffCount = staffQuery.data?.staff.length ?? 0;

  const handleRevokeDevice = async (deviceId: string) => {
    try {
      await revokeDeviceMutation.mutateAsync(deviceId);
      toast.success("Till device revoked successfully");
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to revoke till device");
      throw error;
    }
  };

  return (
    <SettingsView
      paymentOptions={
        <PaymentOptionsCard
          options={paymentOptions.data}
          canEdit={canEditPayments}
          canEditFeeBearer={canEditFeeBearer}
          currency={businessCurrency}
          exponent={currencyExponent}
          saving={updatePaymentOptions.isPending}
          error={updatePaymentOptions.isError ? describeRequestError(updatePaymentOptions.error) : null}
          onSave={(body) => updatePaymentOptions.mutate(body, { onSuccess: () => toast.success("Payment options saved") })}
        />
      }
      numbering={
        <NumberingTemplatesCard
          templates={identifierTemplates.data}
          canEdit={canManageSettings(accessList)}
          saving={updateIdentifierTemplates.isPending}
          error={updateIdentifierTemplates.isError ? describeRequestError(updateIdentifierTemplates.error) : null}
          onPreview={handlePreviewIdentifierTemplate}
          onSave={(templates) =>
            updateIdentifierTemplates.mutate({ templates }, { onSuccess: () => toast.success("Number formats saved") })
          }
        />
      }
      authorities={profile.data?.authorities}
      onChangeCashDrawer={canManageSettings(accessList) ? handleCashDrawer : undefined}
      isSavingCashDrawer={cashDrawerMutation.isPending}
      initialTab={initialTab}
      business={membership}
      settings={settingsQuery.data}
      isLoading={settingsQuery.isLoading}
      onSaveSettings={handleSaveSettings}
      businessTypes={businessTypes.data ?? []}
      taxCodes={taxCodes.data ?? []}
      onUpdateBusiness={(body) => updateBusinessMutation.mutateAsync({ businessId, body })}
      auditVerification={auditVerifyQuery.data ?? null}
      auditLogs={auditLogsQuery.data?.items ?? []}
      auditLog={{
        entries: auditLogsQuery.data?.items ?? [],
        categories: auditCategoriesQuery.data ?? [],
        category: auditCategory,
        range: auditRange,
        page: auditPage,
        pageCount: auditLogsQuery.data?.pageCount ?? 1,
        total: auditLogsQuery.data?.total ?? 0,
        isLoading: auditLogsQuery.isLoading,
        onCategoryChange: (value) => {
          setAuditCategory(value);
          setAuditPage(1);
        },
        onRangeChange: (value) => {
          setAuditRange(value);
          setAuditPage(1);
        },
        onPageChange: setAuditPage,
      }}
      isVerifyingAudit={auditVerifyMutation.isPending}
      isExportingAudit={auditExportMutation.isPending}
      onVerifyAudit={handleVerifyAudit}
      onExportAudit={handleExportAudit}
      devices={devicesQuery.data ?? []}
      onRevokeDevice={handleRevokeDevice}
      isRevokingDevice={revokeDeviceMutation.isPending}
      billing={billing}
      billingUsage={{
        branches: { current: branchCount, max: maxBranches },
        warehouses: { current: warehouseCount, max: maxWarehouses },
        devices: { current: deviceCount, max: maxDevices },
        staff: { current: staffCount, max: maxStaff },
      }}
      notifications={{
        push: { state: pushAlerts.state, busy: pushAlerts.busy, error: pushAlerts.error, onEnable: () => void pushAlerts.enable(), onDisable: () => void pushAlerts.disable() },
        rows: notificationRows,
        smsUsage,
        onSave: async (preferences: INotificationPreferenceUpdate[]) => {
          try {
            await updateNotifPrefsMutation.mutateAsync({ preferences });
          } catch (error) {
            toast.error(describeRequestError(error));
            throw error;
          }
        },
      }}
    />
  );
}
