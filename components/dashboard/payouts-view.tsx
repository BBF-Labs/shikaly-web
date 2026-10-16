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
import { useEffect, useState } from "react";
import { toast } from "sonner";

import type { ISettlementAccount } from "@/interface";
import { cn } from "@/lib/utils";

interface PayoutRecord {
  id: string;
  reference: string;
  date: string;
  destination: string;
  status: "paid" | "processing" | "failed";
  fee: string;
  net: string;
}

const SAMPLE_PAYOUTS: PayoutRecord[] = [
  {
    id: "po-1",
    reference: "#PO-9204",
    date: "Today, 07:30",
    destination: "MTN MoMo ••4410",
    status: "paid",
    fee: "GHS 12.00",
    net: "GHS 2,450.00",
  },
  {
    id: "po-2",
    reference: "#PO-8812",
    date: "Yesterday, 08:15",
    destination: "MTN MoMo ••4410",
    status: "paid",
    fee: "GHS 8.50",
    net: "GHS 1,820.00",
  },
  {
    id: "po-3",
    reference: "#PO-8430",
    date: "14 Oct 2026, 09:00",
    destination: "MTN MoMo ••4410",
    status: "processing",
    fee: "GHS 5.00",
    net: "GHS 1,010.00",
  },
];

const FILTER_OPTIONS = ["All", "Processing", "Paid", "Failed"] as const;
type TFilterOption = (typeof FILTER_OPTIONS)[number];

export interface PayoutsViewProps {
  settlementAccount?: ISettlementAccount | null;
  onWithdraw?: () => void;
  onSaveAccount?: (data: {
    type: "bank" | "momo";
    provider: string;
    accountNumber: string;
  }) => void;
}

export function PayoutsView({
  settlementAccount,
  onWithdraw,
  onSaveAccount,
}: PayoutsViewProps) {
  const [historyFilter, setHistoryFilter] = useState<TFilterOption>("All");
  const [payoutType, setPayoutType] = useState<"bank" | "momo">("momo");
  const [provider, setProvider] = useState<string>("MTN MoMo");
  const [accountNumber, setAccountNumber] = useState<string>("024 412 4410");

  // Debounced auto-verify state for account name resolution
  const [isResolving, setIsResolving] = useState<boolean>(false);
  const [resolvedName, setResolvedName] = useState<string | null>("MEDPLUS PHARMACY LTD");

  useEffect(() => {
    const rawDigits = accountNumber.replace(/\D/g, "");
    if (rawDigits.length >= 10) {
      setIsResolving(true);
      const timer = setTimeout(() => {
        setIsResolving(false);
        setResolvedName("MEDPLUS PHARMACY LTD");
      }, 450);
      return () => clearTimeout(timer);
    } else {
      setIsResolving(false);
      setResolvedName(null);
    }
  }, [accountNumber, provider, payoutType]);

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

  const filteredPayouts = SAMPLE_PAYOUTS.filter((payout) => {
    if (historyFilter === "All") return true;
    return payout.status.toLowerCase() === historyFilter.toLowerCase();
  });

  const destinationSummary = settlementAccount
    ? settlementAccount.method === "momo"
      ? `${settlementAccount.momo_network?.toUpperCase() ?? "MoMo"} ${settlementAccount.account_number_masked}`
      : `${settlementAccount.bank_code ?? "Bank"} ${settlementAccount.account_number_masked}`
    : "MTN MoMo ••4410";

  function handleWithdraw() {
    if (onWithdraw) {
      onWithdraw();
    } else {
      toast.success("Payout requested. Settles on the next business day.");
    }
  }

  function handleSaveAccount() {
    if (onSaveAccount) {
      onSaveAccount({ type: payoutType, provider, accountNumber });
    }
    toast.success("Payout account saved");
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
        <div className="relative overflow-hidden rounded-[28px] bg-[#092E1E] p-7 md:p-8 text-white shadow-[7px_7px_0_#f15a24] flex flex-col justify-between min-h-[300px]">
          {/* Two concentric curves at the top-right: one orange, one white */}
          <span
            className="pointer-events-none absolute rounded-full border-[1.5px] border-white/70"
            style={{ width: 236, height: 236, right: -60, top: -75 }}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute rounded-full border-[2px] border-[#f15a24]"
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
              GHS 4,800.00
            </div>
          </div>

          <div className="relative z-10 mt-auto pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm flex-1 min-w-[200px] text-white/85 leading-relaxed">
              Next payout tomorrow to{" "}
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
            <button
              type="button"
              onClick={handleWithdraw}
              className="rounded-xl bg-[#f15a24] text-white px-5 py-2.5 text-xs font-bold shadow-[2px_2px_0_#fff] hover:opacity-95 transition-transform active:translate-y-0.5"
            >
              Withdraw now
            </button>
          </div>
        </div>

        {/* 3 Right Stat Cards using Lucide Icons (no emojis) */}
        <div className="flex flex-col gap-3.5">
          <div className="rounded-[1.25rem] border border-stone/15 bg-white p-5 shadow-[0_2px_8px_rgb(29_30_27/0.04)] dark:bg-card dark:border-border">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone dark:text-muted-foreground mb-1">
              <Clock className="size-3.5 text-stone dark:text-muted-foreground" aria-hidden="true" />
              <span>Coming from sales</span>
            </div>
            <div className="font-heading text-2xl font-extrabold text-charcoal dark:text-foreground">
              GHS 1,010.00
            </div>
            <div className="text-xs text-stone/80 dark:text-muted-foreground mt-1">
              Settles next working day.
            </div>
          </div>
          <div className="rounded-[1.25rem] border border-stone/15 bg-white p-5 shadow-[0_2px_8px_rgb(29_30_27/0.04)] dark:bg-card dark:border-border">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone dark:text-muted-foreground mb-1">
              <ArrowUpRight className="size-3.5 text-stone dark:text-muted-foreground" aria-hidden="true" />
              <span>Being sent to you</span>
            </div>
            <div className="font-heading text-2xl font-extrabold text-charcoal dark:text-foreground">
              GHS 2,350.00
            </div>
          </div>
          <div className="rounded-[1.25rem] border border-stone/15 bg-white p-5 shadow-[0_2px_8px_rgb(29_30_27/0.04)] dark:bg-card dark:border-border">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone dark:text-muted-foreground mb-1">
              <Star className="size-3.5 fill-current text-stone dark:text-muted-foreground" aria-hidden="true" />
              <span>Earned all time</span>
            </div>
            <div className="font-heading text-2xl font-extrabold text-charcoal dark:text-foreground">
              GHS 51,230.00
            </div>
            <div className="text-xs text-stone/80 dark:text-muted-foreground mt-1">
              Includes cash and manual MoMo.
            </div>
          </div>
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
              <button
                key={opt}
                type="button"
                onClick={() => setHistoryFilter(opt)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold transition-all border",
                  historyFilter === opt
                    ? "bg-[#082A1A] text-white border-[#082A1A] dark:bg-primary dark:text-primary-foreground dark:border-primary"
                    : "bg-white text-stone border-stone/20 hover:border-stone/40 dark:bg-card dark:text-muted-foreground dark:border-border",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {filteredPayouts.length === 0 ? (
          <div className="rounded-[1.5rem] border-2 border-dashed border-stone/20 bg-white p-12 text-center flex flex-col items-center dark:bg-card dark:border-border mb-8">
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
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[1.25rem] border border-stone/15 bg-white shadow-sm dark:bg-card dark:border-border mb-8">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone/15 bg-stone/5 dark:bg-muted/30 text-[0.6875rem] font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3.5">Reference</th>
                  <th scope="col" className="px-5 py-3.5">Date &amp; Time</th>
                  <th scope="col" className="px-5 py-3.5">Destination</th>
                  <th scope="col" className="px-5 py-3.5">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Fee</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Net Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone/10 dark:divide-border">
                {filteredPayouts.map((payout) => (
                  <tr
                    key={payout.id}
                    className="hover:bg-sand/30 dark:hover:bg-muted/40 transition-colors"
                  >
                    <td className="px-5 py-4 font-mono font-bold text-xs text-charcoal dark:text-foreground">
                      {payout.reference}
                    </td>
                    <td className="px-5 py-4 text-xs text-stone dark:text-muted-foreground">
                      {payout.date}
                    </td>
                    <td className="px-5 py-4 font-medium text-xs text-charcoal dark:text-foreground">
                      {payout.destination}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold",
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
                    <td className="px-5 py-4 text-right text-xs font-mono text-stone dark:text-muted-foreground">
                      {payout.fee}
                    </td>
                    <td className="px-5 py-4 text-right font-heading font-extrabold text-charcoal dark:text-foreground">
                      {payout.net}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Payout Account Section (Without Business Verification section) */}
      <section
        id="settlement"
        className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 pt-6 border-t border-stone/15 dark:border-border scroll-mt-6"
      >
        <div>
          <h3 className="font-heading font-bold text-lg text-charcoal dark:text-foreground">
            Payout account
          </h3>
          <p className="mt-1 text-sm text-stone dark:text-muted-foreground leading-relaxed">
            Where Paystack sends your money. The account name must match the owner or business.
          </p>
        </div>
        <div className="rounded-[1.25rem] border border-stone/15 bg-white p-6 shadow-sm dark:bg-card dark:border-border">
          <div className="text-sm font-bold mb-3 text-charcoal dark:text-foreground">
            Payout type
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
            <button
              type="button"
              onClick={() => {
                setPayoutType("bank");
                setProvider("GCB Bank");
              }}
              className={cn(
                "flex items-center gap-3.5 p-4 rounded-xl border text-left transition-all",
                payoutType === "bank"
                  ? "border-charcoal bg-white shadow-[3px_3px_0_#191A19] dark:border-foreground dark:bg-muted/40 dark:shadow-[3px_3px_0_#fff]"
                  : "border-stone/20 bg-stone/5 hover:border-stone/40 dark:bg-muted/10 dark:border-border",
              )}
            >
              <div className="size-10 rounded-xl bg-stone/10 flex items-center justify-center shrink-0 dark:bg-muted">
                <Landmark className="size-5 text-charcoal dark:text-foreground" />
              </div>
              <div>
                <b className="text-sm font-semibold text-charcoal dark:text-foreground block">
                  Bank account
                </b>
                <span className="block text-xs text-stone dark:text-muted-foreground">
                  Ghana bank via GhIPSS
                </span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setPayoutType("momo");
                setProvider("MTN MoMo");
              }}
              className={cn(
                "flex items-center gap-3.5 p-4 rounded-xl border text-left transition-all",
                payoutType === "momo"
                  ? "border-charcoal bg-white shadow-[3px_3px_0_#191A19] dark:border-foreground dark:bg-muted/40 dark:shadow-[3px_3px_0_#fff]"
                  : "border-stone/20 bg-stone/5 hover:border-stone/40 dark:bg-muted/10 dark:border-border",
              )}
            >
              <div className="size-10 rounded-xl bg-stone/10 flex items-center justify-center shrink-0 dark:bg-muted">
                <Smartphone className="size-5 text-charcoal dark:text-foreground" />
              </div>
              <div>
                <b className="text-sm font-semibold text-charcoal dark:text-foreground block">
                  Mobile money
                </b>
                <span className="block text-xs text-stone dark:text-muted-foreground">
                  MTN, Telecel or AirtelTigo
                </span>
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-xs font-semibold text-charcoal dark:text-foreground block mb-1.5">
                Provider
              </label>
              <select
                className="w-full rounded-xl border border-stone/25 bg-white px-3.5 py-2.5 text-sm text-charcoal shadow-sm outline-none transition focus:border-charcoal focus:ring-1 focus:ring-charcoal dark:bg-card dark:border-border dark:text-foreground"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              >
                {payoutType === "momo" ? (
                  <>
                    <option value="MTN MoMo">MTN MoMo</option>
                    <option value="Telecel Cash">Telecel Cash</option>
                    <option value="AirtelTigo Money">AirtelTigo Money</option>
                  </>
                ) : (
                  <>
                    <option value="GCB Bank">GCB Bank</option>
                    <option value="Ecobank Ghana">Ecobank Ghana</option>
                    <option value="Stanbic Bank">Stanbic Bank</option>
                    <option value="Absa Bank Ghana">Absa Bank Ghana</option>
                    <option value="Fidelity Bank">Fidelity Bank</option>
                    <option value="CalBank">CalBank</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-charcoal dark:text-foreground block mb-1.5">
                {payoutType === "momo" ? "Phone Number" : "Account Number"}
              </label>
              <input
                className="w-full rounded-xl border border-stone/25 bg-white px-3.5 py-2.5 text-sm font-mono text-charcoal shadow-sm outline-none transition focus:border-charcoal focus:ring-1 focus:ring-charcoal dark:bg-card dark:border-border dark:text-foreground"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder={payoutType === "momo" ? "0XX XXX XXXX" : "Account Number"}
              />
              {/* Debounced live auto-verification display */}
              <div className="min-h-5 mt-1.5 flex items-center">
                {isResolving ? (
                  <div className="flex items-center gap-1.5 text-xs text-stone dark:text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin text-charcoal dark:text-foreground" />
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
            <button
              type="button"
              onClick={handleSaveAccount}
              className="rounded-xl bg-charcoal px-5 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0_#191A19] hover:bg-charcoal/90 transition-all dark:bg-foreground dark:text-background"
            >
              Save payout account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
