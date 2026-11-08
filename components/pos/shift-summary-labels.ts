import type { TTenderMethod } from "@/interface";
import type { TVariance } from "@/lib";

/** How each tender is named on the summary screen and the slip. */
export const TENDER_LABELS: Record<TTenderMethod, string> = {
  cash: "Cash",
  momo: "Mobile Money",
  card: "Card",
};

/** The variance word printed on the slip. */
export const VARIANCE_SLIP_LABELS: Record<TVariance, string> = {
  balanced: "balanced",
  over: "over",
  short: "short",
};
