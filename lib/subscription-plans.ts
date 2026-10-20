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
  return (
    FEATURE_LABELS[key] ??
    key.replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

const LANDING_PLAN_CODES = ["flex", "growth", "enterprise"];
const LANDING_PLAN_COUNT = 3;

export function selectLandingPlans(
  plans: ISubscriptionPlan[] | undefined,
): ISubscriptionPlan[] {
  const active = (plans ?? [])
    .filter((plan) => plan.active)
    .sort((a, b) => (a.tier_rank ?? 0) - (b.tier_rank ?? 0));
  const featured = LANDING_PLAN_CODES.map((code) =>
    active.find((plan) => plan.code === code),
  ).filter((plan): plan is ISubscriptionPlan => plan !== undefined);
  return featured.length === LANDING_PLAN_COUNT
    ? featured
    : active.slice(0, LANDING_PLAN_COUNT);
}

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

export function getPlanPrice(
  plan: ISubscriptionPlan,
  currency: string,
): IPlanPrice | undefined {
  return (
    plan.prices.find(
      (p) => p.currency.toUpperCase() === currency.toUpperCase(),
    ) ?? plan.prices[0]
  );
}

export function calculatePlanPricing(
  plan: ISubscriptionPlan,
  currency: string,
  billingCycle: BillingCycle = "monthly",
  discountPercent: number = 0,
  feePercent?: number,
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
      billingSubtext:
        feePercent === undefined
          ? "Free forever"
          : `Free forever · ${formatPercent(feePercent)} processing fee`,
      isFree: true,
      isCustom: false,
    };
  }

  if (billingCycle === "annual" && discountPercent > 0) {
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

/** Basis points as a percentage the way people say it: 295 -> "2.95%", 200 -> "2%". */
export function formatPercent(percent: number): string {
  return `${Number.isInteger(percent) ? percent : percent.toFixed(2).replace(/0$/, "")}%`;
}

/** What a seller keeps of a sale after the payment fees, in minor units. */
export function keepAfterFees(saleMinor: number, totalFeeBp: number): number {
  return saleMinor - Math.round((saleMinor * totalFeeBp) / 10000);
}

/** The add-on's price in a currency, or the first one the backend lists. */
export function addonPrice(
  addon: { prices: { currency: string; price_minor: number }[] },
  currency: string,
): { currency: string; price_minor: number } | undefined {
  return (
    addon.prices.find(
      (price) => price.currency.toUpperCase() === currency.toUpperCase(),
    ) ?? addon.prices[0]
  );
}
