"use client";

import { useState } from "react";
import {
  ShoppingCart,
  Layers,
  Smartphone,
  ShieldCheck,
  CheckCircle,
  Clock,
  Wifi,
  Building,
  Receipt,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type TTab = "pos" | "inventory" | "payments" | "ledger";

export function ProductPreview() {
  const [activeTab, setActiveTab] = useState<TTab>("pos");

  return (
    <div className="relative mx-auto max-w-6xl rounded-3xl border border-white/1 bg-linear-to-b from-white/4 to-black/40 p-4 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-black/60">
      {/* Background glow highlights */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-96 rounded-full bg-emerald-500/15 blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-24 right-1/4 h-72 w-96 rounded-full bg-teal-500/10 blur-[100px] pointer-events-none" />

      {/* Tabs navigation */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3 pb-6 border-b border-white/8">
        {[
          { id: "pos", label: "Offline-First POS", icon: ShoppingCart },
          { id: "inventory", label: "Multi-Branch Inventory", icon: Layers },
          { id: "payments", label: "Paystack & MoMo Engine", icon: Smartphone },
          { id: "ledger", label: "Immutable Ledger", icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TTab)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium transition-all",
                isActive
                  ? "bg-white/15 text-white shadow-lg shadow-black/20 border border-white/20"
                  : "text-muted-foreground hover:bg-white/5 hover:text-white border border-transparent",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  isActive ? "text-emerald-400" : "text-muted-foreground",
                )}
              />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: POS Simulator */}
      {activeTab === "pos" && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Cart & Register */}
          <div className="lg:col-span-7 rounded-2xl border border-white/8 bg-black/40 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/8">
              <div className="flex items-center gap-2.5">
                <div className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Terminal #01 · Osu Main Store
                </span>
              </div>
              <Badge
                variant="outline"
                className="text-[11px] border-emerald-500/40 text-emerald-400 bg-emerald-500/10 gap-1.5"
              >
                <Wifi className="h-3 w-3" />
                Offline Ready (0 pending)
              </Badge>
            </div>

            {/* Cart Items */}
            <div className="mt-4 space-y-3">
              {[
                {
                  name: "Ideal Evaporated Milk (160g)",
                  qty: 2,
                  unitPrice: 14.5,
                  total: 29.0,
                },
                {
                  name: "Royal Aroma Fragrant Rice (5kg)",
                  qty: 1,
                  unitPrice: 135.0,
                  total: 135.0,
                },
                {
                  name: "Voltic Natural Mineral Water (1.5L × 6)",
                  qty: 1,
                  unitPrice: 38.0,
                  total: 38.0,
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-white/2 border border-white/2"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-400 font-mono">
                      {item.qty}×
                    </span>
                    <div>
                      <p className="text-sm font-medium text-white">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        GH₵ {item.unitPrice.toFixed(2)} each
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold font-mono text-white">
                    GH₵ {item.total.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Total Breakdown */}
            <div className="mt-6 pt-4 border-t border-white/8 space-y-2 text-xs text-muted-foreground font-mono">
              <div className="flex justify-between">
                <span>Subtotal (3 items)</span>
                <span className="text-white">GH₵ 202.00</span>
              </div>
              <div className="flex justify-between">
                <span>GRA E-VAT (15%) + NHIL/GETFund</span>
                <span className="text-white">GH₵ 30.30</span>
              </div>
              <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/8">
                <span>Total Due</span>
                <span className="text-emerald-400">GH₵ 232.30</span>
              </div>
            </div>

            {/* Payment buttons */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-xs py-5 rounded-xl shadow-lg shadow-emerald-500/20">
                <Smartphone className="h-4 w-4 mr-2" />
                Prompt MoMo (GH₵ 232.30)
              </Button>
              <Button
                variant="outline"
                className="w-full border-white/20 text-white hover:bg-white/10 font-semibold text-xs py-5 rounded-xl"
              >
                Cash Tender
              </Button>
            </div>
          </div>

          {/* Right: Live E-VAT Receipt Preview */}
          <div className="lg:col-span-5 rounded-2xl border border-white/8 bg-white/2 p-5 backdrop-blur-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/8">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Receipt className="h-3.5 w-3.5 text-teal-400" />
                  GRA Compliant Fiscal Receipt
                </span>
                <Badge
                  variant="outline"
                  className="text-[10px] border-white/20 text-muted-foreground"
                >
                  ESC/POS 80mm
                </Badge>
              </div>

              <div className="mt-4 p-4 rounded-xl bg-black/60 border border-white/5 font-mono text-xs space-y-3">
                <div className="text-center pb-2 border-b border-dashed border-white/20">
                  <p className="font-bold text-sm text-white">
                    SHIKALY SUPERMARKET
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    TIN: C0004918274 · Osu Branch
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Accra, Greater Accra
                  </p>
                </div>

                <div className="space-y-1 text-[11px]">
                  <p className="text-muted-foreground">
                    Receipt #:{" "}
                    <span className="text-white font-bold">REC-2026-00491</span>
                  </p>
                  <p className="text-muted-foreground">
                    Cashier:{" "}
                    <span className="text-white">Kofi Mensah (PIN ****)</span>
                  </p>
                  <p className="text-muted-foreground">
                    Tender:{" "}
                    <span className="text-emerald-400">MTN Mobile Money</span>
                  </p>
                </div>

                <div className="pt-2 border-t border-dashed border-white/20 flex justify-between font-bold text-white">
                  <span>TOTAL PAID</span>
                  <span className="text-emerald-400">GH₵ 232.30</span>
                </div>

                <div className="pt-2 border-t border-dashed border-white/20 text-center text-[10px] text-muted-foreground">
                  <p className="text-emerald-400 font-semibold">
                    GRA SDC Fiscal Sign Approved
                  </p>
                  <p className="truncate mt-1 text-[9px] text-white/40">
                    SHA-256: 8fbc4e29a997...39e8d
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2.5">
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Thermal printer auto-cuts in 450ms. Synced with local SQLite
                queue.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Multi-Branch Inventory */}
      {activeTab === "inventory" && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                branch: "Accra Central Store",
                stockUnits: "14,890",
                lowStock: 2,
                value: "GH₵ 412,800",
              },
              {
                branch: "Osu Flagship Mart",
                stockUnits: "8,420",
                lowStock: 0,
                value: "GH₵ 289,450",
              },
              {
                branch: "Kumasi Adum Depot",
                stockUnits: "22,110",
                lowStock: 5,
                value: "GH₵ 780,200",
              },
            ].map((b, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl border border-white/8 bg-black/40 backdrop-blur-xl"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/8">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-emerald-400" />
                    {b.branch}
                  </span>
                  {b.lowStock > 0 ? (
                    <Badge
                      variant="outline"
                      className="border-amber-500/30 bg-amber-500/10 text-amber-400 text-[10px]"
                    >
                      {b.lowStock} Low Stock
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-[10px]"
                    >
                      Healthy
                    </Badge>
                  )}
                </div>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">
                      Inventory Units
                    </span>
                    <span className="text-white font-mono font-semibold">
                      {b.stockUnits}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Valuation</span>
                    <span className="text-emerald-400 font-mono font-semibold">
                      {b.value}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl border border-white/8 bg-black/40 backdrop-blur-xl">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Stock Transfer & Inter-Branch Rebalancing
            </h4>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/2 border border-white/5 text-xs">
              <span className="text-white font-medium">
                Transfer 50 cartons Gino Tomato Paste (70g)
              </span>
              <div className="flex items-center gap-3">
                <span className="text-muted-foreground">
                  From Kumasi Adum → Osu Flagship
                </span>
                <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-[10px]">
                  In Transit
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Paystack & MoMo Engine */}
      {activeTab === "payments" && (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl border border-white/8 bg-black/40 backdrop-blur-xl space-y-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-emerald-400" />
              Automated MoMo Prompt Dispatch
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When cashiers tap Mobile Money, Shikaly requests a USSD prompt
              directly onto the customer&apos;s phone via Paystack. As soon as
              the customer authorizes with their 4-digit PIN, the register
              confirms in under 3 seconds.
            </p>
            <div className="space-y-2.5 pt-2">
              {[
                {
                  network: "MTN Mobile Money",
                  status: "Active (Prompt in ~2.1s)",
                  color: "text-amber-400",
                },
                {
                  network: "Telecel Cash",
                  status: "Active (Prompt in ~2.8s)",
                  color: "text-red-400",
                },
                {
                  network: "AT Money",
                  status: "Active (Prompt in ~3.2s)",
                  color: "text-blue-400",
                },
                {
                  network: "Ghana GH-Link & Visa / MC",
                  status: "Paystack Terminal POS Ready",
                  color: "text-emerald-400",
                },
              ].map((net, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/2 border border-white/5 text-xs"
                >
                  <span className="font-medium text-white">{net.network}</span>
                  <span className={cn("text-[11px] font-mono", net.color)}>
                    {net.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-white/8 bg-black/40 backdrop-blur-xl space-y-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-teal-400" />
              Next-Morning Settlement Ledger
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Every cedi collected through MoMo and cards is automatically
              consolidated at 11:59 PM and swept directly into your designated
              Ghanaian bank account (Stanbic, Ecobank, GCB, CalBank, etc.) with
              zero reconciliation discrepancies.
            </p>
            <div className="p-4 rounded-xl bg-white/2 border border-white/5 font-mono text-xs space-y-2">
              <div className="flex justify-between text-muted-foreground">
                <span>Yesterday Settlement</span>
                <span className="text-white">GH₵ 18,450.00</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Processing Fees</span>
                <span className="text-white">- GH₵ 184.50 (1%)</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold pt-2 border-t border-white/8">
                <span>Net Bank Deposit</span>
                <span>GH₵ 18,265.50 (Settled)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Immutable Ledger */}
      {activeTab === "ledger" && (
        <div className="mt-8 space-y-4">
          <div className="p-5 rounded-2xl border border-white/8 bg-black/40 backdrop-blur-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/8">
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Double-Entry Append-Only Journal
                </h4>
                <p className="text-xs text-muted-foreground">
                  64-bit integer pesewas precision with SHA-256 cryptographic
                  chaining (SRS-LED-FR-001).
                </p>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
                Zero Drift Verified
              </Badge>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="text-muted-foreground border-b border-white/8">
                    <th className="py-2">Entry ID</th>
                    <th className="py-2">Account</th>
                    <th className="py-2">Debit (Pesewas)</th>
                    <th className="py-2">Credit (Pesewas)</th>
                    <th className="py-2">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-white">
                  <tr>
                    <td className="py-2 text-muted-foreground">#JRNL-89101</td>
                    <td className="py-2">1010 Cash & MoMo Clearing</td>
                    <td className="py-2 text-emerald-400">
                      GH₵ 232.30 (23,230 p)
                    </td>
                    <td className="py-2">-</td>
                    <td className="py-2">GH₵ 232.30</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-muted-foreground">#JRNL-89102</td>
                    <td className="py-2">4010 Retail Merchandise Sales</td>
                    <td className="py-2">-</td>
                    <td className="py-2 text-teal-400">
                      GH₵ 202.00 (20,200 p)
                    </td>
                    <td className="py-2">GH₵ 0.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-muted-foreground">#JRNL-89103</td>
                    <td className="py-2">2030 GRA E-VAT Payable</td>
                    <td className="py-2">-</td>
                    <td className="py-2 text-teal-400">GH₵ 30.30 (3,030 p)</td>
                    <td className="py-2">GH₵ 0.00</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
