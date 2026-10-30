"use client";

import { CheckCircle2, CreditCard, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import type { IBankItem, ISettlementAccount } from "@/interface";
import { Button } from "@/components/ui/button";
import { DataTable, type ColumnDef } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatTile } from "@/components/charts";
import { cn } from "@/lib/utils";

import { PillTabs } from "./pill-tabs";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface PayoutRecord {
  id: string;
  reference: string;
  date: string;
  destination: string;
  status: "paid" | "processing" | "failed";
  fee: string;
  net: string;
}

const FILTER_OPTIONS = ["All", "Processing", "Paid", "Failed"] as const;
type TFilterOption = (typeof FILTER_OPTIONS)[number];

export interface PayoutsViewProps {
  settlementAccount?: ISettlementAccount | null;
  payouts?: PayoutRecord[];
  readyToWithdrawMinor?: number;
  comingFromSalesMinor?: number;
  beingSentMinor?: number;
  earnedAllTimeMinor?: number;
  banks?: IBankItem[];
  networks?: IBankItem[];
  isLoadingProviders?: boolean;
  /** Who pays the platform fee, e.g. "5% comes out of each card and MoMo payment unless customers pay it." */
  platformFeeNote?: string;
  onResolveAccount?: (params: { accountNumber: string; bankCode: string }) => Promise<string | null> | void;
  onWithdraw?: () => void;
  onSaveAccount?: (data: {
    type: "bank" | "momo";
    provider: string;
    accountNumber: string;
    accountName?: string;
  }) => Promise<unknown> | void;
  isSavingAccount?: boolean;
  /** Shown under the header, before the balance: a verification prompt. */
  notice?: React.ReactNode;
  /** Shown last: settings that rarely change, like the card and MoMo provider. */
  after?: React.ReactNode;
}

export function PayoutsView({
  settlementAccount,
  payouts = [],
  readyToWithdrawMinor = 0,
  comingFromSalesMinor = 0,
  beingSentMinor = 0,
  earnedAllTimeMinor = 0,
  banks = [],
  networks = [],
  isLoadingProviders = false,
  platformFeeNote = "",
  onResolveAccount,
  onWithdraw,
  onSaveAccount,
  isSavingAccount = false,
  notice,
  after,
}: PayoutsViewProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const [historyFilter, setHistoryFilter] = useState<TFilterOption>("All");
  const [payoutType, setPayoutType] = useState<"bank" | "momo">(
    settlementAccount?.method === "bank" ? "bank" : "momo",
  );
  const [provider, setProvider] = useState<string>(
    settlementAccount?.method === "bank"
      ? (settlementAccount.bank_code ?? "")
      : (settlementAccount?.momo_network ?? ""),
  );
  const [accountNumber, setAccountNumber] = useState("");
  const [editingAccount, setEditingAccount] = useState(!settlementAccount);

  const onResolveRef = useRef(onResolveAccount);
  useEffect(() => {
    onResolveRef.current = onResolveAccount;
  });
  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [resolvedName, setResolvedName] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!settlementAccount) {
      setEditingAccount(true);
      return;
    }
    setEditingAccount(false);
    setPayoutType(settlementAccount.method);
    setProvider(settlementAccount.method === "bank" ? settlementAccount.bank_code ?? "" : settlementAccount.momo_network ?? "");
    setAccountNumber("");
    setResolvedName(null);
  }, [settlementAccount?.method, settlementAccount?.bank_code, settlementAccount?.momo_network, settlementAccount?.account_number_masked]);

  const availableProviders = payoutType === "momo" ? networks : banks;

  useEffect(() => {
    const rawDigits = accountNumber.replace(/\D/g, "");
    if (rawDigits.length >= 10 && provider) {
      setIsResolving(true);
      let isCurrent = true;
      const timer = setTimeout(async () => {
        try {
          if (onResolveRef.current) {
            const name = await onResolveRef.current({ accountNumber: rawDigits, bankCode: provider });
            if (isCurrent) {
              setResolvedName(name || settlementAccount?.account_name || null);
            }
          } else {
            if (isCurrent) {
              setResolvedName(settlementAccount?.account_name ?? null);
            }
          }
        } catch {
          if (isCurrent) setResolvedName(null);
        } finally {
          if (isCurrent) setIsResolving(false);
        }
      }, 500);

      return () => {
        isCurrent = false;
        clearTimeout(timer);
      };
    } else {
      setIsResolving(false);
      setResolvedName(null);
    }
  }, [accountNumber, provider, payoutType, settlementAccount?.account_name]);

  useEffect(() => {
    function scrollToSettlementIfHash() {
      if (typeof window !== "undefined" && window.location.hash === "#settlement") {
        const el = document.getElementById("settlement");
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth" });
          }, 150);
        }
      }
    }

    scrollToSettlementIfHash();
    window.addEventListener("hashchange", scrollToSettlementIfHash);
    return () => window.removeEventListener("hashchange", scrollToSettlementIfHash);
  }, []);

  const filteredPayouts = payouts.filter((payout) => {
    if (historyFilter === "All") return true;
    return payout.status.toLowerCase() === historyFilter.toLowerCase();
  });

  const destinationSummary = settlementAccount
    ? settlementAccount.method === "momo"
      ? `${settlementAccount.momo_network?.toUpperCase() ?? "MoMo"} ${settlementAccount.account_number_masked}`
      : `${settlementAccount.bank_code ?? "Bank"} ${settlementAccount.account_number_masked}`
    : "No payout account linked yet";

  function handleWithdraw() {
    if (onWithdraw) {
      onWithdraw();
    } else {
      toast.success("Payout requested. Settles on the next business day.");
    }
  }

  async function handleSaveAccount() {
    if (!accountNumber.trim()) {
      toast.error("Please enter an account or phone number");
      return;
    }
    if (onSaveAccount) {
      try {
        await onSaveAccount({
          type: payoutType,
          provider,
          accountNumber: accountNumber.trim(),
          accountName: resolvedName || undefined,
        });
        toast.success("Payout settlement account updated successfully");
      } catch {
        // Handled in parent
      }
    } else {
      toast.success("Payout account saved");
    }
  }

  const STATUS_LABEL = { paid: "Paid", processing: "Processing", failed: "Failed" } as const;
  const STATUS_CLASS = {
    paid: "bg-(--lp-mint) text-(--lp-mint-ink)",
    processing: "bg-(--lp-raise) text-(--lp-ink)",
    failed: "bg-(--lp-ember) text-(--lp-ember-ink)",
  } as const;

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.035em]">Get paid</h1>
        <p className="max-w-2xl text-[0.9375rem] text-(--lp-muted)">Card and MoMo payments settle from Paystack straight to you. Shikaly never holds your money.</p>
      </header>

      {notice}

      <section aria-label="Balance" className="grid grid-cols-1 gap-2 lg:grid-cols-[1.5fr_1fr]">
        <div className="relative flex min-h-64 flex-col justify-between gap-8 overflow-hidden rounded-[1.25rem] bg-(--lp-ember) p-6 text-(--lp-ember-ink) sm:p-8">
          <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full border border-(--lp-ember-ink)/25" />
          <span aria-hidden="true" className="pointer-events-none absolute -top-14 -right-10 size-56 rounded-full border border-(--lp-ember-ink)/25" />
          <div className="relative flex flex-col gap-3">
            <p className="text-base font-medium opacity-80">Ready to withdraw</p>
            <p className="text-[clamp(2.5rem,6vw,4.25rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums">{formatPrice(readyToWithdrawMinor)}</p>
          </div>
          <div className="relative flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-sm text-[0.9375rem] leading-snug">
              {readyToWithdrawMinor > 0 ? "Next payout goes to " : "Future settlements go to "}
              <a
                href="#settlement"
                onClick={(event) => {
                  event.preventDefault();
                  document.getElementById("settlement")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="font-semibold underline underline-offset-4"
              >
                {destinationSummary}
              </a>
              .
            </p>
            <Button type="button" variant="dark" onClick={handleWithdraw} disabled={readyToWithdrawMinor === 0} className="h-12 rounded-full px-6 text-base disabled:opacity-40">
              Withdraw now
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
          <StatTile tone="green" title="Coming from sales" value={formatPrice(comingFromSalesMinor)} note="Settles next working day" className="min-h-0 lg:flex-1" />
          <StatTile tone="mint" title="Being sent to you" value={formatPrice(beingSentMinor)} note="On its way to your account" className="min-h-0 lg:flex-1" />
          <StatTile tone="sand" title="Earned all time" value={formatPrice(earnedAllTimeMinor)} note="Includes cash and manual MoMo" className="min-h-0 lg:flex-1" />
        </div>
      </section>

      <section aria-label="Payout history" className="flex flex-col gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Payout history</h2>
            <p className="text-sm text-(--lp-muted)">The platform fee is shown on each payout. {platformFeeNote}</p>
          </div>
          <PillTabs<TFilterOption>
            label="Filter payouts"
            value={historyFilter}
            onChange={setHistoryFilter}
            className="bg-(--lp-bg)"
            options={FILTER_OPTIONS.map((option) => ({ value: option, label: option }))}
          />
        </div>

        <DataTable
          columns={[
            { id: "reference", header: "Reference", cell: ({ row }) => <span className="font-mono text-sm font-semibold">{row.reference}</span> },
            { id: "date", header: "Date and time", cell: ({ row }) => <span className="text-sm text-(--lp-muted)">{row.date}</span> },
            { id: "destination", header: "Sent to", cell: ({ row }) => <span className="text-sm font-medium">{row.destination}</span> },
            {
              id: "status",
              header: "Status",
              cell: ({ row }) => <span className={cn("inline-flex rounded-full px-3 py-1 text-sm font-medium", STATUS_CLASS[row.status])}>{STATUS_LABEL[row.status]}</span>,
            },
            { id: "fee", header: "Fee", headerClassName: "text-right", className: "text-right text-sm tabular-nums text-(--lp-muted)", cell: ({ row }) => row.fee },
            { id: "net", header: "You get", headerClassName: "text-right", className: "text-right font-semibold tabular-nums", cell: ({ row }) => row.net },
          ]}
          data={filteredPayouts}
          pageSize={10}
          emptyTitle="No payouts yet"
          emptyDescription={historyFilter === "All" ? "Once you're verified, every Paystack payout lands here." : `No payouts currently marked as "${historyFilter}".`}
          emptyIcon={<CreditCard className="size-7" aria-hidden="true" />}
        />
      </section>

      <section id="settlement" aria-label="Payout account" className="flex scroll-mt-6 flex-col gap-4 rounded-[1.25rem] bg-(--lp-surface) p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Payout account</h2>
            <p className="text-sm text-(--lp-muted)">Where Paystack sends your money. The account name must match the owner or the business.</p>
          </div>
          {(!settlementAccount || editingAccount) && <PillTabs<"bank" | "momo">
            label="Payout type"
            value={payoutType}
            onChange={(next) => {
              setPayoutType(next);
              setProvider("");
              setAccountNumber("");
              setResolvedName(null);
            }}
            className="bg-(--lp-bg)"
            options={[
              { value: "momo", label: "Mobile money" },
              { value: "bank", label: "Bank account" },
            ]}
          />}
        </div>

        {settlementAccount && !editingAccount ? (
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-[1rem] bg-(--lp-bg) p-4 sm:p-5">
            <dl className="grid min-w-0 flex-1 grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-(--lp-muted)">Account type</dt>
                <dd className="mt-0.5 font-medium">{settlementAccount.method === "momo" ? "Mobile money" : "Bank account"}</dd>
              </div>
              <div>
                <dt className="text-sm text-(--lp-muted)">{settlementAccount.method === "momo" ? "Network" : "Bank"}</dt>
                <dd className="mt-0.5 font-medium">
                  {(settlementAccount.method === "momo" ? networks : banks).find((item) => item.code === (settlementAccount.method === "momo" ? settlementAccount.momo_network : settlementAccount.bank_code))?.name
                    ?? (settlementAccount.method === "momo" ? settlementAccount.momo_network : settlementAccount.bank_code)
                    ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-(--lp-muted)">Account name</dt>
                <dd className="mt-0.5 truncate font-medium">{settlementAccount.account_name || "—"}</dd>
              </div>
              <div>
                <dt className="text-sm text-(--lp-muted)">{settlementAccount.method === "momo" ? "Phone number" : "Account number"}</dt>
                <dd className="mt-0.5 font-medium tabular-nums">{settlementAccount.account_number_masked || "—"}</dd>
              </div>
            </dl>
            <Button type="button" variant="ghost" onClick={() => setEditingAccount(true)} className="h-11 rounded-full px-5">
              Edit account
            </Button>
          </div>
        ) : (
          <>
        {settlementAccount && <div className="flex justify-end"><Button type="button" variant="ghost" onClick={() => setEditingAccount(false)} className="h-10 rounded-full px-4">Cancel</Button></div>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">{payoutType === "momo" ? "Network" : "Bank"}</label>
            <Select value={provider} onValueChange={(value) => value && setProvider(value as string)}>
              <SelectTrigger className="h-12 rounded-full bg-(--lp-bg) px-4 text-base" disabled={isLoadingProviders || availableProviders.length === 0}>
                <SelectValue placeholder={isLoadingProviders ? "Loading…" : availableProviders.length ? "Select" : "No options available"} />
              </SelectTrigger>
              <SelectContent>
                {availableProviders.map((item) => (
                  <SelectItem key={item.code || item.name} value={item.code || item.name}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium" htmlFor="payout-number">
              {payoutType === "momo" ? "Phone number" : "Account number"}
            </label>
            <Input
              id="payout-number"
              value={accountNumber}
              onChange={(event) => setAccountNumber(event.target.value)}
              placeholder={payoutType === "momo" ? "0XX XXX XXXX" : "Enter account number"}
              inputMode="numeric"
              className="h-12 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) px-4 text-base tabular-nums"
            />
            <div className="min-h-5">
              {isResolving ? (
                <p className="flex items-center gap-1.5 text-sm text-(--lp-muted)">
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  Looking up the account name
                </p>
              ) : resolvedName ? (
                <p className="flex items-center gap-1.5 text-sm font-medium">
                  <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                  {resolvedName}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <Button type="button" variant="dark" disabled={isSavingAccount || isResolving || !provider || !accountNumber.trim()} onClick={handleSaveAccount} className="h-12 self-start rounded-full px-6 text-base">
          {isSavingAccount ? "Saving…" : "Save payout account"}
        </Button>
          </>
        )}
      </section>

      {after}
    </div>
  );
}
