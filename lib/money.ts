export const MONEY_PLACEHOLDER = "—";

const MONEY_LOCALE = "en";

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
  return new Intl.NumberFormat(MONEY_LOCALE, {
    style: "currency",
    currency: code,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(minorToMajor(safeMinor(minor), digits));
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
  return new Intl.NumberFormat(MONEY_LOCALE, {
    style: "currency",
    currency: code,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: whole ? 0 : digits,
    maximumFractionDigits: whole ? 0 : digits,
  }).format(value);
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
  const part = new Intl.NumberFormat(MONEY_LOCALE, {
    style: "currency",
    currency: code,
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(0)
    .find((item) => item.type === "currency");
  return part?.value ?? code;
}
