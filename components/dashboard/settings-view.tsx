"use client";

import { TAB_BUTTON, TAB_OFF, TAB_ON, TAB_STRIP } from "./pill-tabs";
import { CreditCard,
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  Eye,
  FileCheck2,
  Hash,
  Laptop,
  Lock,
  MessageSquare,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Settings2,
  Shield,
  ShieldCheck,
  Store,
  Trash2,
  Wallet,
  Warehouse,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import type {
  IAuditChainVerification,
  IAuditEntry,
  IAuthority,
  IBusinessMembership,
  IBusinessType,
  ITaxCode,
  IUpdateBusinessRequest,
  IBusinessSettings,
  ICurrentSubscription,
  ISubscriptionInvoice,
  ISubscriptionPlan,
  ISyncStatus,
  TMembershipRole,
} from "@/interface";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import type { IBillingActions } from "@/hooks/use-billing-actions";
import { can, isBusinessAdmin, ROUTES, summarizeTaxCodes } from "@/lib";

import { AuditLogPanel, type AuditLogPanelProps } from "./audit-log-panel";
import { NotificationPreferencesPanel, type NotificationPreferencesPanelProps } from "./notification-preferences-panel";
import { BillingPanel, type BillingUsage } from "./billing-panel";
import { cn, formatDate, formatReferenceCode } from "@/lib/utils";

export type TSettingsTab = "biz" | "dev" | "audit" | "plans" | "notif";

export interface SettingsViewProps {
  role?: TMembershipRole;
  authorities?: IAuthority[];
  initialTab?: TSettingsTab;
  business?: IBusinessMembership;
  settings?: IBusinessSettings;
  isLoading?: boolean;
  onSave?: () => void;
  onSaveSettings?: (settings: IBusinessSettings) => Promise<unknown> | void;
  businessTypes?: IBusinessType[];
  taxCodes?: ITaxCode[];
  onUpdateBusiness?: (body: IUpdateBusinessRequest) => Promise<unknown> | void;
  auditVerification?: IAuditChainVerification | null;
  auditLogs?: IAuditEntry[];
  auditLog?: AuditLogPanelProps;
  isVerifyingAudit?: boolean;
  isExportingAudit?: boolean;
  onVerifyAudit?: () => void;
  onExportAudit?: () => void;
  // Devices
  devices?: ISyncStatus[];
  onRevokeDevice?: (deviceId: string) => Promise<unknown> | void;
  isRevokingDevice?: boolean;
  // Subscriptions & Entitlements
  billing?: IBillingActions;
  billingUsage?: BillingUsage;
  notifications?: NotificationPreferencesPanelProps;
  /** The payment options card: how customers pay on their own screen, including self-checkout. */
  paymentOptions?: React.ReactNode;
}

const NO_BUSINESS_TYPES: IBusinessType[] = [];
const NO_TAX_CODES: ITaxCode[] = [];

export function SettingsView({
  role = "owner",
  authorities,
  initialTab = "biz",
  business,
  settings,
  onSave,
  onSaveSettings,
  onUpdateBusiness,
  businessTypes = NO_BUSINESS_TYPES,
  taxCodes = NO_TAX_CODES,
  auditVerification,
  auditLogs = [],
  auditLog,
  isVerifyingAudit = false,
  isExportingAudit = false,
  onVerifyAudit,
  onExportAudit,
  devices = [],
  onRevokeDevice,
  isRevokingDevice = false,
  billing,
  billingUsage,
  notifications = { rows: [], smsUsage: null },
  paymentOptions,
}: SettingsViewProps) {
  const { has } = useBusinessCapabilities();
  const taxSummary = summarizeTaxCodes(taxCodes);
  const [activeTab, setActiveTab] = useState<TSettingsTab>(initialTab);
  const [deviceToRevoke, setDeviceToRevoke] = useState<string | null>(null);

  const canManageCompliance =
    authorities && authorities.length > 0
      ? isBusinessAdmin(authorities) ||
        can(authorities, "compliance.manage") ||
        can(authorities, "*")
      : (role === "owner" || role === "business_administrator");

  // Business General Form State
  const [businessName, setBusinessName] = useState(business?.name ?? "");
  const [businessCode, setBusinessCode] = useState(business?.business_code ?? "");
  const [category, setCategory] = useState(business?.category ?? "");

  useEffect(() => {
    if (business?.name) setBusinessName(business.name);
    if (business?.business_code) setBusinessCode(business.business_code);
    if (business?.category) setCategory(business.category);
  }, [business?.name, business?.business_code, business?.category]);

  // Tax toggles
  const [vatRegistered, setVatRegistered] = useState(true);
  const [pricesIncludeTax, setPricesIncludeTax] = useState(
    business?.tax_pricing_mode === "inclusive" || settings?.tax_pricing_mode === "inclusive",
  );
  const [sendDigitalReceipts, setSendDigitalReceipts] = useState(false);

  // Controls
  const [expiredOverride, setExpiredOverride] = useState(true);
  const [offlineRefundCap, setOfflineRefundCap] = useState("0.00");
  const [discountCap, setDiscountCap] = useState("10%");


  const handleSave = () => {
    if (business && category && category !== business.category) {
      void onUpdateBusiness?.({ category });
    }
    onSaveSettings?.({
      ...settings,
      receipt_header_text: businessName,
      tax_pricing_mode: pricesIncludeTax ? "inclusive" : "exclusive",
      allow_offline_sales: true,
      require_manager_for_discounts: true,
    });
    toast.success("Store settings saved successfully");
    onSave?.();
  };

  const tabs: { id: TSettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "biz", label: "General", icon: Building2 },
    { id: "dev", label: "Devices", icon: Laptop },
    { id: "audit", label: "Audit & Security", icon: Shield },
    { id: "plans", label: "Plan", icon: Crown },
    { id: "notif", label: "Notifications", icon: Bell },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">Store settings</h1>
          <p className="mt-1 text-sm text-muted">Your business, staff, tills and how tax and receipts work.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canManageCompliance && (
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
      <div className={TAB_STRIP}>
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(TAB_BUTTON, active ? TAB_ON : TAB_OFF)}
            >
              <Icon className={cn("size-4")} />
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
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-(--lp-ink)">
                <Building2 className="size-4 text-(--lp-ink)" />
                <span>Business</span>
              </h2>
              <p className="mt-1 text-xs text-(--lp-ink)">
                Name and code your staff use to sign in on a new till.
              </p>
            </div>
            <Card className="p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-(--lp-ink)">Business name</label>
                  <Input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-(--lp-ink)">Business code</label>
                  <Input
                    type="text"
                    value={businessCode}
                    onChange={(e) => setBusinessCode(e.target.value.toUpperCase())}
                    className="mt-1.5 font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-(--lp-ink)">Category</label>
                  <Select
                    value={category}
                    onValueChange={(val) => val && setCategory(val as string)}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder="Select category">
                        {businessTypes.find((type) => type.code === category)?.name}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {businessTypes.map((type) => (
                        <SelectItem key={type.code} value={type.code}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-(--lp-ink)">Subscription plan</label>
                  <div className="mt-1.5 flex items-center justify-between rounded-[1rem] border-0 bg-(--lp-surface) px-3.5 py-2.5 text-sm font-semibold text-(--lp-ink)">
                    <span className="capitalize">{billing?.plans.find((plan) => plan.code === (billing.subscription?.effective_plan_code ?? billing.subscription?.plan_code))?.name ?? "Your plan"}{billingUsage ? ` · ${billingUsage.branches.current} of ${billingUsage.branches.max < 9999 ? billingUsage.branches.max : "∞"} branches` : ""}</span>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => setActiveTab("plans")}
                      className="h-auto p-0 text-xs font-semibold text-ember hover:text-ember/80"
                    >
                      Change plan
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {/* Tax & Receipts Section */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-(--lp-ink)">
                <Receipt className="size-4 text-(--lp-ink)" />
                <span>Tax &amp; receipts</span>
              </h2>
              <p className="mt-1 text-xs text-(--lp-ink)">
                Statutory taxes print as separate lines on every receipt according to your country&apos;s tax rules.
              </p>
            </div>
            <Card className="flex flex-col divide-y divide-charcoal/10 p-6">
              {/* VAT toggle */}
              <div className="flex items-center justify-between py-3 first:pt-0">
                <div>
                  <p className="text-sm font-semibold text-(--lp-ink)">VAT registered</p>
                  <p className="text-xs text-(--lp-ink)">{taxSummary ? `Applies ${taxSummary}` : "Applies your statutory taxes"}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setVatRegistered(!vatRegistered)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    vatRegistered ? "bg-forest" : "bg-(--lp-raise)",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out",
                      vatRegistered ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>

              {/* Price include tax */}
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-(--lp-ink)">Prices include tax</p>
                  <p className="text-xs text-(--lp-ink)">Off = taxes added at checkout</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPricesIncludeTax(!pricesIncludeTax)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    pricesIncludeTax ? "bg-forest" : "bg-(--lp-raise)",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out",
                      pricesIncludeTax ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>

              {/* Digital receipts */}
              <div className="flex items-center justify-between py-3 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-(--lp-ink)">Send digital receipts by default</p>
                  <p className="text-xs text-(--lp-ink)">WhatsApp or SMS link automatically after every sale</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSendDigitalReceipts(!sendDigitalReceipts)}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                    sendDigitalReceipts ? "bg-forest" : "bg-(--lp-raise)",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none inline-block size-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out",
                      sendDigitalReceipts ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </button>
              </div>
            </Card>
          </section>

          {/* Payments Section */}
          {paymentOptions && (
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
              <div>
                <h2 className="flex items-center gap-2 font-display text-base font-semibold text-(--lp-ink)">
                  <CreditCard className="size-4 text-(--lp-ink)" />
                  <span>Payments</span>
                </h2>
                <p className="mt-1 text-xs text-(--lp-ink)">
                  How customers can pay on their own screen, and whether they can order and check out there without a cashier.
                </p>
              </div>
              {paymentOptions}
            </section>
          )}

          {/* Controls Section */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-(--lp-ink)">
                <Shield className="size-4 text-(--lp-ink)" />
                <span>Controls</span>
              </h2>
              <p className="mt-1 text-xs text-(--lp-ink)">What actions require a manager PIN at the till.</p>
            </div>
            <Card className="flex flex-col divide-y divide-charcoal/10 p-6">
              {has("expiry_block") && (
                <div className="flex items-center justify-between py-3 first:pt-0">
                  <div>
                    <p className="text-sm font-semibold text-(--lp-ink)">Sell expired items with override</p>
                    <p className="text-xs text-(--lp-ink)">Requires Manager PIN plus a recorded reason</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpiredOverride(!expiredOverride)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none",
                      expiredOverride ? "bg-forest" : "bg-(--lp-raise)",
                    )}
                  >
                    <span
                      className={cn(
                        "pointer-events-none inline-block size-5 transform rounded-full bg-card shadow ring-0 transition duration-200 ease-in-out",
                        expiredOverride ? "translate-x-5" : "translate-x-0",
                      )}
                    />
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-(--lp-ink)">Offline refund cap</p>
                  <p className="text-xs text-(--lp-ink)">Maximum refund permitted without live sync</p>
                </div>
                <Input
                  size="sm"
                  type="text"
                  value={offlineRefundCap}
                  onChange={(e) => setOfflineRefundCap(e.target.value)}
                  className="w-32 text-right font-semibold"
                />
              </div>

              <div className="flex items-center justify-between py-3 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-(--lp-ink)">Cashier discount cap</p>
                  <p className="text-xs text-(--lp-ink)">Discounts above this percentage require manager PIN</p>
                </div>
                <Input
                  size="sm"
                  type="text"
                  value={discountCap}
                  onChange={(e) => setDiscountCap(e.target.value)}
                  className="w-32 text-right font-semibold"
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
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-(--lp-ink)">
                <Laptop className="size-4 text-(--lp-ink)" />
                <span>Tills &amp; devices</span>
              </h2>
              <p className="mt-1 text-xs text-(--lp-ink)">
                Each till issues receipts from its own series.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ButtonLink
                  href={ROUTES.DEVICE_PAIR}
                  variant="forest"
                  size="sm"
                  icon={<Plus className="size-3.5" aria-hidden="true" />}
                >
                  Pair new device
                </ButtonLink>
                <ButtonLink
                  href={ROUTES.DEVICES}
                  variant="outline"
                  size="sm"
                  icon={<Settings2 className="size-3.5" aria-hidden="true" />}
                >
                  Hardware workspace
                </ButtonLink>
              </div>
            </div>
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-charcoal/10 bg-(--lp-surface) text-xs font-semibold text-(--lp-ink)">
                    <tr>
                      <th className="px-5 py-3.5">Device</th>
                      <th className="px-5 py-3.5">Terminal Type</th>
                      <th className="px-5 py-3.5">Mode</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal/5">
                    {devices.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-8 text-center text-xs text-(--lp-ink)">
                          No synced devices paired yet. Click &ldquo;Pair new device&rdquo; to connect a till or mobile register.
                        </td>
                      </tr>
                    ) : (
                      devices.map((device) => {
                        const devId = (device as unknown as { id?: string }).id ?? device.device_id ?? "";
                        return (
                          <tr key={devId || device.name} className="hover:bg-(--lp-surface)">
                            <td className="px-5 py-4 font-medium text-(--lp-ink)">{device.name}</td>
                            <td className="px-5 py-4 text-xs font-semibold text-(--lp-ink)">
                              {device.mode === "cloud" ? "Cloud Register" : "Dual-Mode Till"}
                            </td>
                            <td className="px-5 py-4 text-(--lp-ink) capitalize">{device.mode}</td>
                            <td className="px-5 py-4">
                              <span
                                className={cn(
                                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                  device.online
                                    ? device.pending_conflicts_count > 0
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-mint/15 text-(--lp-ink)"
                                    : "bg-ember/15 text-ember",
                                )}
                              >
                                {device.online
                                  ? device.pending_conflicts_count > 0
                                    ? `${device.pending_conflicts_count} queued`
                                    : "Synced"
                                  : "Offline"}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-right">
                              {onRevokeDevice && devId ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="text-ember hover:bg-ember/10 border-ember/30"
                                  disabled={isRevokingDevice}
                                  onClick={() => setDeviceToRevoke(devId)}
                                >
                                  <Trash2 className="size-3.5 mr-1" />
                                  <span>Revoke</span>
                                </Button>
                              ) : null}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
            <div>
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-(--lp-ink)">
                <Printer className="size-4 text-(--lp-ink)" />
                <span>Printers</span>
              </h2>
              <p className="mt-1 text-xs text-(--lp-ink)">
                If a printer fails, the sale completes automatically with a digital receipt.
              </p>
              <ButtonLink
                href={ROUTES.DEVICES}
                variant="outline"
                size="sm"
                className="mt-4"
                icon={<Settings2 className="size-3.5" aria-hidden="true" />}
              >
                Printer settings
              </ButtonLink>
            </div>
            <Card className="flex flex-col p-6 border-stone/20">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between pb-3 border-b border-charcoal/10">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-[1rem] bg-mint/20 text-(--lp-ink)">
                      <Printer className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="font-semibold text-xs text-(--lp-ink)">Counter Printer (80 mm thermal)</div>
                      <div className="text-[11px] text-(--lp-ink)">ESC/POS USB · Auto-cut enabled</div>
                    </div>
                  </div>
                  <Badge variant="success" className="text-[10px]">
                    Online
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-(--lp-ink)">
                    Digital fallback via SMS/Email is active for all checkout lanes.
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      if (typeof window !== "undefined") {
                        window.print();
                        toast.success("Test receipt sent to print dialog.");
                      }
                    }}
                  >
                    Test print
                  </Button>
                </div>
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
              <h2 className="flex items-center gap-2 font-display text-base font-semibold text-(--lp-ink)">
                <ShieldCheck className="size-4 text-(--lp-ink)" />
                <span>Cryptographic Chain</span>
              </h2>
              <p className="mt-1 text-xs text-(--lp-ink) leading-relaxed">
                Every entry is sealed to the one before it, so any change to past records would be detected.
              </p>
            </div>

            <Card className="flex flex-col gap-5 p-6 border-stone/20">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-charcoal/10 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-[1rem]",
                      auditVerification?.valid !== false ? "bg-mint/20 text-(--lp-ink)" : "bg-ember/20 text-ember",
                    )}
                  >
                    <Lock className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold text-(--lp-ink)">Hash-Chain Status</span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          auditVerification?.valid !== false ? "bg-mint/20 text-(--lp-ink)" : "bg-ember/20 text-ember",
                        )}
                      >
                        {auditVerification?.valid !== false ? "Verified & Sealed" : "Tamper Detected"}
                      </span>
                    </div>
                    <p className="text-xs text-(--lp-ink) mt-0.5">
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
                      <RefreshCw className={cn("size-3.5", isVerifyingAudit && "animate-spin text-(--lp-ink)")} />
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
                <div className="rounded-[1rem] bg-(--lp-surface) p-3.5 border-0">
                  <div className="flex items-center gap-1.5 text-[0.6875rem] font-semibold text-(--lp-ink)">
                    <Hash className="size-3" />
                    <span>Head Block Hash (SHA-256)</span>
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-(--lp-ink) break-all select-all">
                    {auditVerification?.head_hash || (auditLogs[0]?.hash ?? "Genesis (Ready for first entry)")}
                  </div>
                </div>
                <div className="rounded-[1rem] bg-(--lp-surface) p-3.5 border-0">
                  <div className="flex items-center gap-1.5 text-[0.6875rem] font-semibold text-(--lp-ink)">
                    <FileCheck2 className="size-3" />
                    <span>Integrity Engine</span>
                  </div>
                  <div className="mt-1 text-xs text-(--lp-ink) font-medium">
                    The database trigger <code className="font-mono text-(--lp-ink) font-semibold">trg_aud_entries_append_only</code> blocks any edit or deletion of past entries.
                  </div>
                </div>
              </div>
            </Card>
          </section>

          {auditLog && <AuditLogPanel {...auditLog} />}
        </div>
      )}

      {/* TAB 4: PLANS & BILLING */}
      {activeTab === "plans" && billing && billingUsage && <BillingPanel billing={billing} usage={billingUsage} />}

      {/* TAB 5: NOTIFICATION CHANNELS & PREFERENCES */}
      {activeTab === "notif" && <NotificationPreferencesPanel {...notifications} />}

      {/* REVOKE DEVICE CONFIRMATION MODAL */}
      <Dialog open={!!deviceToRevoke} onOpenChange={(open) => !open && setDeviceToRevoke(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revoke Till Device?</DialogTitle>
            <DialogDescription>
              This terminal device will immediately lose authorization to process offline sales, sync catalogue deltas, or issue receipts under this business.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="outline" onClick={() => setDeviceToRevoke(null)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={isRevokingDevice}
              onClick={async () => {
                if (deviceToRevoke && onRevokeDevice) {
                  await onRevokeDevice(deviceToRevoke);
                  setDeviceToRevoke(null);
                }
              }}
            >
              Confirm Revocation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
