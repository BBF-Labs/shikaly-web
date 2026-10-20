import type { IPosCartState, IPosCartTotals, IPosPolicy, IPosProduct, TMembershipRole } from "@/interface";

import { discountBps, percentToBps } from "./pos-cart";

/**
 * The till's owner-defined rules (§21.6) and the checks that enforce them. Pure, unit-tested.
 * Business settings don't have an endpoint yet, so the page uses `POS_POLICY_DEFAULTS`.
 */
export const POS_POLICY_DEFAULTS: IPosPolicy = {
  cashierDiscountCapPercent: 10,
  offlineRefundCapMinor: 0,
  shiftsEnabled: true,
  // Zero until the till loads the country's tax codes (`summed from reference/tax-codes`), then the page overrides it.
  inclusiveTaxBps: 0,
};

/** Roles that may approve overrides (and so never need a second person's PIN for their own). */
export const APPROVER_ROLES: readonly TMembershipRole[] = ["owner", "business_administrator", "manager"];

export function canApprove(role: TMembershipRole | null | undefined): boolean {
  return !!role && APPROVER_ROLES.includes(role);
}

/**
 * Whether the cart's discount needs a manager's PIN: it's above the cashier's cap and above what a
 * manager already approved for this sale. Approvers' own discounts never need one.
 */
export function needsDiscountApproval(
  state: IPosCartState,
  totals: Pick<IPosCartTotals, "discountMinor" | "grossMinor">,
  policy: Pick<IPosPolicy, "cashierDiscountCapPercent">,
  role: TMembershipRole | null | undefined,
): boolean {
  if (canApprove(role) || totals.discountMinor <= 0) return false;
  const bps = discountBps(totals);
  const allowedBps = Math.max(percentToBps(policy.cashierDiscountCapPercent), state.discountApproval?.approvedBps ?? 0);
  return bps > allowedBps;
}

/** The product's batch expired before `today` (`YYYY-MM-DD`, see `formatDayISO`). Selling on the expiry date itself is allowed. */
export function isExpired(product: Pick<IPosProduct, "batch">, today: string): boolean {
  return !!product.batch && product.batch.expires_on < today;
}

/** Selling this product needs a manager and a reason: an expired batch in a regulated category, for a business with the `expiry_block` capability. */
export function needsExpiredOverride(
  product: Pick<IPosProduct, "batch" | "is_regulated">,
  today: string,
  expiryBlock: boolean,
): boolean {
  return expiryBlock && product.is_regulated && isExpired(product, today);
}

export type TRefundDecision =
  | { allowed: true; needsManagerPin: boolean }
  | { allowed: false; reason: string };

/**
 * Whether a refund may go ahead and whether it needs a manager's PIN. Online, a cashier's refund
 * needs a manager; an approver's doesn't. Offline, every refund needs a manager's PIN and must fit
 * the owner's offline refund cap, which defaults to zero (no offline refunds at all).
 */
export function checkRefund({
  online,
  amountMinor,
  role,
  policy,
  formatAmount,
}: {
  online: boolean;
  amountMinor: number;
  role: TMembershipRole | null | undefined;
  policy: Pick<IPosPolicy, "offlineRefundCapMinor">;
  formatAmount: (minor: number) => string;
}): TRefundDecision {
  if (online) return { allowed: true, needsManagerPin: !canApprove(role) };
  if (policy.offlineRefundCapMinor <= 0) {
    return {
      allowed: false,
      reason: "Refunds are paused while this till is offline. Your owner hasn't allowed offline refunds.",
    };
  }
  if (amountMinor > policy.offlineRefundCapMinor) {
    return {
      allowed: false,
      reason: `Offline refunds are capped at ${formatAmount(policy.offlineRefundCapMinor)}. Refund the rest once you're back online.`,
    };
  }
  return { allowed: true, needsManagerPin: true };
}
