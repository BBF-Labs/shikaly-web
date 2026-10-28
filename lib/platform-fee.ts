import { formatMoney } from "./money";

export const MAX_PLATFORM_FEE_PERCENT = 30;

const BASIS_POINTS = 10_000;
const EXAMPLE_SALE_MAJOR = 100;

export function platformFeeMinor(baseMinor: number, feeBp: number): number {
  return Math.round((baseMinor * feeBp) / BASIS_POINTS);
}

export function formatFeePercent(feeBp: number): string {
  const percent = feeBp / 100;
  return `${Number.isInteger(percent) ? percent : percent.toFixed(2).replace(/0+$/, "")}%`;
}

export interface IFeeExample {
  saleLabel: string;
  headline: string;
  detail: string;
}

export function describeFeeExample(customerPays: boolean, feeBp: number, currency: string, exponent = 2): IFeeExample {
  const saleMinor = EXAMPLE_SALE_MAJOR * 10 ** exponent;
  const feeMinor = platformFeeMinor(saleMinor, feeBp);
  const money = (minor: number) => formatMoney(minor, currency, exponent);
  const saleLabel = money(saleMinor);
  if (customerPays) {
    return {
      saleLabel,
      headline: `A ${saleLabel} sale costs the customer ${money(saleMinor + feeMinor)}`,
      detail: `You receive ${money(saleMinor)}.`,
    };
  }
  return {
    saleLabel,
    headline: "The fee comes out of your payout",
    detail: `On a ${saleLabel} sale you receive ${money(saleMinor - feeMinor)}.`,
  };
}

export type TFeeInputResult = { ok: true; basisPoints: number | null } | { ok: false; message: string };

export function parseFeePercentInput(text: string): TFeeInputResult {
  const trimmed = text.trim().replace(/%$/, "").trim();
  if (trimmed === "") return { ok: true, basisPoints: null };
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return { ok: false, message: "Enter a percentage like 5 or 2.5." };
  const percent = Number(trimmed);
  if (percent > MAX_PLATFORM_FEE_PERCENT) return { ok: false, message: `The fee can be at most ${MAX_PLATFORM_FEE_PERCENT}%.` };
  return { ok: true, basisPoints: Math.round(percent * 100) };
}

export function feeLineLabel(feeBp: number | null | undefined): string {
  return feeBp && feeBp > 0 ? `Service fee (${formatFeePercent(feeBp)})` : "Service fee";
}

export function canChooseFeeBearer(role: string | null | undefined): boolean {
  return role === "owner" || role === "business_administrator";
}

export function describeFeeBearerNote(customerPays: boolean, feeBp: number): string {
  const rate = formatFeePercent(feeBp);
  return customerPays
    ? `Customers pay the ${rate} platform fee on top of their total, so you receive the full sale amount.`
    : `The ${rate} platform fee comes out of each card and MoMo payout. You can pass it on to customers in Settings.`;
}
