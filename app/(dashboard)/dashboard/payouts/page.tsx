"use client";

import { useAccess } from "@/hooks/use-access";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { PayoutsAccessDenied, PayoutsLoadError, PayoutsSkeleton } from "@/components/compliance";
import { PaymentProviderCard, PayoutsView } from "@/components/dashboard";
import { useComplianceStatusQuery } from "@/hooks/use-compliance";
import {
  useResolveBankMutation,
  useSetupSubaccountMutation,
} from "@/hooks/use-payments";
import { useSettlementProviders } from "@/hooks/use-settlement-providers";
import { usePaymentOptionsQuery } from "@/hooks/use-payment-options";
import { usePaymentProvidersQuery } from "@/hooks/use-reference";
import { useBusinessesQuery, useUpdateBusinessMutation } from "@/hooks/use-tenancy";
import { describeFeeBearerNote, describeRequestError, isForbiddenError, ROUTES, useScopeStore, canManagePayouts } from "@/lib";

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
  const settlementProviders = useSettlementProviders(allowed);
  const paymentOptions = usePaymentOptionsQuery(allowed);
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

  const view = (notice?: React.ReactNode) => (
    <PayoutsView
      notice={notice}
      after={providerCard}
      settlementAccount={compliance.data.settlement_account}
      banks={settlementProviders.banks}
      networks={settlementProviders.networks}
      platformFeeNote={paymentOptions.data ? describeFeeBearerNote(paymentOptions.data.fee_bearer === "customer", paymentOptions.data.platform_fee_bp) : undefined}
      onResolveAccount={handleResolveAccount}
      onSaveAccount={handleSaveAccount}
      isSavingAccount={setupSubaccountMutation.isPending}
    />
  );

  if (isVerified) return view();

  return view(
    <div className="flex flex-col items-start justify-between gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:flex-row sm:items-center sm:p-5">
      <div>
        <p className="text-[0.9375rem] font-semibold">Verify your business to get automatic payouts</p>
        <p className="text-sm text-(--lp-muted)">
          Your verification is {compliance.data.status.replace("_", " ")}. Send your documents to switch on card and MoMo settlements.
        </p>
      </div>
      <Button type="button" variant="dark" onClick={() => router.push(ROUTES.COMPLIANCE)} className="h-11 shrink-0 rounded-full px-5">
        Open compliance
      </Button>
    </div>,
  );
}
