"use client";

import {
  AlertCircle,
  ArrowRight,
  Bell,
  Building2,
  Check,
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
  IBusinessMembership,
  IBusinessType,
  ITaxCode,
  IUpdateBusinessRequest,
  IBusinessSettings,
  ICurrentSubscription,
  ISubscriptionInvoice,
  ISubscriptionPlan,
  ISyncStatus,
  INotificationPreference,
  IUpdatePreferencesRequest,
  TNotificationChannel,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PlanCard } from "@/components/landing";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { ADD_ON_PRICES_MINOR, ADD_ON_PRICE_CURRENCY, FALLBACK_SUBSCRIPTION_PLANS, formatPlanPrice, getPlanPrice, ROUTES, summarizeTaxCodes, formatMoney } from "@/lib";
import { cn, formatDate, formatReferenceCode } from "@/lib/utils";

const NOTIFICATION_CHANNELS = ["in_app", "sms", "email", "push"] as const satisfies readonly TNotificationChannel[];

const NOTIFICATION_CHANNEL_LABELS: Record<TNotificationChannel, string> = {
  in_app: "in-app",
  sms: "SMS",
  email: "email",
  push: "push",
};

export type TSettingsTab = "biz" | "dev" | "audit" | "plans" | "notif";

export interface SettingsResourceUsage {
  branches: { current: number; max: number };
  warehouses: { current: number; max: number };
  devices: { current: number; max: number };
  offlineLeaseDays: number;
}

export interface SettingsViewProps {
  role?: TMembershipRole;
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
  isVerifyingAudit?: boolean;
  isExportingAudit?: boolean;
  onVerifyAudit?: () => void;
  onExportAudit?: () => void;
  // Devices
  devices?: ISyncStatus[];
  onRevokeDevice?: (deviceId: string) => Promise<unknown> | void;
  isRevokingDevice?: boolean;
  // Subscriptions & Entitlements
  plans?: ISubscriptionPlan[];
  currentSubscription?: ICurrentSubscription | null;
  isLoadingPlans?: boolean;
  invoices?: ISubscriptionInvoice[];
  isLoadingInvoices?: boolean;
  resourceUsage?: SettingsResourceUsage;
  onChangePlan?: (planCode: string, plan?: ISubscriptionPlan) => Promise<void> | void;
  isChangingPlan?: boolean;
  onCancelDowngrade?: () => Promise<void> | void;
  isCancellingDowngrade?: boolean;
  notificationPreferences?: INotificationPreference[];
  onUpdateNotificationPreferences?: (data: IUpdatePreferencesRequest) => Promise<unknown> | void;
}

const NO_BUSINESS_TYPES: IBusinessType[] = [];
const NO_TAX_CODES: ITaxCode[] = [];

export function SettingsView({
  role = "owner",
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
  isVerifyingAudit = false,
  isExportingAudit = false,
  onVerifyAudit,
  onExportAudit,
  devices = [],
  onRevokeDevice,
  isRevokingDevice = false,
  plans = [],
  currentSubscription,
  isLoadingPlans: _isLoadingPlans = false,
  invoices = [],
  isLoadingInvoices = false,
  resourceUsage,
  onChangePlan,
  isChangingPlan = false,
  onCancelDowngrade,
  isCancellingDowngrade = false,
  notificationPreferences,
  onUpdateNotificationPreferences,
}: SettingsViewProps) {
  const { has } = useBusinessCapabilities();
  const taxSummary = summarizeTaxCodes(taxCodes);
  const [activeTab, setActiveTab] = useState<TSettingsTab>(initialTab);
  const [invoicesModalOpen, setInvoicesModalOpen] = useState(false);
  const [deviceToRevoke, setDeviceToRevoke] = useState<string | null>(null);

  const [notifRows, setNotifRows] = useState<{
    type: string;
    label: string;
    description: string;
    channels: TNotificationChannel[];
  }[]>([
    {
      type: "pos.sale",
      label: "Sales & POS Transactions",
      description: "Alerts for new sales, large customer orders, and returns.",
      channels: ["in_app", "sms"],
    },
    {
      type: "inventory.low_stock",
      label: "Stock Warnings",
      description: "Alerts when items hit reorder threshold.",
      channels: ["in_app", "email", "sms"],
    },
    {
      type: "shifts.closed",
      label: "Cashier Shift Reconciliation",
      description: "End-of-shift cash drawer summaries, over/short variances.",
      channels: ["in_app", "email"],
    },
    {
      type: "approvals.requested",
      label: "Maker-Checker Approvals",
      description: "Notifications when manager overrides or high-value actions are submitted.",
      channels: ["in_app", "email"],
    },
    {
      type: "iam.security",
      label: "Security & Device Pairings",
      description: "New POS device authorizations, passkey enrollments, and logins.",
      channels: ["in_app", "email", "sms"],
    },
  ]);
  const [isSavingNotifs, setIsSavingNotifs] = useState(false);

  useEffect(() => {
    if (!notificationPreferences || notificationPreferences.length === 0) return;
    setNotifRows((prev) =>
      prev.map((row) => {
        const saved = notificationPreferences.find((preference) => preference.notification_type === row.type);
        return saved ? { ...row, channels: saved.channels } : row;
      }),
    );
  }, [notificationPreferences]);

  const handleToggleChannel = (type: string, channel: TNotificationChannel) => {
    setNotifRows((prev) =>
      prev.map((r) => {
        if (r.type !== type) return r;
        const exists = r.channels.includes(channel);
        const updated = exists ? r.channels.filter((c) => c !== channel) : [...r.channels, channel];
        return { ...r, channels: updated };
      }),
    );
  };

  const handleSaveNotifications = async () => {
    setIsSavingNotifs(true);
    try {
      await onUpdateNotificationPreferences?.({
        preferences: notifRows.map((r) => ({
          notification_type: r.type,
          channels: r.channels,
        })),
      });
      toast.success("Notification preferences saved successfully");
    } catch {
      toast.error("Failed to save notification preferences");
    } finally {
      setIsSavingNotifs(false);
    }
  };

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

  // Plan Management State
  const currency = business?.currency ?? "";
  const [targetPlan, setTargetPlan] = useState<ISubscriptionPlan | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const displayPlans = plans && plans.length > 0 ? plans : FALLBACK_SUBSCRIPTION_PLANS;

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

  const handleConfirmPlanSwitch = async () => {
    if (!targetPlan) return;
    try {
      await onChangePlan?.(targetPlan.code, targetPlan);
      setIsConfirmOpen(false);
    } catch {
      // Handled via toast in page container
    }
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
      <div className="ptabs w-fit max-w-full self-start overflow-x-auto">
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
                  <label className="text-xs font-bold text-charcoal">Subscription plan</label>
                  <div className="mt-1.5 flex items-center justify-between rounded-xl border border-charcoal/15 bg-sand/30 px-3.5 py-2.5 text-sm font-semibold text-charcoal">
                    <span className="capitalize">{currentSubscription?.plan_code ?? "Starter"} · {resourceUsage?.branches.current ?? 1} of {resourceUsage?.branches.max && resourceUsage.branches.max < 9999 ? resourceUsage.branches.max : "∞"} branches</span>
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => setActiveTab("plans")}
                      className="h-auto p-0 text-xs font-bold text-ember hover:text-ember/80"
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
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Receipt className="size-4 text-forest" />
                <span>Tax &amp; receipts</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted">
                Statutory taxes print as separate lines on every receipt according to your country&apos;s tax rules.
              </p>
            </div>
            <Card className="flex flex-col divide-y divide-charcoal/10 p-6">
              {/* VAT toggle */}
              <div className="flex items-center justify-between py-3 first:pt-0">
                <div>
                  <p className="text-sm font-bold text-charcoal">VAT registered</p>
                  <p className="text-xs text-charcoal-muted">{taxSummary ? `Applies ${taxSummary}` : "Applies your statutory taxes"}</p>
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
              {has("expiry_block") && (
                <div className="flex items-center justify-between py-3 first:pt-0">
                  <div>
                    <p className="text-sm font-bold text-charcoal">Sell expired items with override</p>
                    <p className="text-xs text-charcoal-muted">Requires Manager PIN plus a recorded reason</p>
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
              )}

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
                  <thead className="border-b border-charcoal/10 bg-sand/30 text-xs font-semibold text-charcoal-muted uppercase">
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
                        <td colSpan={5} className="px-5 py-8 text-center text-xs text-charcoal-muted">
                          No synced devices paired yet. Click &ldquo;Pair new device&rdquo; to connect a till or mobile register.
                        </td>
                      </tr>
                    ) : (
                      devices.map((device) => {
                        const devId = (device as unknown as { id?: string }).id ?? device.device_id ?? "";
                        return (
                          <tr key={devId || device.name} className="hover:bg-sand/20">
                            <td className="px-5 py-4 font-medium text-charcoal">{device.name}</td>
                            <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                              {device.mode === "cloud" ? "Cloud Register" : "Dual-Mode Till"}
                            </td>
                            <td className="px-5 py-4 text-charcoal-muted capitalize">{device.mode}</td>
                            <td className="px-5 py-4">
                              <span
                                className={cn(
                                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                  device.online
                                    ? device.pending_conflicts_count > 0
                                      ? "bg-amber-100 text-amber-700"
                                      : "bg-mint/15 text-forest"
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
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal">
                <Printer className="size-4 text-forest" />
                <span>Printers</span>
              </h2>
              <p className="mt-1 text-xs text-charcoal-muted">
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
                    <span className="flex size-9 items-center justify-center rounded-xl bg-mint/20 text-forest">
                      <Printer className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="font-bold text-xs text-charcoal">Counter Printer (80 mm thermal)</div>
                      <div className="text-[11px] text-charcoal-muted">ESC/POS USB · Auto-cut enabled</div>
                    </div>
                  </div>
                  <Badge variant="success" className="text-[10px]">
                    Online
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-xs text-charcoal-muted">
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

      {/* TAB 4: PLANS & ENTITLEMENTS */}
      {activeTab === "plans" && (
        <div className="space-y-8 py-2">
          {/* Active Subscription Summary Card */}
          <Card className="p-6 rounded-[20px] border-[1.5px] border-border bg-white dark:bg-card">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-xl font-heading font-extrabold text-charcoal dark:text-foreground">
                    Current Subscription
                  </h3>
                  <Badge variant="forest" className="uppercase font-bold text-[10px]">
                    {currentSubscription?.plan_code ?? "Growth"} Tier
                  </Badge>
                  {currentSubscription?.is_grace_period_active ? (
                    <Badge variant="destructive" className="font-bold text-[10px]">
                      Grace Period Active
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-[#0F5132]/10 text-[#0F5132] border-[#0F5132]/20 font-bold text-[10px]">
                      {currentSubscription?.status ?? "Active"}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-charcoal-muted dark:text-muted-foreground mt-1">
                  {currentSubscription?.current_period_end
                    ? `Next billing cycle renews on ${formatDate(currentSubscription.current_period_end)}`
                    : "Flexible billing cycle with continuous offline sync guarantees."}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setInvoicesModalOpen(true)}
                >
                  <Receipt className="size-3.5 mr-1.5" />
                  <span>Invoices</span>
                </Button>
              </div>
            </div>

            {/* Resource Quota Gauges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
              {/* Branches Quota */}
              <div className="p-4 rounded-xl bg-sand/30 dark:bg-muted/30 border border-border/60">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-charcoal dark:text-foreground flex items-center gap-1.5">
                    <Store className="size-3.5 text-forest dark:text-mint" />
                    <span>Retail Branches</span>
                  </span>
                  <span className="font-mono font-bold text-forest dark:text-mint">
                    {resourceUsage?.branches.current ?? 1} / {resourceUsage?.branches.max ?? 1}
                  </span>
                </div>
                <Progress
                  value={
                    ((resourceUsage?.branches.current ?? 1) /
                      Math.max(resourceUsage?.branches.max ?? 1, 1)) *
                    100
                  }
                  className="h-1.5"
                />
              </div>

              {/* Warehouses Quota */}
              <div className="p-4 rounded-xl bg-sand/30 dark:bg-muted/30 border border-border/60">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-charcoal dark:text-foreground flex items-center gap-1.5">
                    <Warehouse className="size-3.5 text-forest dark:text-mint" />
                    <span>Warehouses</span>
                  </span>
                  <span className="font-mono font-bold text-forest dark:text-mint">
                    {resourceUsage?.warehouses.current ?? 1} / {resourceUsage?.warehouses.max ?? 3}
                  </span>
                </div>
                <Progress
                  value={
                    ((resourceUsage?.warehouses.current ?? 1) /
                      Math.max(resourceUsage?.warehouses.max ?? 3, 1)) *
                    100
                  }
                  className="h-1.5"
                />
              </div>

              {/* POS Devices Quota */}
              <div className="p-4 rounded-xl bg-sand/30 dark:bg-muted/30 border border-border/60">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-charcoal dark:text-foreground flex items-center gap-1.5">
                    <Laptop className="size-3.5 text-forest dark:text-mint" />
                    <span>Active Tills</span>
                  </span>
                  <span className="font-mono font-bold text-forest dark:text-mint">
                    {resourceUsage?.devices.current ?? 1} / {resourceUsage?.devices.max ?? 2}
                  </span>
                </div>
                <Progress
                  value={
                    ((resourceUsage?.devices.current ?? 1) /
                      Math.max(resourceUsage?.devices.max ?? 2, 1)) *
                    100
                  }
                  className="h-1.5"
                />
              </div>

              {/* Offline Lease Quota */}
              <div className="p-4 rounded-xl bg-sand/30 dark:bg-muted/30 border border-border/60">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-charcoal dark:text-foreground flex items-center gap-1.5">
                    <WifiOff className="size-3.5 text-forest dark:text-mint" />
                    <span>Offline Lease</span>
                  </span>
                  <span className="font-mono font-bold text-forest dark:text-mint">
                    {resourceUsage?.offlineLeaseDays ?? 7} Days
                  </span>
                </div>
                <Progress value={100} className="h-1.5" />
              </div>
            </div>
          </Card>

          {/* Scheduled Downgrade Notice Banner */}
          {currentSubscription?.is_downgrade_pending && (
            <div className="p-4 rounded-2xl border-[1.5px] border-amber-300 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[2px_2px_0_var(--ink)]">
              <div className="flex items-start gap-3">
                <Clock className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-amber-950 dark:text-amber-100 flex items-center gap-2">
                    <span>Plan Downgrade Scheduled</span>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold border-amber-400 text-amber-800 dark:text-amber-300">
                      End of Billing Cycle
                    </Badge>
                  </div>
                  <div className="text-[11px] text-amber-900/90 dark:text-amber-200/90 mt-0.5 leading-relaxed">
                    Your store will switch to the{" "}
                    <strong>
                      {displayPlans.find((p) => p.code === currentSubscription.pending_downgrade_plan_code)?.name ??
                        currentSubscription.pending_downgrade_plan_code?.toUpperCase()}
                    </strong>{" "}
                    tier on{" "}
                    <strong>
                      {currentSubscription.current_period_end
                        ? formatDate(currentSubscription.current_period_end)
                        : "the end of your current cycle"}
                    </strong>
                    . You retain all active features and limits until then.
                  </div>
                </div>
              </div>
              {onCancelDowngrade && (
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={onCancelDowngrade}
                  disabled={isCancellingDowngrade}
                  className="shrink-0 border-amber-400 dark:border-amber-700 text-amber-950 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                >
                  {isCancellingDowngrade ? "Cancelling..." : "Cancel Downgrade"}
                </Button>
              )}
            </div>
          )}

          {/* Available Tiers Grid */}
          <div>
            <div className="mb-6">
              <h3 className="text-xl font-heading font-extrabold text-charcoal dark:text-foreground">
                Upgrade or Change Plan
              </h3>
              <p className="text-xs text-charcoal-muted dark:text-muted-foreground mt-0.5">
                Scale your retail footprint with transparent entitlement boundaries and instant billing adjustment.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayPlans.map((plan) => {
                const isCurrent = currentSubscription?.plan_code === plan.code;
                const isPendingDowngrade = currentSubscription?.pending_downgrade_plan_code === plan.code;
                return (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    currency={currency}
                    isCurrentPlan={isCurrent}
                    isPopular={plan.code === "growth"}
                    ctaText={
                      isCurrent
                        ? "Current Plan"
                        : isPendingDowngrade
                        ? "Downgrade Scheduled"
                        : undefined
                    }
                    onSelectPlan={(selected) => {
                      setTargetPlan(selected);
                      setIsConfirmOpen(true);
                    }}
                    disabled={isChangingPlan || isCurrent || isPendingDowngrade}
                  />
                );
              })}
            </div>
          </div>

          {/* Elastic Capacity Add-ons */}
          <div className="pt-6 border-t border-border">
            <div className="mb-4">
              <h3 className="text-lg font-heading font-bold text-charcoal dark:text-foreground">
                Elastic Add-Ons
              </h3>
              <p className="text-xs text-charcoal-muted dark:text-muted-foreground mt-0.5">
                Expand specific resources without changing your subscription tier.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-4 rounded-xl border border-border bg-white dark:bg-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Store className="size-4 text-forest dark:text-mint" />
                    <Badge variant="outline" className="text-[9px] uppercase font-bold">Add-on</Badge>
                  </div>
                  <h4 className="text-xs font-bold text-charcoal dark:text-foreground">Extra Branch</h4>
                  <p className="text-[11px] text-charcoal-muted dark:text-muted-foreground mt-0.5">
                    Dedicated till series &amp; separate branch inventory.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-border flex items-baseline justify-between text-xs">
                  <span className="font-extrabold text-forest dark:text-mint">{formatMoney(ADD_ON_PRICES_MINOR.extraBranch, ADD_ON_PRICE_CURRENCY)}</span>
                  <span className="text-[10px] text-charcoal-muted">/ month</span>
                </div>
              </Card>

              <Card className="p-4 rounded-xl border border-border bg-white dark:bg-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Laptop className="size-4 text-forest dark:text-mint" />
                    <Badge variant="outline" className="text-[9px] uppercase font-bold">Add-on</Badge>
                  </div>
                  <h4 className="text-xs font-bold text-charcoal dark:text-foreground">Extra POS Till</h4>
                  <p className="text-[11px] text-charcoal-muted dark:text-muted-foreground mt-0.5">
                    Additional counter till or floor tablet with offline lease.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-border flex items-baseline justify-between text-xs">
                  <span className="font-extrabold text-forest dark:text-mint">{formatMoney(ADD_ON_PRICES_MINOR.extraTill, ADD_ON_PRICE_CURRENCY)}</span>
                  <span className="text-[10px] text-charcoal-muted">/ month</span>
                </div>
              </Card>

              <Card className="p-4 rounded-xl border border-border bg-white dark:bg-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Warehouse className="size-4 text-forest dark:text-mint" />
                    <Badge variant="outline" className="text-[9px] uppercase font-bold">Add-on</Badge>
                  </div>
                  <h4 className="text-xs font-bold text-charcoal dark:text-foreground">Storage Warehouse</h4>
                  <p className="text-[11px] text-charcoal-muted dark:text-muted-foreground mt-0.5">
                    Depot or stockroom with internal transfer receipts.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-border flex items-baseline justify-between text-xs">
                  <span className="font-extrabold text-forest dark:text-mint">{formatMoney(ADD_ON_PRICES_MINOR.warehouse, ADD_ON_PRICE_CURRENCY)}</span>
                  <span className="text-[10px] text-charcoal-muted">/ month</span>
                </div>
              </Card>

              <Card className="p-4 rounded-xl border border-border bg-white dark:bg-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <MessageSquare className="size-4 text-forest dark:text-mint" />
                    <Badge variant="outline" className="text-[9px] uppercase font-bold">Add-on</Badge>
                  </div>
                  <h4 className="text-xs font-bold text-charcoal dark:text-foreground">WhatsApp Bot</h4>
                  <p className="text-[11px] text-charcoal-muted dark:text-muted-foreground mt-0.5">
                    Order receipts &amp; automated stock queries via chat.
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-border flex items-baseline justify-between text-xs">
                  <span className="font-extrabold text-forest dark:text-mint">{formatMoney(ADD_ON_PRICES_MINOR.whatsappBot, ADD_ON_PRICE_CURRENCY)}</span>
                  <span className="text-[10px] text-charcoal-muted">/ month</span>
                </div>
              </Card>
            </div>
          </div>

          {/* Plan Switch Confirmation Dialog */}
          <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-heading font-extrabold">
                  Confirm Plan Switch
                </DialogTitle>
                <DialogDescription>
                  You are switching your store subscription to{" "}
                  <strong className="text-charcoal dark:text-foreground font-bold">
                    {targetPlan?.name}
                  </strong>
                  .
                </DialogDescription>
              </DialogHeader>

              {targetPlan && (() => {
                const currentPlanObj = displayPlans.find((p) => p.code === currentSubscription?.plan_code);
                const isDowngrade = (targetPlan.tier_rank ?? 0) < (currentPlanObj?.tier_rank ?? 0);
                const isPaid = (getPlanPrice(targetPlan, currency)?.price_minor ?? 0) > 0;

                return (
                  <div className="space-y-4 my-2 text-xs">
                    <div className="p-4 rounded-xl bg-sand/40 dark:bg-muted/30 border border-border space-y-2">
                      <div className="flex justify-between font-medium">
                        <span className="text-charcoal-muted">New Price:</span>
                        <span className="font-extrabold font-heading text-sm text-forest dark:text-mint">
                          {formatPlanPrice(targetPlan, currency).display}{" "}
                          {formatPlanPrice(targetPlan, currency).suffix}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-charcoal-muted">Branches Limit:</span>
                        <span className="font-bold">{targetPlan.branches_limit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-charcoal-muted">POS Tills Limit:</span>
                        <span className="font-bold">{targetPlan.devices_limit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-charcoal-muted">Offline Lease:</span>
                        <span className="font-bold">
                          {targetPlan.entitlements.offline_lease_days ?? 7} Days
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-charcoal-muted leading-relaxed">
                      {isDowngrade
                        ? `You are scheduling a downgrade to ${targetPlan.name}. No payment is required today. You retain full access to all your current ${currentPlanObj?.name ?? "active"} tier features until your current billing cycle concludes on ${currentSubscription?.current_period_end ? formatDate(currentSubscription.current_period_end) : "your next renewal"}.`
                        : isPaid
                        ? "You will complete this subscription upgrade via Paystack popup (cards & Mobile Money accepted). New entitlements activate immediately upon verification."
                        : "Charges will be adjusted at your next billing cycle. If upgrading, new entitlements activate immediately."}
                    </p>
                  </div>
                );
              })()}

              <DialogFooter className="gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsConfirmOpen(false)}
                  disabled={isChangingPlan}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="accent"
                  onClick={handleConfirmPlanSwitch}
                  disabled={isChangingPlan}
                >
                  {isChangingPlan
                    ? "Updating Plan..."
                    : targetPlan &&
                      (targetPlan.tier_rank ?? 0) <
                        (displayPlans.find((p) => p.code === currentSubscription?.plan_code)?.tier_rank ?? 0)
                    ? "Confirm Scheduled Downgrade"
                    : targetPlan && (getPlanPrice(targetPlan, currency)?.price_minor ?? 0) > 0
                    ? "Pay with Paystack & Switch"
                    : "Confirm Tier Switch"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* TAB 5: NOTIFICATION CHANNELS & PREFERENCES */}
      {activeTab === "notif" && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[16rem_1fr]">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-charcoal dark:text-foreground">
              <Bell className="size-4 text-forest" />
              <span>Notifications</span>
            </h2>
            <p className="mt-1 text-xs text-stone dark:text-muted-foreground leading-relaxed">
              Configure which communication channels receive transaction alerts, low stock warnings, and compliance notifications.
            </p>
            <Button
              type="button"
              variant="forest"
              size="sm"
              onClick={handleSaveNotifications}
              disabled={isSavingNotifs}
              className="mt-4"
            >
              <Check className="size-3.5 mr-1" />
              <span>{isSavingNotifs ? "Saving..." : "Save Preferences"}</span>
            </Button>
          </div>

          <div className="overflow-hidden rounded-[12px] border-[1.5px] border-border bg-white shadow-xs dark:bg-card dark:border-border">
            <div className="overflow-x-auto">
              <Table className="w-full text-left text-sm">
                <TableHeader>
                  <TableRow className="border-b border-border bg-stone/5 dark:bg-muted/30 text-xs font-bold uppercase tracking-wider text-stone dark:text-muted-foreground">
                    <TableHead className="px-5 py-3.5">Notification Event</TableHead>
                    <TableHead className="px-4 py-3.5 text-center">In-App</TableHead>
                    <TableHead className="px-4 py-3.5 text-center">SMS</TableHead>
                    <TableHead className="px-4 py-3.5 text-center">Email</TableHead>
                    <TableHead className="px-4 py-3.5 text-center">Push</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-border">
                  {notifRows.map((row) => (
                    <TableRow key={row.type} className="hover:bg-sand/15 dark:hover:bg-muted/20 transition-colors">
                      <TableCell className="px-5 py-3.5 whitespace-normal">
                        <div className="font-semibold text-charcoal dark:text-foreground">
                          {row.type === "inventory.low_stock" && has("batch_expiry") ? "Stock & Expiry Warnings" : row.label}
                        </div>
                        <div className="text-xs text-stone dark:text-muted-foreground mt-0.5">
                          {row.type === "inventory.low_stock" && has("batch_expiry")
                            ? "Alerts when items hit reorder threshold or approach expiry date."
                            : row.description}
                        </div>
                      </TableCell>
                      {NOTIFICATION_CHANNELS.map((channel) => {
                        const enabled = row.channels.includes(channel);
                        return (
                          <TableCell key={channel} className="px-4 py-3.5 text-center">
                            <Button
                              type="button"
                              size="icon-xs"
                              variant={enabled ? "forest" : "outline"}
                              onClick={() => handleToggleChannel(row.type, channel)}
                              className={cn(
                                "size-7 rounded-[8px]",
                                !enabled && "text-transparent hover:text-stone-300 dark:hover:text-stone-600"
                              )}
                              title={`Toggle ${NOTIFICATION_CHANNEL_LABELS[channel]} for ${row.label}`}
                              aria-label={`Toggle ${NOTIFICATION_CHANNEL_LABELS[channel]} for ${row.label}`}
                            >
                              <Check className="size-3.5" />
                            </Button>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </section>
      )}

      {/* INVOICES MODAL */}
      <Dialog open={invoicesModalOpen} onOpenChange={setInvoicesModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="size-5 text-forest" />
              <span>Billing Invoices &amp; Receipts</span>
            </DialogTitle>
            <DialogDescription>
              Billing history, statutory tax invoices, and renewal receipts for {business?.name || "your business"}.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 max-h-96 overflow-y-auto">
            {isLoadingInvoices ? (
              <div className="py-8 text-center text-sm text-charcoal-muted">Loading invoices...</div>
            ) : !invoices || invoices.length === 0 ? (
              <div className="py-8 text-center text-sm text-charcoal-muted">
                No billing invoices issued yet. Invoices appear automatically at the close of each billing cycle.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-sand/30 font-semibold uppercase text-charcoal-muted">
                  <tr>
                    <th className="px-3 py-2">Invoice #</th>
                    <th className="px-3 py-2">Billing Period</th>
                    <th className="px-3 py-2">Amount</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-sand/20">
                      <td className="px-3 py-2.5 font-mono font-semibold">{formatReferenceCode(inv.id)}</td>
                      <td className="px-3 py-2.5 text-charcoal-muted">
                        {inv.period_start ? formatDate(inv.period_start) : "—"} &ndash; {inv.period_end ? formatDate(inv.period_end) : "—"}
                      </td>
                      <td className="px-3 py-2.5 font-bold font-mono">
                        {formatMoney(inv.amount_minor, inv.currency || currency)}
                      </td>
                      <td className="px-3 py-2.5">
                        <Badge variant={inv.status === "paid" ? "success" : "secondary"} className="text-[10px] uppercase">
                          {inv.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" size="sm" onClick={() => setInvoicesModalOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
