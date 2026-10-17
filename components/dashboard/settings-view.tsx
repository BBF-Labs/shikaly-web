"use client";

import {
  Building2,
  CheckCircle2,
  Crown,
  Download,
  Eye,
  FileCheck2,
  Hash,
  Laptop,
  Lock,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Shield,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type {
  IAuditChainVerification,
  IAuditEntry,
  IBusinessMembership,
  IBusinessSettings,
  TMembershipRole,
} from "@/interface";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export type TSettingsTab = "biz" | "dev" | "audit" | "plans";

export interface SettingsViewProps {
  role?: TMembershipRole;
  initialTab?: TSettingsTab;
  business?: IBusinessMembership;
  settings?: IBusinessSettings;
  isLoading?: boolean;
  onSave?: () => void;
  onSaveSettings?: (settings: IBusinessSettings) => Promise<unknown> | void;
  auditVerification?: IAuditChainVerification | null;
  auditLogs?: IAuditEntry[];
  isVerifyingAudit?: boolean;
  isExportingAudit?: boolean;
  onVerifyAudit?: () => void;
  onExportAudit?: () => void;
}

export function SettingsView({
  role = "owner",
  initialTab = "biz",
  business,
  settings,
  onSave,
  onSaveSettings,
  auditVerification,
  auditLogs = [],
  isVerifyingAudit = false,
  isExportingAudit = false,
  onVerifyAudit,
  onExportAudit,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<TSettingsTab>(initialTab);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Business General Form State
  const [businessName, setBusinessName] = useState(business?.name ?? "MedPlus Pharmacy");
  const [businessCode, setBusinessCode] = useState(business?.business_code ?? "MEDPLUS");
  const [category, setCategory] = useState(business?.category ?? "Pharmacy / Chemist");

  // Tax toggles
  const [vatRegistered, setVatRegistered] = useState(true);
  const [pricesIncludeTax, setPricesIncludeTax] = useState(
    business?.tax_pricing_mode === "inclusive" || settings?.tax_pricing_mode === "inclusive",
  );
  const [sendDigitalReceipts, setSendDigitalReceipts] = useState(false);

  // Controls
  const [expiredOverride, setExpiredOverride] = useState(true);
  const [offlineRefundCap, setOfflineRefundCap] = useState("GHS 0.00");
  const [discountCap, setDiscountCap] = useState("10%");

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleSave = () => {
    onSaveSettings?.({
      ...settings,
      receipt_header_text: businessName,
      tax_pricing_mode: pricesIncludeTax ? "inclusive" : "exclusive",
      allow_offline_sales: true,
      require_manager_for_discounts: true,
    });
    showToast("Store settings saved successfully");
    onSave?.();
  };

  const tabs: { id: TSettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "biz", label: "General", icon: Building2 },
    { id: "dev", label: "Devices", icon: Laptop },
    { id: "audit", label: "Audit & Security", icon: Shield },
    { id: "plans", label: "Plan", icon: Crown },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Store settings</h1>
          <p className="mt-1 text-sm text-muted">Your business, staff, tills and how tax and receipts work.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {role === "owner" && (
            <ButtonLink
              href={ROUTES.PAYOUTS}
              variant="outline"
              size="sm"
            >
              <Wallet className="size-3.5 text-accent" />
              <span>Get paid</span>
            </ButtonLink>
          )}
          <Button
            type="button"
            variant="forest"
            size="sm"
            onClick={handleSave}
          >
            <span>Save changes</span>
          </Button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="ptabs overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(active && "on")}
            >
              <Icon className={cn("size-3.5", active ? "text-accent" : "text-muted")} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: GENERAL (BUSINESS, TAX, CONTROLS) */}
      {activeTab === "biz" && (
        <div className="flex flex-col gap-8">
          {/* Business Section */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Building2 className="size-4 text-forest" />
                <span>Business</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                Name and code your staff use to sign in on a new till.
              </p>
            </div>
            <Card className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-charcoal">Business name</label>
                  <Input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-charcoal">Business code</label>
                  <Input
                    type="text"
                    value={businessCode}
                    onChange={(e) => setBusinessCode(e.target.value.toUpperCase())}
                    className="mt-1.5 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-charcoal">Category</label>
                  <Select
                    value={category}
                    onValueChange={(val) => val && setCategory(val as string)}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Pharmacy / Chemist">Pharmacy / Chemist</SelectItem>
                      <SelectItem value="Mini-mart / Supermarket">Mini-mart / Supermarket</SelectItem>
                      <SelectItem value="Retail Store">Retail Store</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-bold text-charcoal">Subscription plan</label>
                  <div className="mt-1.5 flex items-center justify-between rounded-xl border border-charcoal/15 bg-sand/30 px-3.5 py-2.5 text-sm font-semibold text-charcoal">
                    <span>Growth · 3 of 3 branches</span>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => setActiveTab("plans")}
                      className="h-auto p-0 text-xs font-bold text-ember hover:text-ember/80"
                    >
                      Upgrade
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Tax & Receipts Section */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Receipt className="size-4 text-forest" />
                <span>Tax &amp; receipts</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                Statutory taxes print as separate lines on every receipt according to GRA rules.
              </p>
            </div>
            <Card className="flex flex-col divide-y divide-charcoal/10 p-6">
              {/* VAT toggle */}
              <div className="flex items-center justify-between py-3 first:pt-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">VAT registered</p>
                  <p className="text-xs text-charcoal-muted">Applies VAT 15%, NHIL 2.5%, GETFund 2.5%</p>
                </div>
                <button
                  type="button"
                  onClick={() => setVatRegistered(!vatRegistered)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    vatRegistered ? "bg-forest" : "bg-sand-hover",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                      vatRegistered ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>

              {/* Price include tax */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-bold text-charcoal">Prices include tax</p>
                  <p className="text-xs text-charcoal-muted">Off = taxes added at checkout</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPricesIncludeTax(!pricesIncludeTax)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    pricesIncludeTax ? "bg-forest" : "bg-sand-hover",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                      pricesIncludeTax ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>

              {/* Digital receipts */}
              <div className="flex items-center justify-between py-3 last:pb-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">Send digital receipts by default</p>
                  <p className="text-xs text-charcoal-muted">WhatsApp or SMS link automatically after every sale</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSendDigitalReceipts(!sendDigitalReceipts)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    sendDigitalReceipts ? "bg-forest" : "bg-sand-hover",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                      sendDigitalReceipts ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>
            </Card>
          </section>

          {/* Controls Section */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Shield className="size-4 text-forest" />
                <span>Controls</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted">What actions require a manager PIN at the till.</p>
            </div>
            <Card className="flex flex-col divide-y divide-charcoal/10 p-6">
              <div className="flex items-center justify-between py-3 first:pt-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">Sell expired items with override</p>
                  <p className="text-xs text-charcoal-muted">Requires Manager PIN plus recorded clinical reason</p>
                </div>
                <button
                  type="button"
                  onClick={() => setExpiredOverride(!expiredOverride)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    expiredOverride ? "bg-forest" : "bg-sand-hover",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                      expiredOverride ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-bold text-charcoal">Offline refund cap</p>
                  <p className="text-xs text-charcoal-muted">Maximum refund permitted without live sync</p>
                </div>
                <Input
                  size="sm"
                  type="text"
                  value={offlineRefundCap}
                  onChange={(e) => setOfflineRefundCap(e.target.value)}
                  className="w-32 text-right font-bold"
                />
              </div>

              <div className="flex items-center justify-between py-3 last:pb-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">Cashier discount cap</p>
                  <p className="text-xs text-charcoal-muted">Discounts above this percentage require manager PIN</p>
                </div>
                <Input
                  size="sm"
                  type="text"
                  value={discountCap}
                  onChange={(e) => setDiscountCap(e.target.value)}
                  className="w-32 text-right font-bold"
                />
              </div>
            </Card>
          </section>
        </div>
      )}

      {/* TAB 2: DEVICES & PRINTERS */}
      {activeTab === "dev" && (
        <div className="flex flex-col gap-8">
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Laptop className="size-4 text-forest" />
                <span>Tills &amp; devices</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                Each till issues receipts from its own series.
              </p>
              <Button
                type="button"
                variant="forest"
                size="sm"
                onClick={() => showToast("Pairing code generated: 482 913")}
                className="mt-4"
              >
                <Plus className="size-3.5" />
                <span>Pair new device</span>
              </Button>
            </div>
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-charcoal/10 bg-sand/30 text-xs font-semibold text-charcoal-muted uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Device</th>
                      <th className="px-5 py-3.5">Series</th>
                      <th className="px-5 py-3.5">Mode</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal/5">
                    <tr className="hover:bg-sand/20">
                      <td className="px-5 py-4 font-medium text-charcoal">Osu · Till T01</td>
                      <td className="px-5 py-4 font-mono text-xs font-bold">OSU-T01</td>
                      <td className="px-5 py-4 text-charcoal-muted">Kiosk</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-full bg-mint/15 px-2.5 py-0.5 text-xs font-semibold text-forest">
                          Synced
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-sand/20">
                      <td className="px-5 py-4 font-medium text-charcoal">Osu · Till T02</td>
                      <td className="px-5 py-4 font-mono text-xs font-bold">OSU-T02</td>
                      <td className="px-5 py-4 text-charcoal-muted">Kiosk</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                          3 queued
                        </span>
                      </td>
                    </tr>
                    <tr className="hover:bg-sand/20">
                      <td className="px-5 py-4 font-medium text-charcoal">Kumasi · Mobile</td>
                      <td className="px-5 py-4 font-mono text-xs font-bold">KSI-M01</td>
                      <td className="px-5 py-4 text-charcoal-muted">PWA</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-full bg-ember/15 px-2.5 py-0.5 text-xs font-semibold text-ember">
                          Offline 2h
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Printer className="size-4 text-forest" />
                <span>Printers</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                If a printer fails, the sale completes automatically with a digital receipt.
              </p>
            </div>
            <Card className="flex flex-col divide-y divide-charcoal/10 p-6">
              <div className="flex items-center justify-between py-3 first:pt-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">Epson TM-T20 · Osu T01</p>
                  <p className="text-xs text-charcoal-muted">80mm thermal receipt printer · USB</p>
                </div>
                <span className="inline-flex items-center rounded-full bg-mint/15 px-2.5 py-0.5 text-xs font-semibold text-forest">
                  Ready
                </span>
              </div>
              <div className="flex items-center justify-between py-3 last:pb-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">Label printer · 50×25mm</p>
                  <p className="text-xs text-charcoal-muted">Barcode sticker roll · Bluetooth</p>
                </div>
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  Paper low
                </span>
              </div>
            </Card>
          </section>
        </div>
      )}

  {/* TAB 3: AUDIT & SECURITY */}
      {activeTab === "audit" && (
        <div className="flex flex-col gap-6 py-2">
          {/* Cryptographic Chain Integrity Card */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <ShieldCheck className="size-4 text-forest" />
                <span>Cryptographic Chain</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted leading-relaxed">
                Immutable, append-only hash-chain (MOD-AUD). Guaranteed by PostgreSQL database triggers preventing retro-active alteration.
              </p>
            </div>

            <Card className="flex flex-col gap-5 p-6 border-stone/20 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-charcoal/10 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl",
                      auditVerification?.valid !== false ? "bg-mint/20 text-forest" : "bg-ember/20 text-ember",
                    )}
                  >
                    <Lock className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-charcoal">Hash-Chain Status</span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
                          auditVerification?.valid !== false ? "bg-mint/20 text-forest" : "bg-ember/20 text-ember",
                        )}
                      >
                        {auditVerification?.valid !== false ? "Verified & Sealed" : "Tamper Detected"}
                      </span>
                    </div>
                    <p className="text-xs text-charcoal-muted mt-0.5">
                      {auditVerification?.total_entries ?? auditLogs.length} verified sequential entries
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {onVerifyAudit && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onVerifyAudit}
                      disabled={isVerifyingAudit}
                    >
                      <RefreshCw className={cn("size-3.5", isVerifyingAudit && "animate-spin text-forest")} />
                      <span>{isVerifyingAudit ? "Verifying..." : "Verify Chain"}</span>
                    </Button>
                  )}
                  {onExportAudit && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onExportAudit}
                      disabled={isExportingAudit}
                    >
                      <Download className="size-3.5" />
                      <span>{isExportingAudit ? "Exporting..." : "Export JSON"}</span>
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-sand/60 p-3.5 border border-charcoal/5">
                  <div className="flex items-center gap-1.5 text-[0.6875rem] font-bold uppercase tracking-wider text-charcoal-muted">
                    <Hash className="size-3" />
                    <span>Head Block Hash (SHA-256)</span>
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-charcoal break-all select-all">
                    {auditVerification?.head_hash || (auditLogs[0]?.hash ?? "Genesis (Ready for first entry)")}
                  </div>
                </div>
                <div className="rounded-xl bg-sand/60 p-3.5 border border-charcoal/5">
                  <div className="flex items-center gap-1.5 text-[0.6875rem] font-bold uppercase tracking-wider text-charcoal-muted">
                    <FileCheck2 className="size-3" />
                    <span>Integrity Engine</span>
                  </div>
                  <div className="mt-1 text-xs text-charcoal font-medium">
                    PostgreSQL <code className="font-mono text-forest font-bold">trg_aud_entries_guard</code> trigger prevents DELETE/UPDATE mutations.
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Audit Trail Log Records Table */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <FileCheck2 className="size-4 text-forest" />
                <span>Audit Trail Records</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted leading-relaxed">
                Immutable chronological record of sales, catalog changes, shifts, and authorization events.
              </p>
            </div>

            <Card className="overflow-hidden border-stone/20 shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-charcoal/10 bg-sand/50 text-[0.6875rem] font-bold text-charcoal-muted uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3">Seq</th>
                      <th className="px-5 py-3">Action</th>
                      <th className="px-5 py-3">Actor</th>
                      <th className="px-5 py-3">Target</th>
                      <th className="px-5 py-3">Cryptographic Hash</th>
                      <th className="px-5 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal/5">
                    {auditLogs.length > 0 ? (
                      auditLogs.map((entry) => (
                        <tr key={entry.id || entry.seq} className="hover:bg-sand/20 transition-colors">
                          <td className="px-5 py-3.5 font-mono text-xs font-bold text-charcoal">
                            #{entry.seq}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="inline-flex items-center rounded-md bg-forest/10 px-2 py-0.5 font-mono text-xs font-semibold text-forest">
                              {entry.action}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-charcoal">
                            <div className="font-semibold">{entry.actor_role ?? "User"}</div>
                            <div className="font-mono text-[0.6875rem] text-charcoal-muted truncate max-w-[8rem]">
                              {entry.actor_user_id}
                            </div>
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs text-charcoal-muted">
                            {entry.target_type ?? "—"}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-[0.6875rem] text-charcoal-muted">
                            {entry.hash ? `${entry.hash.slice(0, 12)}…` : "—"}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-charcoal-muted whitespace-nowrap">
                            {entry.server_time ? new Date(entry.server_time).toLocaleString() : "—"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-5 py-8 text-center text-xs text-charcoal-muted">
                          No audit trail events recorded yet. Run a checkout or update store settings to generate signed entries.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        </div>
      )}

      {/* TAB 5: PLANS */}
      {activeTab === "plans" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 py-4">
          <Card className="p-6">
            <h3 className="font-display text-xl font-bold">Starter</h3>
            <p className="mt-1 text-xs text-charcoal-muted">1 main branch · up to 2 tills</p>
            <div className="my-6">
              <span className="text-3xl font-extrabold">GHS 120</span>
              <span className="text-xs text-charcoal-muted"> / month</span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => showToast("Plan downgrade requested")}
              className="w-full"
            >
              Downgrade
            </Button>
          </Card>

          <Card className="relative border-2 border-forest p-6 shadow-md">
            <span className="absolute -top-3 right-6 rounded-full bg-forest px-3 py-0.5 text-[0.6875rem] font-bold text-white uppercase">
              Current
            </span>
            <h3 className="font-display text-xl font-bold">Growth</h3>
            <p className="mt-1 text-xs text-charcoal-muted">Up to 3 branches · unlimited tills</p>
            <div className="my-6">
              <span className="text-3xl font-extrabold">GHS 350</span>
              <span className="text-xs text-charcoal-muted"> / month</span>
            </div>
            <Button
              type="button"
              disabled
              variant="outline"
              size="sm"
              className="w-full opacity-60"
            >
              Your plan
            </Button>
          </Card>

          <Card variant="forest" className="p-6 text-white shadow-xl">
            <h3 className="font-display text-xl font-bold">Enterprise</h3>
            <p className="mt-1 text-xs text-forest-muted">Unlimited branches, devices &amp; custom ERP API</p>
            <div className="my-6">
              <span className="text-3xl font-extrabold text-mint">Custom</span>
            </div>
            <Button
              type="button"
              variant="accent"
              size="sm"
              onClick={() => showToast("Our enterprise sales team will reach out to you")}
              className="w-full"
            >
              Upgrade
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
