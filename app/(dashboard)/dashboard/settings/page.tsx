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
import { useStockLocationsQuery } from "@/hooks/use-inventory";
import {
  useNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from "@/hooks/use-notifications";
import {
  useBusinessSettingsQuery,
  useUpdateBusinessSettingsMutation,
} from "@/hooks/use-settings";
import { useProfileQuery } from "@/hooks/use-profile";
import {
  useCancelSubscriptionDowngradeMutation,
  useChangeSubscriptionPlanMutation,
  useCurrentSubscriptionPlanQuery,
  useSubscriptionInvoicesQuery,
  useSubscriptionPlansQuery,
} from "@/hooks/use-subscriptions";
import { useRevokeSyncDeviceMutation, useSyncDevicesQuery } from "@/hooks/use-sync";
import { useBusinessTypesQuery, useTaxCodesQuery } from "@/hooks/use-reference";
import { useBranchesQuery, useBusinessesQuery, useUpdateBusinessMutation } from "@/hooks/use-tenancy";
import type { IBusinessSettings, ISubscriptionPlan, IUpdatePreferencesRequest } from "@/interface";
import { describeRequestError, formatDayISO, getPlanPrice, launchPaystackPopup, useScopeStore } from "@/lib";

export default function SettingsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const settingsQuery = useBusinessSettingsQuery(businessId || undefined);
  const updateSettingsMutation = useUpdateBusinessSettingsMutation();
  const updateBusinessMutation = useUpdateBusinessMutation();
  const businessTypes = useBusinessTypesQuery();
  const taxCodes = useTaxCodesQuery(membership?.country_code ?? undefined);

  const auditVerifyQuery = useAuditVerifyQuery(!!businessId);
  const auditLogsQuery = useAuditLogsQuery({ per_page: 25 }, !!businessId);
  const auditVerifyMutation = useAuditVerifyMutation();
  const auditExportMutation = useAuditExportMutation();

  const subscriptionPlans = useSubscriptionPlansQuery();
  const currentSubscription = useCurrentSubscriptionPlanQuery(businessId || undefined);
  const invoicesQuery = useSubscriptionInvoicesQuery(businessId || undefined);
  const changePlanMutation = useChangeSubscriptionPlanMutation();
  const cancelDowngradeMutation = useCancelSubscriptionDowngradeMutation();
  const branchesQuery = useBranchesQuery(businessId || "");
  const locationsQuery = useStockLocationsQuery({ active_only: true });
  const devicesQuery = useSyncDevicesQuery();
  const revokeDeviceMutation = useRevokeSyncDeviceMutation();

  const notifPrefsQuery = useNotificationPreferencesQuery();
  const updateNotifPrefsMutation = useUpdateNotificationPreferencesMutation();

  const branchCount = branchesQuery.data?.length ?? membership?.branch_count ?? 1;
  const warehouseCount = locationsQuery.data?.filter((l) => l.kind === "warehouse").length ?? 0;
  const deviceCount = devicesQuery.data?.length ?? 0;

  const [initialTab] = useState<TSettingsTab>(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "") as TSettingsTab;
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

  const handleCancelDowngrade = async () => {
    try {
      await cancelDowngradeMutation.mutateAsync(businessId || undefined);
      toast.success("Scheduled plan downgrade has been cancelled.");
    } catch (error) {
      toast.error(describeRequestError(error));
    }
  };

  const profileQuery = useProfileQuery(true);

  const handleChangePlan = async (planCode: string, targetPlan?: ISubscriptionPlan) => {
    const plan = targetPlan || subscriptionPlans.data?.find((p) => p.code === planCode);
    const planCurrency = membership?.currency ?? "";
    const price = plan ? getPlanPrice(plan, planCurrency) : null;
    const isPaid = (price?.price_minor ?? 0) > 0;

    const currentPlan = subscriptionPlans.data?.find(
      (p) => p.code === currentSubscription.data?.plan_code,
    );
    const currentRank = currentPlan?.tier_rank ?? 0;
    const targetRank = plan?.tier_rank ?? 0;
    const isDowngrade = targetRank < currentRank;

    if (isDowngrade) {
      try {
        const res = (await changePlanMutation.mutateAsync({
          business_id: businessId || undefined,
          plan_code: planCode,
        })) as { message?: string } | undefined;
        toast.success(
          res?.message ||
            `Your plan will be downgraded to ${plan?.name ?? planCode.toUpperCase()} at the end of your billing cycle.`,
        );
      } catch (error) {
        toast.error(describeRequestError(error));
      }
      return;
    }

    if (!isPaid) {
      try {
        await changePlanMutation.mutateAsync({
          business_id: businessId || undefined,
          plan_code: planCode,
        });
        toast.success(`Successfully switched to ${plan?.name ?? planCode.toUpperCase()} plan.`);
      } catch (error) {
        toast.error(describeRequestError(error));
      }
      return;
    }

    const userEmail =
      profileQuery.data?.email ||
      (typeof membership?.email === "string" ? membership.email : "billing@shikaly.app");

    const launchResult = await launchPaystackPopup({
      email: userEmail,
      amountMinor: price!.price_minor,
      currency: price!.currency || planCurrency,
      reference: `sub_${businessId || "biz"}_${planCode}_${Date.now()}`,
      planCode,
      channels: ["card", "mobile_money"],
      metadata: {
        business_id: businessId,
        plan_code: planCode,
        plan_name: plan?.name,
      },
      onSuccess: async (reference) => {
        try {
          await changePlanMutation.mutateAsync({
            business_id: businessId || undefined,
            plan_code: planCode,
          });
          toast.success(
            `Payment verified (${reference}). Upgraded to ${plan?.name ?? planCode.toUpperCase()} plan!`,
          );
        } catch (error) {
          toast.error(describeRequestError(error));
        }
      },
      onClose: () => {
        toast.info("Subscription payment was cancelled.");
      },
    });

    if (launchResult === "not_ready") {
      toast.error(
        "Paystack checkout is not configured. Set NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY to enable live card & MoMo popup.",
      );
    }
  };

  const activePlan = subscriptionPlans.data?.find(
    (p) => p.code === currentSubscription.data?.plan_code,
  );
  const maxBranches =
    activePlan?.entitlements?.max_branches ??
    currentSubscription.data?.branches_limit ??
    1;
  const maxWarehouses = activePlan?.entitlements?.max_non_branch_locations ?? 1;
  const maxDevices =
    (activePlan?.entitlements?.max_cloud_devices ?? 0) +
      (activePlan?.entitlements?.max_dual_devices ?? 0) ||
    currentSubscription.data?.devices_limit ||
    2;
  const offlineLeaseDays =
    activePlan?.entitlements?.offline_lease_days ??
    (currentSubscription.data?.grace_period_days ? 14 : 7);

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
      role={role}
      initialTab={initialTab}
      business={membership}
      settings={settingsQuery.data}
      isLoading={settingsQuery.isLoading}
      onSaveSettings={handleSaveSettings}
      businessTypes={businessTypes.data ?? []}
      taxCodes={taxCodes.data ?? []}
      onUpdateBusiness={(body) => updateBusinessMutation.mutateAsync({ businessId, body })}
      auditVerification={auditVerifyQuery.data ?? null}
      auditLogs={auditLogsQuery.data ?? []}
      isVerifyingAudit={auditVerifyMutation.isPending}
      isExportingAudit={auditExportMutation.isPending}
      onVerifyAudit={handleVerifyAudit}
      onExportAudit={handleExportAudit}
      devices={devicesQuery.data ?? []}
      onRevokeDevice={handleRevokeDevice}
      isRevokingDevice={revokeDeviceMutation.isPending}
      plans={subscriptionPlans.data ?? []}
      currentSubscription={currentSubscription.data ?? null}
      isLoadingPlans={subscriptionPlans.isLoading || currentSubscription.isLoading}
      invoices={invoicesQuery.data ?? []}
      isLoadingInvoices={invoicesQuery.isLoading}
      resourceUsage={{
        branches: {
          current: branchCount,
          max: maxBranches,
        },
        warehouses: {
          current: warehouseCount,
          max: maxWarehouses,
        },
        devices: {
          current: deviceCount,
          max: maxDevices,
        },
        offlineLeaseDays,
      }}
      onChangePlan={handleChangePlan}
      isChangingPlan={changePlanMutation.isPending}
      onCancelDowngrade={handleCancelDowngrade}
      isCancellingDowngrade={cancelDowngradeMutation.isPending}
      notificationPreferences={notifPrefsQuery.data}
      onUpdateNotificationPreferences={async (data: IUpdatePreferencesRequest) => {
        try {
          await updateNotifPrefsMutation.mutateAsync(data);
        } catch (error) {
          toast.error(describeRequestError(error));
          throw error;
        }
      }}
    />
  );
}
