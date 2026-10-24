"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

import { DashboardSkeleton, LedgerView } from "@/components/dashboard";
import {
  useClosePeriodMutation,
  useCreateLedgerAccountMutation,
  useLedgerAccountsQuery,
  useLedgerEntriesQuery,
  useLedgerSummaryQuery,
  usePostJournalMutation,
  useTrialBalanceQuery,
} from "@/hooks/use-ledger";
import { useProfileQuery } from "@/hooks/use-profile";
import { useCurrenciesQuery } from "@/hooks/use-reference";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type {
  IClosePeriodRequest,
  ICreateAccountRequest,
  IPostJournalRequest,
} from "@/interface";
import { describeRequestError, formatDayISO, useScopeStore } from "@/lib";

export default function LedgerPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const businesses = useBusinessesQuery();
  const profile = useProfileQuery();
  const currencies = useCurrenciesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";
  const businessCurrency = membership?.currency ?? "";

  const [chosenCurrency, setCurrency] = useState<string | null>(null);
  const currency = chosenCurrency ?? businessCurrency;
  const [asOfDate, setAsOfDate] = useState<string>(() => formatDayISO(new Date()));

  const summaryQuery = useLedgerSummaryQuery({ currency, as_of_date: asOfDate });
  const accountsQuery = useLedgerAccountsQuery(currency);
  const trialBalanceQuery = useTrialBalanceQuery({ as_of_date: asOfDate, currency });
  const entriesQuery = useLedgerEntriesQuery();

  const createAccountMutation = useCreateLedgerAccountMutation();
  const postJournalMutation = usePostJournalMutation();
  const closePeriodMutation = useClosePeriodMutation();

  const isLoading =
    businesses.isLoading ||
    summaryQuery.isLoading ||
    accountsQuery.isLoading ||
    trialBalanceQuery.isLoading ||
    entriesQuery.isLoading;

  const handleCreateAccount = async (data: ICreateAccountRequest) => {
    try {
      await createAccountMutation.mutateAsync(data);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to create ledger account");
      throw error;
    }
  };

  const handlePostJournal = async (data: IPostJournalRequest) => {
    try {
      await postJournalMutation.mutateAsync(data);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to post balanced journal");
      throw error;
    }
  };

  const handleClosePeriod = async (data: IClosePeriodRequest) => {
    try {
      await closePeriodMutation.mutateAsync(data);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to close accounting period");
      throw error;
    }
  };

  if (businesses.isLoading && !businesses.data) {
    return <DashboardSkeleton />;
  }

  return (
    <LedgerView
      role={role}
      authorities={profile.data?.authorities}
      accounts={accountsQuery.data ?? []}
      trialBalance={trialBalanceQuery.data}
      entries={entriesQuery.data ?? []}
      summary={summaryQuery.data}
      isLoading={isLoading}
      asOfDate={asOfDate}
      currency={currency}
      currencies={currencies.data ?? []}
      onAsOfDateChange={setAsOfDate}
      onCurrencyChange={setCurrency}
      onCreateAccount={handleCreateAccount}
      onPostJournal={handlePostJournal}
      onClosePeriod={handleClosePeriod}
    />
  );
}
