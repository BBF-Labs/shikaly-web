import type { ICashCountLine } from "@/interface";
import { CEDI_CODE } from "@/lib/utils";

/**
 * Cash handling at the till: the Ghana cedi denominations a drawer is counted in, the count's
 * totals, how a cash-up's variance reads, and the typed-amount entry the float keypad uses.
 * Everything is integer pesewas; nothing here ever does float maths on money.
 */

export type TDenominationKind = ICashCountLine["kind"];

export interface IDenomination {
  /** Unique even where a note and a coin share a value (GH₵2, GH₵1). */
  id: string;
  kind: TDenominationKind;
  value_minor: number;
}

const NOTE_VALUES_MINOR = [20000, 10000, 5000, 2000, 1000, 500, 200, 100] as const;
const COIN_VALUES_MINOR = [200, 100, 50, 20, 10] as const;

/** Every denomination a drawer holds, notes then coins, largest first. */
export const GHS_DENOMINATIONS: readonly IDenomination[] = [
  ...NOTE_VALUES_MINOR.map((value_minor) => ({ id: `note-${value_minor}`, kind: "note" as const, value_minor })),
  ...COIN_VALUES_MINOR.map((value_minor) => ({ id: `coin-${value_minor}`, kind: "coin" as const, value_minor })),
];

/** "GHS 200" for a note or a cedi coin, "50p" for a pesewa coin. */
export function denominationLabel(valueMinor: number): string {
  return valueMinor >= 100 ? `${CEDI_CODE} ${valueMinor / 100}` : `${valueMinor}p`;
}

/** How many of each denomination were counted, by denomination id. */
export type TCashCount = Record<string, number>;

/** The most of one denomination a count accepts — far beyond any drawer, but stops a runaway key. */
export const MAX_DENOMINATION_QUANTITY = 9999;

/** A quantity as a whole number between 0 and `MAX_DENOMINATION_QUANTITY`. */
export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 0;
  return Math.min(MAX_DENOMINATION_QUANTITY, Math.max(0, Math.trunc(quantity)));
}

/** One denomination's line total. */
export function lineTotalMinor(denomination: IDenomination, quantity: number): number {
  return denomination.value_minor * clampQuantity(quantity);
}

/** The whole count, in pesewas. Unknown ids are ignored. */
export function countTotalMinor(count: TCashCount, denominations: readonly IDenomination[] = GHS_DENOMINATIONS): number {
  return denominations.reduce((sum, denomination) => sum + lineTotalMinor(denomination, count[denomination.id] ?? 0), 0);
}

/** The count as the lines `POST /v1/shifts/cash-up` takes: counted denominations only, largest first. */
export function toCashCountLines(
  count: TCashCount,
  denominations: readonly IDenomination[] = GHS_DENOMINATIONS,
): ICashCountLine[] {
  return denominations
    .map((denomination) => ({
      denomination: denomination.id,
      kind: denomination.kind,
      value_minor: denomination.value_minor,
      quantity: clampQuantity(count[denomination.id] ?? 0),
    }))
    .filter((line) => line.quantity > 0);
}

export type TVariance = "balanced" | "over" | "short";

/** A cash-up's difference (`counted - expected`) as balanced, over or short. */
export function classifyVariance(differenceMinor: number): TVariance {
  if (differenceMinor > 0) return "over";
  if (differenceMinor < 0) return "short";
  return "balanced";
}

/** The most a typed cash amount may hold before the decimal point (GH₵ 9,999,999). */
const MAX_WHOLE_DIGITS = 7;
const MAX_DECIMALS = 2;

/** A keypad key for a typed amount: a digit, the decimal point, or backspace. */
export type TAmountKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "." | "backspace";

/**
 * The typed amount after one key, as the cashier sees it ("150.5"). Keys that would make it
 * invalid (a second point, a third decimal, an eighth whole digit) are ignored; a leading zero is
 * replaced rather than kept ("0" then "5" is "5").
 */
export function applyAmountKey(entry: string, key: TAmountKey): string {
  if (key === "backspace") return entry.slice(0, -1);
  const [whole, decimals] = entry.split(".");
  if (key === ".") {
    if (decimals !== undefined) return entry;
    return entry === "" ? "0." : `${entry}.`;
  }
  if (decimals !== undefined) {
    return decimals.length >= MAX_DECIMALS ? entry : `${entry}${key}`;
  }
  if (whole === "0") return key;
  return whole.length >= MAX_WHOLE_DIGITS ? entry : `${entry}${key}`;
}

/** A typed amount in pesewas: "" is 0, "150.5" is 15050. */
export function amountEntryToMinor(entry: string): number {
  if (entry === "" || entry === ".") return 0;
  const [whole, decimals = ""] = entry.split(".");
  const wholeMinor = Number(whole || "0") * 100;
  const decimalMinor = Number(decimals.padEnd(MAX_DECIMALS, "0").slice(0, MAX_DECIMALS));
  return wholeMinor + decimalMinor;
}

/** Pesewas back to a typed amount, without trailing zero decimals: 15050 is "150.5", 20000 is "200". */
export function minorToAmountEntry(amountMinor: number): string {
  if (amountMinor <= 0) return "";
  const whole = Math.floor(amountMinor / 100);
  const pesewas = amountMinor % 100;
  if (pesewas === 0) return String(whole);
  return `${whole}.${String(pesewas).padStart(2, "0").replace(/0$/, "")}`;
}

/** The most a typed amount may reach, in pesewas. */
export const MAX_AMOUNT_MINOR = (10 ** MAX_WHOLE_DIGITS - 1) * 100 + 99;

/** Adds a quick-amount chip (GH₵ 50, 100, …) to the typed amount, capped at `MAX_AMOUNT_MINOR`. */
export function addToAmountEntry(entry: string, addMinor: number): string {
  return minorToAmountEntry(Math.min(MAX_AMOUNT_MINOR, amountEntryToMinor(entry) + addMinor));
}
