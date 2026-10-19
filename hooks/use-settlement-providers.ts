"use client";

import { useCallback } from "react";

import { useBanksQuery, useMobileMoneyNetworksQuery } from "@/hooks/use-reference";
import { useCurrentMembership } from "@/hooks/use-tenancy";
import type { ISettlementAccount } from "@/interface";

export function useSettlementProviders() {
  const { membership } = useCurrentMembership();
  const country = membership?.country_code ?? undefined;
  const banks = useBanksQuery(country);
  const networks = useMobileMoneyNetworksQuery(country);

  const providerName = useCallback(
    (account: Pick<ISettlementAccount, "method" | "bank_code" | "momo_network">): string => {
      if (account.method === "bank") {
        return banks.data?.find((bank) => bank.code === account.bank_code)?.name ?? "Bank account";
      }
      return networks.data?.find((network) => network.code === account.momo_network)?.name ?? "MoMo wallet";
    },
    [banks.data, networks.data],
  );

  return {
    banks: banks.data ?? [],
    networks: networks.data ?? [],
    isLoading: banks.isLoading || networks.isLoading,
    providerName,
  };
}
