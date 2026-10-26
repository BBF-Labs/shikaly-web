"use client";

import { useAccess } from "@/hooks/use-access";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PayoutsAccessDenied, PayoutsLoadError, PayoutsSkeleton } from "@/components/compliance";
import { PaymentProviderCard, PayoutsView } from "@/components/dashboard";
import { useComplianceStatusQuery } from "@/hooks/use-compliance";
import {
  useBanksQuery,
  useResolveBankMutation,
  useSetupSubaccountMutation,
} from "@/hooks/use-payments";
import { usePaymentProvidersQuery } from "@/hooks/use-reference";
import { useBusinessesQuery, useUpdateBusinessMutation } from "@/hooks/use-tenancy";
import { describeRequestError, isForbiddenError, ROUTES, useScopeStore, canManagePayouts } from "@/lib";

/**
 * Get paid (Payouts): Card and MoMo payout balances, recent settlement history,
 * and settlement account configuration.
 */
export default function PayoutsPage() {
  const router = useRouter();
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const { authorities } = useAccess();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const allowed = canManagePayouts(authorities);
  const compliance = useComplianceStatusQuery(businessId, allowed);
  const banksQuery = useBanksQuery("GH", allowed);
  const resolveBankMutation = useResolveBankMutation();
  const setupSubaccountMutation = useSetupSubaccountMutation();
  const providersQuery = usePaymentProvidersQuery("GH");
  const updateBusiness = useUpdateBusinessMutation();

  const handleResolveAccount = async ({
    accountNumber,
    bankCode,
  }: {
    accountNumber: string;
    bankCode: string;
  }) => {
    try {
      const res = await resolveBankMutation.mutateAsync({ accountNumber, bankCode });
      return res.account_name;
    } catch {
      return null;
    }
  };

  const handleSaveAccount = async (data: {
    type: "bank" | "momo";
    provider: string;
    accountNumber: string;
    accountName?: string;
  }) => {
    try {
      await setupSubaccountMutation.mutateAsync({
        body: {
          settlement_bank: data.provider,
          account_number: data.accountNumber,
          account_name: data.accountName || "Settlement Account",
          provider: "paystack",
        },
      });
      toast.success("Payout settlement account updated successfully");
      void compliance.refetch();
    } catch (error) {
      toast.error(describeRequestError(error) || "Failed to update payout settlement account");
      throw error;
    }
  };

  const handleSaveProvider = async (providerCode: string) => {
    if (!businessId) return;
    try {
      await updateBusiness.mutateAsync({ businessId, body: { payment_collection_mode: "integrated", payment_provider: providerCode } });
      toast.success("Card and MoMo payments are on");
    } catch (error) {
      toast.error(describeRequestError(error) || "We couldn't save the provider");
    }
  };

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

  const isVerified =
    compliance.data.status === "approved" ||
    (compliance.data.status as string) === "verified";

  const providerCard = (
    <PaymentProviderCard
      providers={(providersQuery.data ?? []).filter((provider) => provider.is_active && provider.code !== "simulated")}
      integratedOn={membership?.payment_collection_mode === "integrated"}
      verified={isVerified}
      saving={updateBusiness.isPending}
      onSave={(code) => void handleSaveProvider(code)}
      onStartVerification={() => router.push(ROUTES.COMPLIANCE)}
    />
  );

  if (isVerified) {
    return (
      <div className="flex flex-col gap-6">
      {providerCard}
      <PayoutsView
        settlementAccount={compliance.data.settlement_account}
        banks={banksQuery.data}
        onResolveAccount={handleResolveAccount}
        onSaveAccount={handleSaveAccount}
        isSavingAccount={setupSubaccountMutation.isPending}
      />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-[1rem] border border-amber-500/20 bg-amber-500/10 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="font-semibold text-sm text-(--lp-ink)">
            Business verification required for automated payouts
          </p>
          <p className="text-xs text-(--lp-muted) mt-0.5">
            Your verification status is currently &ldquo;{compliance.data.status.replace("_", " ")}&rdquo;. Submit documents in Compliance to unlock automated Paystack card and MoMo settlements.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push(ROUTES.COMPLIANCE)}
          className="rounded-[1rem] bg-(--lp-ink) text-white dark:bg-foreground dark:text-background px-4 py-2 text-xs font-semibold shrink-0 hover:opacity-90 transition-opacity"
        >
          Open Compliance
        </button>
      </div>

      {providerCard}


      <PayoutsView
        settlementAccount={compliance.data.settlement_account}
        banks={banksQuery.data}
        onResolveAccount={handleResolveAccount}
        onSaveAccount={handleSaveAccount}
        isSavingAccount={setupSubaccountMutation.isPending}
      />
    </div>
  );
}
