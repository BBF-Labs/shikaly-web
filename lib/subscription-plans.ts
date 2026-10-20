import type { IPlanPrice, ISubscriptionPlan } from "@/interface";
import { formatMoney } from "@/lib/money";

export const FEATURE_LABELS: Record<string, string> = {
  catalogue: "Cloud product catalog",
  qr_pay_links: "QR code mobile money payments",
  digital_receipts: "Instant SMS & WhatsApp e-receipts",
  "pos.checkout": "Fast counter checkout",
  "inventory.basic": "Basic stock level tracking",
  "reporting.daily_sales": "Daily sales summary reports",
  "pos.offline": "Continuous offline operation lease",
  thermal_printing: "Thermal receipt & slip printing",
  barcode_studio: "Barcode generator & label studio",
  "inv.batches": "Batch tracking & expiry alerts",
  shifts: "Cashier shifts & drawer float balance",
  "inv.transfers": "Inter-branch stock transfers",
  stocktakes: "Physical stock audit reconciliations",
  custom_roles: "Granular RBAC role policies",
  accountant_ledger: "Double-entry accounting ledger",
  maker_checker: "Dual-control manager approvals",
  "reporting.advanced": "Multi-branch P&L analytics",
  "reporting.csv_export": "One-click CSV & Excel exports",
  "staff.management": "Staff PIN & attendance tracking",
  "pos.split_tender": "Split-tender multi-currency payments",
  "sync.dual_mode": "Dual-mode mesh local sync",
  whatsapp_bot: "Automated WhatsApp ordering bot",
  storefront: "Online eCommerce storefront",
  crm: "Customer loyalty & credit ledger",
  gra_evat: "GRA E-VAT fiscal signature compliance",
  dedicated_support: "Dedicated enterprise account manager",
  custom_erp_integrations: "Custom ERP integrations (SAP, Oracle)",
  sla_99_99: "99.99% uptime enterprise SLA",
  unlimited_everything: "Unlimited branches, tills & warehouses",
};

export function humanizePlanFeature(key: string): string {
  return FEATURE_LABELS[key] ?? key.replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export const FALLBACK_SUBSCRIPTION_PLANS: ISubscriptionPlan[] = [
  {
    id: "plan-flex",
    code: "flex",
    name: "Flex",
    billing_cycle: "monthly",
    active: true,
    branches_limit: 1,
    devices_limit: 1,
    grace_period_days: 7,
    features: [
      "1 branch · 1 phone or till",
      "catalogue",
      "qr_pay_links",
      "digital_receipts",
      "pos.checkout",
      "inventory.basic",
      "reporting.daily_sales",
    ],
    entitlements: {
      max_branches: 1,
      max_devices: 1,
      offline_lease_days: 0,
      platform_fee_bp: 200,
      platform_fee_cap_minor: 2500,
    },
    prices: [
      { id: "pr-flex-ghs", currency: "GHS", price_minor: 0 },
      { id: "pr-flex-usd", currency: "USD", price_minor: 0 },
      { id: "pr-flex-ngn", currency: "NGN", price_minor: 0 },
      { id: "pr-flex-kes", currency: "KES", price_minor: 0 },
      { id: "pr-flex-zar", currency: "ZAR", price_minor: 0 },
    ],
  },
  {
    id: "plan-starter",
    code: "starter",
    name: "Starter",
    billing_cycle: "monthly",
    active: true,
    branches_limit: 1,
    devices_limit: 2,
    grace_period_days: 7,
    features: [
      "1 branch · up to 2 tills",
      "1 storage warehouse location",
      "pos.offline",
      "thermal_printing",
      "barcode_studio",
      "inv.batches",
      "shifts",
      "pos.checkout",
      "inventory.basic",
      "reporting.daily_sales",
    ],
    entitlements: {
      max_branches: 1,
      max_devices: 2,
      max_non_branch_locations: 1,
      offline_lease_days: 7,
    },
    prices: [
      { id: "pr-starter-ghs", currency: "GHS", price_minor: 45000 },
      { id: "pr-starter-usd", currency: "USD", price_minor: 3500 },
      { id: "pr-starter-ngn", currency: "NGN", price_minor: 4500000 },
      { id: "pr-starter-kes", currency: "KES", price_minor: 400000 },
      { id: "pr-starter-zar", currency: "ZAR", price_minor: 55000 },
    ],
  },
  {
    id: "plan-growth",
    code: "growth",
    name: "Growth",
    billing_cycle: "monthly",
    active: true,
    branches_limit: 3,
    devices_limit: 5,
    grace_period_days: 14,
    features: [
      "Up to 3 branches · up to 5 tills",
      "Up to 3 storage warehouses",
      "14 days offline continuous lease",
      "inv.transfers",
      "stocktakes",
      "custom_roles",
      "accountant_ledger",
      "maker_checker",
      "reporting.advanced",
      "sync.dual_mode",
    ],
    entitlements: {
      max_branches: 3,
      max_devices: 5,
      max_non_branch_locations: 3,
      offline_lease_days: 14,
    },
    prices: [
      { id: "pr-growth-ghs", currency: "GHS", price_minor: 95000 },
      { id: "pr-growth-usd", currency: "USD", price_minor: 7900 },
      { id: "pr-growth-ngn", currency: "NGN", price_minor: 9500000 },
      { id: "pr-growth-kes", currency: "KES", price_minor: 850000 },
      { id: "pr-growth-zar", currency: "ZAR", price_minor: 115000 },
    ],
  },
  {
    id: "plan-scale",
    code: "scale",
    name: "Scale",
    billing_cycle: "monthly",
    active: true,
    branches_limit: 5,
    devices_limit: 15,
    grace_period_days: 21,
    features: [
      "Up to 5 branches · up to 15 tills",
      "Up to 6 storage warehouses",
      "21 days offline continuous lease",
      "whatsapp_bot",
      "storefront",
      "crm",
      "gra_evat",
      "pos.split_tender",
      "reporting.advanced",
    ],
    entitlements: {
      max_branches: 5,
      max_devices: 15,
      max_non_branch_locations: 6,
      offline_lease_days: 21,
    },
    prices: [
      { id: "pr-scale-ghs", currency: "GHS", price_minor: 150000 },
      { id: "pr-scale-usd", currency: "USD", price_minor: 12900 },
      { id: "pr-scale-ngn", currency: "NGN", price_minor: 15000000 },
      { id: "pr-scale-kes", currency: "KES", price_minor: 1350000 },
      { id: "pr-scale-zar", currency: "ZAR", price_minor: 185000 },
    ],
  },
  {
    id: "plan-enterprise",
    code: "enterprise",
    name: "Enterprise",
    billing_cycle: "monthly",
    active: true,
    branches_limit: 9999,
    devices_limit: 9999,
    grace_period_days: 30,
    features: [
      "Unlimited branches & unlimited tills",
      "Unlimited storage & fulfillment warehouses",
      "30 days continuous offline resilience",
      "dedicated_support",
      "custom_erp_integrations",
      "sla_99_99",
      "unlimited_everything",
    ],
    entitlements: {
      max_branches: 9999,
      max_devices: 9999,
      max_non_branch_locations: 9999,
      offline_lease_days: 30,
    },
    prices: [
      { id: "pr-ent-ghs", currency: "GHS", price_minor: 350000 },
      { id: "pr-ent-usd", currency: "USD", price_minor: 29900 },
      { id: "pr-ent-ngn", currency: "NGN", price_minor: 35000000 },
      { id: "pr-ent-kes", currency: "KES", price_minor: 3200000 },
      { id: "pr-ent-zar", currency: "ZAR", price_minor: 450000 },
    ],
  },
];

export type BillingCycle = "monthly" | "annual";

export interface PlanPricingSummary {
  display: string;
  originalDisplay?: string;
  suffix: string;
  billingSubtext?: string;
  annualTotalDisplay?: string;
  savingsDisplay?: string;
  savingsMinor?: number;
  discountPercent?: number;
  isFree: boolean;
  isCustom: boolean;
}

export function getPlanPrice(plan: ISubscriptionPlan, currency: string): IPlanPrice | undefined {
  return plan.prices.find((p) => p.currency.toUpperCase() === currency.toUpperCase())
    ?? plan.prices[0];
}

export function calculatePlanPricing(
  plan: ISubscriptionPlan,
  currency: string,
  billingCycle: BillingCycle = "monthly",
  discountPercent: number = 20,
): PlanPricingSummary {
  if (plan.code === "enterprise") {
    return {
      display: "Custom",
      suffix: "",
      billingSubtext: "Tailored multi-branch contract",
      isFree: false,
      isCustom: true,
    };
  }

  const price = getPlanPrice(plan, currency);
  if (!price || price.price_minor === 0) {
    return {
      display: "Free",
      suffix: "",
      billingSubtext: "Free forever · 2% processing fee",
      isFree: true,
      isCustom: false,
    };
  }

  if (billingCycle === "annual") {
    const factor = (100 - discountPercent) / 100;
    const discountedMonthlyMinor = Math.round(price.price_minor * factor);
    const annualTotalMinor = discountedMonthlyMinor * 12;
    const fullAnnualMinor = price.price_minor * 12;
    const annualSavingsMinor = fullAnnualMinor - annualTotalMinor;

    return {
      display: formatMoney(discountedMonthlyMinor, price.currency),
      originalDisplay: formatMoney(price.price_minor, price.currency),
      suffix: "/ mo",
      billingSubtext: `Billed annually at ${formatMoney(annualTotalMinor, price.currency)}/yr`,
      annualTotalDisplay: formatMoney(annualTotalMinor, price.currency),
      savingsDisplay: `Save ${formatMoney(annualSavingsMinor, price.currency)}/yr (${discountPercent}% off)`,
      savingsMinor: annualSavingsMinor,
      discountPercent,
      isFree: false,
      isCustom: false,
    };
  }

  return {
    display: formatMoney(price.price_minor, price.currency),
    suffix: "/ mo",
    billingSubtext: "Billed monthly · Cancel anytime",
    isFree: false,
    isCustom: false,
  };
}

export function formatPlanPrice(
  plan: ISubscriptionPlan,
  currency: string,
  billingCycle: BillingCycle = "monthly",
): { display: string; suffix: string } {
  const summary = calculatePlanPricing(plan, currency, billingCycle);
  return {
    display: summary.display,
    suffix: summary.suffix,
  };
}

/**
 * Add-on list prices. The plan catalogue API doesn't serve add-ons yet, so these stay in cedis until it
 * does; they are shown in their own currency rather than the business currency.
 */
export const ADD_ON_PRICE_CURRENCY = "GHS";
export const ADD_ON_PRICES_MINOR = {
  extraBranch: 25000,
  extraTill: 10000,
  warehouse: 12000,
  whatsappBot: 45000,
} as const;
