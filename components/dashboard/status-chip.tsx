import { cn } from "@/lib/utils";

const TONES = {
  ok: "bg-(--lp-mint,var(--mint)) text-(--lp-mint-ink,var(--ok))",
  warn: "bg-(--lp-ember,#fbefd6) text-(--lp-ember-ink,var(--warn))",
  danger: "bg-(--lp-ember,#fbe1dc) text-(--lp-ember-ink,var(--danger))",
  neutral: "bg-(--lp-raise,var(--bg-2)) text-(--lp-ink,var(--ink-2))",
} as const;

export type TChipTone = keyof typeof TONES;

export function chipClass(tone: TChipTone, extra?: string): string {
  return cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium", TONES[tone], extra);
}

export const TABLE_CLASS =
  "w-full text-left text-[0.9375rem] [&_th]:h-11 [&_th]:px-3 [&_th]:text-sm [&_th]:font-medium [&_th]:text-(--lp-muted,var(--muted)) [&_td]:px-3 [&_td]:py-3.5 [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-(--lp-raise,var(--bg-2))";

export const ICON_TILE =
  "mx-auto mb-3 grid size-14 place-items-center rounded-full bg-(--lp-mint,var(--mint)) text-(--lp-mint-ink,var(--mint-ink)) [&_svg]:size-6";
