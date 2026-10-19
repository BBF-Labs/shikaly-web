export { cn } from "cn";

export function formatCountdown(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * The Ghana Cedi symbol and ISO code — every literal "₵" or "GHS" in the UI comes from
 * here, so the currency only ever needs to change in one spot.
 */
export const CEDI_SYMBOL = "₵";
export const CEDI_CODE = "GHS";

/**
 * The one "en-GH", 2-decimal-place formatter for a bare Cedi amount with no unit attached — for a
 * table column whose header states the unit once ("Balance (₵)"), so every row shows just the
 * number. Use `formatGHS` where the amount stands alone (a stat card, a detail fact).
 */
export const cediAmountFormatter = new Intl.NumberFormat("en-GH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** A short, stable, human-friendly reference derived from an id: `formatReferenceCode("3f9c…")` -> "#SH-0481". */
export function formatReferenceCode(id: string): string {
  const seed = Number.parseInt(id.replace(/[^0-9a-f]/gi, "").slice(0, 8), 16);
  const code = Number.isNaN(seed) ? 0 : seed % 10000;
  return `#SH-${String(code).padStart(4, "0")}`;
}

/** An amount in minor units (pesewas), stated in full: `formatGHS(9175000)` -> "GHS 91,750.00". */
export function formatGHS(amountMinor: number): string {
  const safeMinor = typeof amountMinor === "number" && Number.isFinite(amountMinor) ? amountMinor : 0;
  return `${CEDI_CODE} ${cediAmountFormatter.format(safeMinor / 100)}`;
}

/** A typed cedi amount to minor units: `parseCediAmount("12.5")` -> 1250; null unless it's a positive amount with at most 2 decimals. */
export function parseCediAmount(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+(\.\d{0,2})?$/.test(trimmed)) return null;
  const minor = Math.round(Number(trimmed) * 100);
  return minor > 0 ? minor : null;
}

/** A standalone amount using Ghana's currency symbol: `formatCedi(9175000)` -> "₵91,750.00". */
export function formatCedi(amountMinor: number): string {
  const safeMinor = typeof amountMinor === "number" && Number.isFinite(amountMinor) ? amountMinor : 0;
  return `${CEDI_SYMBOL}${cediAmountFormatter.format(safeMinor / 100)}`;
}

export function formatMinorCurrency(minor: number, currency = "GHS"): string {
  const symbols: Record<string, string> = {
    GHS: "₵",
    USD: "$",
    EUR: "€",
    GBP: "£",
    NGN: "₦",
    KES: "KSh ",
    ZAR: "R ",
  };
  const symbol = symbols[currency] ?? `${currency} `;
  const safeMinor = typeof minor === "number" && Number.isFinite(minor) ? minor : 0;
  const major = safeMinor / 100;
  return `${symbol}${major.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const COMPACT_NUMBER_SUFFIXES = [
  "",
  "k",
  "M",
  "B",
  "T",
  "Qa",
  "Qi",
  "Sx",
  "Sp",
  "Oc",
  "No",
  "Dc",
] as const;

/**
 * Formats an integer or floating-point value into a compact human-readable form.
 * Values are scaled in powers of 1,000 and rounded to `decimals` places; trailing
 * zeroes are removed, so `1500` becomes `"1.5k"` rather than `"1.50k"`.
 * Named suffixes cover thousands through decillions. Still-larger finite values
 * fall back to exponential notation instead of overflowing or producing a long,
 * misleading suffix. Missing and non-finite values return an empty string.
 */
export function formatCompactNumber(
  value: number | null | undefined,
  decimals = 2,
): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  if (value === 0) return "0";

  const precision = Number.isFinite(decimals)
    ? Math.min(20, Math.max(0, Math.trunc(decimals)))
    : 2;
  const absoluteValue = Math.abs(value);
  let tier = Math.max(0, Math.floor(Math.log10(absoluteValue) / 3));

  if (tier >= COMPACT_NUMBER_SUFFIXES.length) {
    return value.toExponential(precision).replace(/\.0+(?=e)/, "");
  }

  let scaled = value / 1000 ** tier;
  let rounded = Number(scaled.toFixed(precision));
  if (Math.abs(rounded) >= 1000 && tier < COMPACT_NUMBER_SUFFIXES.length - 1) {
    tier += 1;
    scaled = value / 1000 ** tier;
    rounded = Number(scaled.toFixed(precision));
  }

  return `${rounded}${COMPACT_NUMBER_SUFFIXES[tier]}`;
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "short",
  year: "numeric",
};
const DATE_TIME_FORMAT: Intl.DateTimeFormatOptions = {
  ...DATE_FORMAT,
  hour: "2-digit",
  minute: "2-digit",
};

function formatWith(
  value: string | null | undefined,
  options: Intl.DateTimeFormatOptions,
): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", options).format(date);
}


export function formatDate(value: string | null | undefined): string {
  return formatWith(value, DATE_FORMAT);
}

const TIME_FORMAT: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
};

/** Formats time of day — "14:30" — with "" for missing or unparseable values. */
export function formatTime(value: string | null | undefined): string {
  return formatWith(value, TIME_FORMAT);
}

/** `formatDate` plus the time of day — "15 Sep 2026, 14:30" — with the same "" for a missing or unparseable value. */
export function formatDateTime(value: string | null | undefined): string {
  return formatWith(value, DATE_TIME_FORMAT);
}

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0]}${parts[parts.length - 1]![0]}`.toUpperCase();
}

/**
 * Masks an identifier the person themselves typed (an email or a phone
 * number, auto-detected the same way the backend does) for display back to
 * them — e.g. confirming where an OTP was sent without showing it in full on
 * a screen someone else might glance at. Safe to show even for the generic,
 * account-existence-hiding acknowledgement messages (see
 * app/auth/forgot-password/page.tsx): it only echoes back what the person
 * already knows they entered.
 */
export function maskIdentifier(identifier: string): string {
  const value = identifier.trim();
  const atIndex = value.indexOf("@");
  return atIndex > 0
    ? `${value[0]}••••${value.slice(atIndex)}`
    : `•••• •••• ${value.replace(/\D/g, "").slice(-4)}`;
}


/** The "no filter" value a filter `Select` starts on. One value app-wide, so "all" means the same thing in every toolbar and URL. */
export const ALL_FILTER_VALUE = "all";

/** "pending_approval" -> "Pending approval" — matches the `iam-*-columns.tsx` formatters, so a filter option's label reads the same as the cell it filters. */
export function humanize(value: string): string {
  if (!value) return value;
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`.replace(/_/g, " ");
}

/** Filter options from the values actually present (no assumed enum), led by an "All …" option. */
export function optionsFrom(values: Iterable<string>, allLabel: string) {
  return [
    { label: allLabel, value: ALL_FILTER_VALUE },
    ...Array.from(new Set(values))
      .filter(Boolean)
      .sort()
      .map((value) => ({ label: humanize(value), value })),
  ];
}

/**
 * Confirmed share of the payments a provider has answered for (confirmed + failed), as a
 * percentage. Pending payments haven't been decided yet, so they're left out; `null` when nothing
 * has been decided.
 */
export function paymentSuccessRate(summary: {
  confirmed_count: number;
  failed_count: number;
}): number | null {
  const decided = summary.confirmed_count + summary.failed_count;
  return decided === 0 ? null : (summary.confirmed_count / decided) * 100;
}

/** `98.9%`, or "N/A" when nothing has been decided. */
export function formatSuccessRate(rate: number | null): string {
  return rate === null ? "N/A" : `${rate.toFixed(1)}%`;
}

export function formatVariance(varianceMinor: number | null | undefined): string | null {
  if (varianceMinor == null || !Number.isFinite(varianceMinor)) return null;
  const num = varianceMinor / 100;
  if (num === 0) return "GHS 0.00";
  const absFormatted = Math.abs(num).toFixed(2);
  if (num < 0) return `-GHS ${absFormatted}`;
  return `+GHS ${absFormatted}`;
}

export function parseVariance(val: string | null | undefined): {
  text: string;
  isNegative: boolean;
  isZero: boolean;
  isPositive: boolean;
} | null {
  if (!val) return null;
  const num = parseFloat(val.replace(/[^0-9.-]/g, ""));
  if (isNaN(num)) return null;
  if (num === 0) {
    return { text: "Exact", isNegative: false, isZero: true, isPositive: false };
  }
  const absFormatted = Math.abs(num).toFixed(2);
  if (num < 0) {
    return { text: `-GHS ${absFormatted}`, isNegative: true, isZero: false, isPositive: false };
  }
  return { text: `+GHS ${absFormatted}`, isNegative: false, isZero: false, isPositive: true };
}
