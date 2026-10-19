import { Landmark, Smartphone } from "lucide-react";

import type { ISettlementAccount } from "@/interface";
import { useSettlementProviders } from "@/hooks/use-settlement-providers";
import { cn } from "@/lib/utils";

export interface SettlementAccountSummaryProps {
  account: ISettlementAccount;
  className?: string;
}

/** Where payouts land: provider, masked number and the name on the account. */
export function SettlementAccountSummary({ account, className }: SettlementAccountSummaryProps) {
  const { providerName } = useSettlementProviders();
  const Icon = account.method === "bank" ? Landmark : Smartphone;
  return (
    <div className={cn("flex items-center gap-3.5 rounded-2xl bg-white px-4 py-3.5 ring-1 ring-charcoal/5", className)}>
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sand text-charcoal"
      >
        <Icon className="size-5" />
      </span>
      <dl className="flex min-w-0 flex-1 flex-col">
        <dt className="sr-only">Provider</dt>
        <dd className="truncate text-sm font-semibold text-charcoal">{providerName(account)}</dd>
        <dt className="sr-only">Account</dt>
        <dd className="truncate text-sm text-stone">
          <span className="font-mono tracking-wide">{account.account_number_masked}</span>
          <span aria-hidden="true"> · </span>
          {account.account_name}
        </dd>
      </dl>
    </div>
  );
}
