/** Surfaces shared by the payouts screens, matching the dashboard home's cards. */
export const COMPLIANCE_STYLES = {
  CARD: "rounded-[1.75rem] bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-7",
  CARD_TITLE: "font-display text-xl font-extrabold tracking-tight text-charcoal sm:text-2xl",
  PAGE_TITLE:
    "font-display text-[1.75rem] leading-tight font-extrabold tracking-tight text-balance text-charcoal sm:text-4xl",
  /** A selectable tile in a radio group (registration type, payout method). */
  CHOICE:
    "pressable flex items-start gap-3 rounded-2xl bg-white p-3.5 text-left ring-1 outline-none focus-visible:ring-2 focus-visible:ring-ember",
  CHOICE_ACTIVE: "ring-2 ring-ember",
  CHOICE_IDLE: "ring-charcoal/10 hover:ring-charcoal/25",
  /** A quiet text action ("Save and finish later", "Edit"). */
  TEXT_ACTION:
    "pressable inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-ember outline-none hover:text-ember-hover focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-60",
} as const;
