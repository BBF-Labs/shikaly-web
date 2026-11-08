"use client";

import { useCallback, useMemo } from "react";

import { useBanksQuery } from "@/hooks/use-payments";
import { useCurrentMembership } from "@/hooks/use-tenancy";
import type { ISettlementAccount } from "@/interface";

export function useSettlementProviders(enabled = true) {
  const { membership } = useCurrentMembership();
  const country = membership?.country_code ?? undefined;
  const providers = useBanksQuery(country, enabled);

  const banks = useMemo(() => (providers.data ?? []).filter((item) => item.type === "bank"), [providers.data]);
  const networks = useMemo(() => (providers.data ?? []).filter((item) => item.type === "mobile_money"), [providers.data]);

  const providerName = useCallback(
    (account: Pick<ISettlementAccount, "method" | "bank_code" | "momo_network">): string => {
      if (account.method === "bank") {
        return banks.find((bank) => bank.code === account.bank_code)?.name ?? "Bank account";
      }
      return networks.find((network) => network.code === account.momo_network)?.name ?? "MoMo wallet";
    },
    [banks, networks],
  );

  return { banks, networks, isLoading: providers.isLoading, providerName };
}
