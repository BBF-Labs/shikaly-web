export const MONEY_PLACEHOLDER = "—";

const MONEY_LOCALE = "en";

const SYMBOL_OVERRIDES: Record<string, string> = { GHS: "₵" };

function formatWithSymbol(code: string, value: number, minFraction: number, maxFraction: number): string {
  const parts = new Intl.NumberFormat(MONEY_LOCALE, {
    style: "currency",
    currency: code,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: minFraction,
    maximumFractionDigits: maxFraction,
  }).formatToParts(value);
  return parts.map((part) => (part.type === "currency" ? (SYMBOL_OVERRIDES[code] ?? part.value) : part.value)).join("");
}

function isUsableCurrency(currency: string | null | undefined): currency is string {
  return typeof currency === "string" && /^[A-Za-z]{3}$/.test(currency.trim());
}

function safeMinor(minor: number | null | undefined): number {
  return typeof minor === "number" && Number.isFinite(minor) ? minor : 0;
}

export function currencyExponent(currency: string | null | undefined): number {
  if (!isUsableCurrency(currency)) return 2;
  try {
    return new Intl.NumberFormat(MONEY_LOCALE, { style: "currency", currency: currency.trim().toUpperCase() })
      .resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

function resolveExponent(currency: string, exponent?: number): number {
  return typeof exponent === "number" && Number.isInteger(exponent) && exponent >= 0
    ? exponent
    : currencyExponent(currency);
}

export function minorToMajor(minor: number, exponent: number): number {
  return safeMinor(minor) / 10 ** exponent;
}

export function majorToMinor(major: number, exponent: number): number {
  return Math.round(major * 10 ** exponent);
}

export function formatMoney(
  minor: number | null | undefined,
  currency: string | null | undefined,
  exponent?: number,
): string {
  if (!isUsableCurrency(currency)) return MONEY_PLACEHOLDER;
  const code = currency.trim().toUpperCase();
  const digits = resolveExponent(code, exponent);
  return formatWithSymbol(code, minorToMajor(safeMinor(minor), digits), digits, digits);
}

export function formatMoneyCompact(
  minor: number | null | undefined,
  currency: string | null | undefined,
  exponent?: number,
): string {
  if (!isUsableCurrency(currency)) return MONEY_PLACEHOLDER;
  const code = currency.trim().toUpperCase();
  const digits = resolveExponent(code, exponent);
  const value = minorToMajor(safeMinor(minor), digits);
  const whole = Number.isInteger(value);
  return formatWithSymbol(code, value, whole ? 0 : digits, whole ? 0 : digits);
}

const SHORT_STEPS = [
  { from: 1_000_000_000, suffix: "B" },
  { from: 1_000_000, suffix: "M" },
  { from: 1_000, suffix: "k" },
] as const;

/** ₵250.50 stays whole; ₵1,240 becomes ₵1.2k, ₵1,400,000 becomes ₵1.4M. One decimal, no trailing zero. */
export function formatMoneyShort(
  minor: number | null | undefined,
  currency: string | null | undefined,
  exponent?: number,
): string {
  if (!isUsableCurrency(currency)) return MONEY_PLACEHOLDER;
  const code = currency.trim().toUpperCase();
  const digits = resolveExponent(code, exponent);
  const value = minorToMajor(safeMinor(minor), digits);
  const abs = Math.abs(value);
  const step = SHORT_STEPS.find((item) => abs >= item.from);
  if (!step) return formatWithSymbol(code, value, Number.isInteger(value) ? 0 : Math.min(digits, 2), Math.min(digits, 2));
  const scaled = Math.floor((abs / step.from) * 10) / 10;
  const text = `${scaled.toFixed(1).replace(/\.0$/, "")}${step.suffix}`;
  const symbol = formatWithSymbol(code, 0, 0, 0).replace(/[\d\s.,]/g, "");
  return `${value < 0 ? "-" : ""}${symbol}${text}`;
}

export function formatMoneyAmount(
  minor: number | null | undefined,
  currency: string | null | undefined,
  exponent?: number,
): string {
  const digits = isUsableCurrency(currency) ? resolveExponent(currency.trim().toUpperCase(), exponent) : 2;
  return new Intl.NumberFormat(MONEY_LOCALE, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(minorToMajor(safeMinor(minor), digits));
}

export function formatSignedMoney(
  minor: number | null | undefined,
  currency: string | null | undefined,
  exponent?: number,
): string {
  const value = safeMinor(minor);
  if (value === 0) return formatMoney(0, currency, exponent);
  const text = formatMoney(Math.abs(value), currency, exponent);
  return value < 0 ? `-${text}` : `+${text}`;
}

export function parseMoney(
  text: string,
  currency: string | null | undefined,
  exponent?: number,
): number | null {
  if (!isUsableCurrency(currency)) return null;
  const digits = resolveExponent(currency.trim().toUpperCase(), exponent);
  const trimmed = text.trim();
  const pattern = new RegExp(`^\\d+(\\.\\d{0,${digits}})?$`);
  if (digits === 0 ? !/^\d+$/.test(trimmed) : !pattern.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.split(".");
  const minor = Number(`${whole}${fraction.padEnd(digits, "0")}`);
  return minor > 0 && Number.isSafeInteger(minor) ? minor : null;
}

export function currencySymbol(currency: string | null | undefined): string {
  if (!isUsableCurrency(currency)) return "";
  const code = currency.trim().toUpperCase();
  return formatWithSymbol(code, 0, 0, 0).replace(/[\d\s.,]/g, "") || code;
}
