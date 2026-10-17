"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  Loader2,
  Smartphone,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import type { IBankItem, ISettlementAccount } from "@/interface";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { OptionCard } from "@/components/ui/option-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn, formatGHS } from "@/lib/utils";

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
  onResolveAccount?: (params: { accountNumber: string; bankCode: string }) => Promise<string | null> | void;
  onWithdraw?: () => void;
  onSaveAccount?: (data: {
    type: "bank" | "momo";
    provider: string;
    accountNumber: string;
    accountName?: string;
  }) => Promise<unknown> | void;
  isSavingAccount?: boolean;
}

export function PayoutsView({
  settlementAccount,
  payouts = [],
  readyToWithdrawMinor = 0,
  comingFromSalesMinor = 0,
  beingSentMinor = 0,
  earnedAllTimeMinor = 0,
  banks = [],
  onResolveAccount,
  onWithdraw,
  onSaveAccount,
  isSavingAccount = false,
}: PayoutsViewProps) {
  const [historyFilter, setHistoryFilter] = useState<TFilterOption>("All");
  const [payoutType, setPayoutType] = useState<"bank" | "momo">(
    settlementAccount?.method === "bank" ? "bank" : "momo",
  );
  const [provider, setProvider] = useState<string>(
    settlementAccount?.method === "bank"
      ? (settlementAccount.bank_code ?? "GCB")
      : (settlementAccount?.momo_network ?? "MTN"),
  );
  const [accountNumber, setAccountNumber] = useState<string>(
    settlementAccount?.account_number_masked ?? "",
  );

  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [resolvedName, setResolvedName] = useState<string | null>(
    settlementAccount?.account_name ?? null,
  );

  const availableProviders = useMemo(() => {
    if (banks && banks.length > 0) {
      if (payoutType === "momo") {
        const momo = banks.filter(
          (b) => b.type === "mobile_money" || /momo|mtn|telecel|airtel/i.test(b.name),
        );
        if (momo.length > 0) return momo;
      } else {
        const bankList = banks.filter(
          (b) => b.type !== "mobile_money" && !/momo|telecel|airtel/i.test(b.name),
        );
        if (bankList.length > 0) return bankList;
      }
    }
    return payoutType === "momo"
      ? [
          { code: "MTN", name: "MTN MoMo" },
          { code: "VOD", name: "Telecel Cash" },
          { code: "ATL", name: "AirtelTigo Money" },
        ]
      : [
          { code: "GCB", name: "GCB Bank" },
          { code: "ECO", name: "Ecobank Ghana" },
          { code: "STA", name: "Stanbic Bank" },
          { code: "ABS", name: "Absa Bank Ghana" },
          { code: "FID", name: "Fidelity Bank" },
          { code: "CAL", name: "CalBank" },
        ];
  }, [banks, payoutType]);

  useEffect(() => {
    const rawDigits = accountNumber.replace(/\D/g, "");
    if (rawDigits.length >= 10 && provider) {
      setIsResolving(true);
      let isCurrent = true;
      const timer = setTimeout(async () => {
        try {
          if (onResolveAccount) {
            const name = await onResolveAccount({ accountNumber: rawDigits, bankCode: provider });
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
  }, [accountNumber, provider, payoutType, settlementAccount?.account_name, onResolveAccount]);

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

  return (
    <div className="flex flex-col gap-6">
      {/* Page Header */}
      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-charcoal sm:text-4xl dark:text-foreground">
          Get paid
        </h1>
        <p className="mt-1 text-sm text-stone dark:text-muted-foreground">
          Card and MoMo payments settle from Paystack straight to you. Shikaly never holds your money.
        </p>
      </div>

      {/* Top Grid: Ready to withdraw + Right Stats */}
      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5 mb-2">
        {/* Wallet / Amount Card: matching reference UI with signature orange hard shadow and dual concentric curves */}
        <Card variant="balance" className="p-7 md:p-8 flex flex-col justify-between min-h-75">
          {/* Two concentric curves at the top-right: one orange, one white */}
          <span
            className="pointer-events-none absolute rounded-full border-[1.5px] border-white/70"
            style={{ width: 236, height: 236, right: -60, top: -75 }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute rounded-full border-2 border-[#f15a24]"
            style={{ width: 228, height: 228, right: -56, top: -71 }}
            aria-hidden="true"
          />
          <div className="relative z-10">
            <div className="flex justify-between items-start">
              <span className="text-sm font-medium text-emerald-100/75">Ready to withdraw</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#191A19] shadow-sm">
                Verified
              </span>
            </div>
            <div className="font-heading text-5xl md:text-6xl font-extrabold tracking-tight my-7 text-white">
              {formatGHS(readyToWithdrawMinor)}
            </div>
          </div>

          <div className="relative z-10 mt-auto pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm flex-1 min-w-50 text-white/85 leading-relaxed">
              {readyToWithdrawMinor > 0 ? "Next payout scheduled to " : "Future settlements deposit to "}
              <a
                href="#settlement"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("settlement")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="font-bold text-emerald-300 underline decoration-emerald-400/60 underline-offset-4 hover:text-white transition-colors cursor-pointer"
              >
                {destinationSummary}
              </a>
              .
            </p>
            <Button
              type="button"
              size="sm"
              onClick={handleWithdraw}
              disabled={readyToWithdrawMinor === 0}
              className="bg-[#f15a24] hover:bg-[#d84814] text-white border-0 disabled:opacity-50"
            >
              Withdraw now
            </Button>
          </div>
        </Card>

        {/* 3 Right Stat Cards using Lucide Icons (no emojis) */}
        <div className="flex flex-col gap-3.5">
          <Card className="p-5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone dark:text-muted-foreground mb-1">
              <Clock className="size-3.5 text-stone dark:text-muted-foreground" aria-hidden="true" />
              <span>Coming from sales</span>
            </div>
            <div className="font-heading text-2xl font-extrabold text-charcoal dark:text-foreground">
              {formatGHS(comingFromSalesMinor)}
            </div>
            <div className="text-xs text-stone/80 dark:text-muted-foreground mt-1">
              Settles next working day.
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone dark:text-muted-foreground mb-1">
              <ArrowUpRight className="size-3.5 text-stone dark:text-muted-foreground" aria-hidden="true" />
              <span>Being sent to you</span>
            </div>
            <div className="font-heading text-2xl font-extrabold text-charcoal dark:text-foreground">
              {formatGHS(beingSentMinor)}
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone dark:text-muted-foreground mb-1">
              <Star className="size-3.5 fill-current text-stone dark:text-muted-foreground" aria-hidden="true" />
              <span>Earned all time</span>
            </div>
            <div className="font-heading text-2xl font-extrabold text-charcoal dark:text-foreground">
              {formatGHS(earnedAllTimeMinor)}
            </div>
            <div className="text-xs text-stone/80 dark:text-muted-foreground mt-1">
              Includes cash and manual MoMo.
            </div>
          </Card>
        </div>
      </div>

      <p className="text-xs text-stone dark:text-muted-foreground mb-4">
        Payouts go to your verified bank or MoMo account. Paystack fees are shown on each payout.
      </p>

      {/* Payout History Section */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl font-heading font-bold text-charcoal dark:text-foreground">
            Payout history
          </h2>
          <div className="flex flex-wrap gap-1.5 ml-auto">
            {FILTER_OPTIONS.map((opt) => (
              <Button
                key={opt}
                type="button"
                size="sm"
                variant={historyFilter === opt ? "default" : "outline"}
                onClick={() => setHistoryFilter(opt)}
                className="rounded-[10px]"
              >
                {opt}
              </Button>
            ))}
          </div>
        </div>

        {filteredPayouts.length === 0 ? (
          <Card className="p-12 text-center flex flex-col items-center mb-8 border-dashed">
            <div className="size-12 rounded-xl bg-stone/10 flex items-center justify-center text-charcoal dark:bg-muted dark:text-foreground mb-3">
              <CreditCard className="size-6" />
            </div>
            <h3 className="font-heading text-lg font-bold text-charcoal dark:text-foreground">
              No payouts yet
            </h3>
            <p className="text-sm text-stone dark:text-muted-foreground mt-1">
              {historyFilter === "All"
                ? "Once you're verified, every Paystack payout lands here."
                : `No payouts currently marked as "${historyFilter}".`}
            </p>
          </Card>
        ) : (
          <Card className="overflow-x-auto p-0 mb-8">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-stone/5 dark:bg-muted/30 text-[0.6875rem] font-bold uppercase tracking-wider text-muted dark:text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Reference</th>
                  <th scope="col" className="px-5 py-3.5">Date &amp; Time</th>
                  <th scope="col" className="px-5 py-3.5">Destination</th>
                  <th scope="col" className="px-5 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Fee</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Net Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPayouts.map((payout) => (
                  <tr
                    key={payout.id}
                    className="hover:bg-sand/30 dark:hover:bg-muted/40 transition-colors"
                  >
                    <td className="px-5 py-4 font-mono font-bold text-xs text-ink dark:text-foreground">
                      {payout.reference}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted dark:text-muted-foreground">
                      {payout.date}
                    </td>
                    <td className="px-5 py-4 font-medium text-xs text-ink dark:text-foreground">
                      {payout.destination}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-[6px] text-xs font-bold",
                          payout.status === "paid" &&
                            "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
                          payout.status === "processing" &&
                            "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
                          payout.status === "failed" &&
                            "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300",
                        )}
                      >
                        {payout.status === "paid"
                          ? "Paid"
                          : payout.status === "processing"
                            ? "Processing"
                            : "Failed"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right text-xs font-mono text-muted dark:text-muted-foreground">
                      {payout.fee}
                    </td>
                    <td className="px-5 py-4 text-right font-heading font-extrabold text-ink dark:text-foreground">
                      {payout.net}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>

      {/* Payout Account Section (Without Business Verification section) */}
      <section
        id="settlement"
        className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 pt-6 border-t border-border scroll-mt-6"
      >
        <div>
          <h3 className="font-heading font-bold text-lg text-ink dark:text-foreground">
            Payout account
          </h3>
          <p className="mt-1 text-sm text-muted dark:text-muted-foreground leading-relaxed">
            Where Paystack sends your money. The account name must match the owner or business.
          </p>
        </div>
        <Card className="p-6">
          <div className="text-sm font-bold mb-3 text-ink dark:text-foreground">
            Payout type
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <OptionCard
              selected={payoutType === "bank"}
              onClick={() => {
                setPayoutType("bank");
                setProvider("GCB Bank");
              }}
              icon={<Landmark className="size-5" />}
              title="Bank account"
              description="Ghana bank via GhIPSS"
            />
            <OptionCard
              selected={payoutType === "momo"}
              onClick={() => {
                setPayoutType("momo");
                setProvider("MTN");
              }}
              icon={<Smartphone className="size-5" />}
              title="Mobile money"
              description="MTN, Telecel or AirtelTigo"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-xs font-semibold text-ink dark:text-foreground block mb-1.5">
                Provider
              </label>
              <Select
                value={provider}
                onValueChange={(val) => val && setProvider(val as string)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {availableProviders.map((prov) => (
                    <SelectItem key={prov.code || prov.name} value={prov.code || prov.name}>
                      {prov.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-ink dark:text-foreground block mb-1.5">
                {payoutType === "momo" ? "Phone Number" : "Account Number"}
              </label>
              <Input
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder={payoutType === "momo" ? "0XX XXX XXXX" : "Account Number"}
                className="font-mono"
              />
              {/* Debounced live auto-verification display */}
              <div className="min-h-5 mt-1.5 flex items-center">
                {isResolving ? (
                  <div className="flex items-center gap-1.5 text-xs text-muted dark:text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin text-ink dark:text-foreground" />
                    <span>Resolving account name...</span>
                  </div>
                ) : resolvedName ? (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      Name found: <span className="font-bold tracking-wide">{resolvedName}</span>
                    </span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="forest"
              size="default"
              disabled={isSavingAccount || isResolving}
              onClick={handleSaveAccount}
            >
              {isSavingAccount ? "Saving..." : "Save payout account"}
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
