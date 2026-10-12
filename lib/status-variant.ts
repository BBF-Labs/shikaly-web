/** The `Badge` variants a status can map to. */
export type StatusVariant = "success" | "destructive" | "warning" | "muted" | "violet";

export interface StatusVariantOptions {
  /** The tone for "pending"/"proposed"/"open" statuses. Defaults to `warning`. */
  pending?: Extract<StatusVariant, "warning" | "violet">;
  /** The tone for a status nothing else matched. Defaults to `warning`. */
  fallback?: Extract<StatusVariant, "warning" | "muted">;
}

// Checked in this order, so a negated status never falls into the positive bucket it contains:
// "inactive" holds "active", "unverified" holds "verified", "unpaid"/"partially_paid" hold "paid"
// and "unallocated" holds "allocated".
const NOT_YET = /(unverified|unapproved|incomplete|not found|partial|unallocated)/;
const NEGATIVE = /(inactive|reject|refus|fail|suspend|block|revoke|expire|disable|lock|duplicate|unpaid|overdue|arrear)/;
// Money that has landed (a settled bill, a confirmed/succeeded payment) reads as positive too.
const POSITIVE = /(live|active|verified|approved|complete|enabled|effective|issued|closed|captured|survey|\bsent\b|settled|paid|confirmed|succe|reconciled|allocated)/;
const PENDING = /(pending|propose|open|initiated|authorizing|schedul|sending|queued)/;
const INERT = /(archived|exempt|draft|cancel)/;

/**
 * The `Badge` variant for a free-text backend status. Most statuses here have no documented enum,
 * so this matches on the words they contain rather than exact values — the one place that mapping
 * lives, for every table and detail view.
 */
export function statusVariant(
  status: string | null | undefined,
  { pending = "warning", fallback = "warning" }: StatusVariantOptions = {},
): StatusVariant {
  const value = (status ?? "").toLowerCase();
  if (NOT_YET.test(value)) return "warning";
  if (NEGATIVE.test(value)) return "destructive";
  if (POSITIVE.test(value)) return "success";
  if (PENDING.test(value)) return pending;
  if (INERT.test(value)) return "muted";
  return fallback;
}
