"use client";

import {
  Building2,
  CheckCircle2,
  Crown,
  Laptop,
  Plus,
  Printer,
  Receipt,
  Shield,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { IBusinessMembership, IBusinessSettings, TMembershipRole } from "@/interface";
import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

export type TSettingsTab = "biz" | "dev" | "plans";

export interface SettingsViewProps {
  role?: TMembershipRole;
  initialTab?: TSettingsTab;
  business?: IBusinessMembership;
  settings?: IBusinessSettings;
  isLoading?: boolean;
  onSave?: () => void;
  onSaveSettings?: (settings: IBusinessSettings) => Promise<unknown> | void;
}

export function SettingsView({
  role = "owner",
  initialTab = "biz",
  business,
  settings,
  onSave,
  onSaveSettings,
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
            <Link
              href={ROUTES.PAYOUTS}
              className="btn btn-ghost btn-sm"
            >
              <Wallet className="size-3.5 text-accent" />
              <span>Get paid</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="btn btn-primary btn-sm"
          >
            <span>Save changes</span>
          </button>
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
            <div className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6 shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-charcoal">Business name</label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm text-charcoal outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-charcoal">Business code</label>
                  <input
                    type="text"
                    value={businessCode}
                    onChange={(e) => setBusinessCode(e.target.value.toUpperCase())}
                    className="mt-1.5 w-full font-mono rounded-xl border border-charcoal/15 p-2.5 text-sm font-bold text-charcoal outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-charcoal">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm text-charcoal outline-none focus:border-forest"
                  >
                    <option>Pharmacy / Chemist</option>
                    <option>Mini-mart / Supermarket</option>
                    <option>Retail Store</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-charcoal">Subscription plan</label>
                  <div className="mt-1.5 flex items-center justify-between rounded-xl border border-charcoal/15 bg-sand/30 px-3.5 py-2.5 text-sm font-semibold text-charcoal">
                    <span>Growth · 3 of 3 branches</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("plans")}
                      className="text-xs font-bold text-ember hover:underline"
                    >
                      Upgrade
                    </button>
                  </div>
                </div>
              </div>
            </div>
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
            <div className="flex flex-col divide-y divide-charcoal/10 rounded-[1.75rem] border border-charcoal/10 bg-white p-6 shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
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
            </div>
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
            <div className="flex flex-col divide-y divide-charcoal/10 rounded-[1.75rem] border border-charcoal/10 bg-white p-6 shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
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
                <input
                  type="text"
                  value={offlineRefundCap}
                  onChange={(e) => setOfflineRefundCap(e.target.value)}
                  className="w-32 rounded-lg border border-charcoal/20 px-3 py-1.5 text-right text-xs font-bold outline-none focus:border-forest"
                />
              </div>

              <div className="flex items-center justify-between py-3 last:pb-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">Cashier discount cap</p>
                  <p className="text-xs text-charcoal-muted">Discounts above this percentage require manager PIN</p>
                </div>
                <input
                  type="text"
                  value={discountCap}
                  onChange={(e) => setDiscountCap(e.target.value)}
                  className="w-32 rounded-lg border border-charcoal/20 px-3 py-1.5 text-right text-xs font-bold outline-none focus:border-forest"
                />
              </div>
            </div>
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
              <button
                type="button"
                onClick={() => showToast("Pairing code generated: 482 913")}
                className="pressable mt-4 inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-forest/90"
              >
                <Plus className="size-3.5" />
                <span>Pair new device</span>
              </button>
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-charcoal/10 bg-white shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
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
            </div>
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
            <div className="flex flex-col divide-y divide-charcoal/10 rounded-[1.75rem] border border-charcoal/10 bg-white p-6 shadow-[0_2px_8px_rgb(29_30_27/0.04)]">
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
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: PLANS */}
      {activeTab === "plans" && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 py-4">
          <div className="rounded-[1.75rem] border border-charcoal/10 bg-white p-6 shadow-sm">
            <h3 className="font-display text-xl font-bold">Starter</h3>
            <p className="mt-1 text-xs text-charcoal-muted">1 main branch · up to 2 tills</p>
            <div className="my-6">
              <span className="text-3xl font-extrabold">GHS 120</span>
              <span className="text-xs text-charcoal-muted"> / month</span>
            </div>
            <button
              type="button"
              onClick={() => showToast("Plan downgrade requested")}
              className="pressable w-full rounded-full border border-charcoal/15 py-2.5 text-xs font-bold text-charcoal hover:bg-sand"
            >
              Downgrade
            </button>
          </div>

          <div className="relative rounded-[1.75rem] border-2 border-forest bg-white p-6 shadow-md">
            <span className="absolute -top-3 right-6 rounded-full bg-forest px-3 py-0.5 text-[0.6875rem] font-bold text-white uppercase">
              Current
            </span>
            <h3 className="font-display text-xl font-bold">Growth</h3>
            <p className="mt-1 text-xs text-charcoal-muted">Up to 3 branches · unlimited tills</p>
            <div className="my-6">
              <span className="text-3xl font-extrabold">GHS 350</span>
              <span className="text-xs text-charcoal-muted"> / month</span>
            </div>
            <button
              type="button"
              disabled
              className="w-full rounded-full bg-sand py-2.5 text-xs font-bold text-charcoal-muted opacity-80"
            >
              Your plan
            </button>
          </div>

          <div className="rounded-[1.75rem] bg-forest p-6 text-white shadow-xl">
            <h3 className="font-display text-xl font-bold">Enterprise</h3>
            <p className="mt-1 text-xs text-forest-muted">Unlimited branches, devices &amp; custom ERP API</p>
            <div className="my-6">
              <span className="text-3xl font-extrabold text-mint">Custom</span>
            </div>
            <button
              type="button"
              onClick={() => showToast("Our enterprise sales team will reach out to you")}
              className="pressable w-full rounded-full bg-ember py-2.5 text-xs font-bold text-white shadow-sm hover:bg-ember-hover"
            >
              Upgrade
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
