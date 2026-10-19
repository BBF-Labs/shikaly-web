/** Surfaces shared by the payouts screens, matching the dashboard home's cards. */
export const COMPLIANCE_STYLES = {
  CARD: "rounded-[16px] border-[1.5px] border-border bg-card text-card-foreground p-5 shadow-xs transition-all duration-150 hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:bg-card dark:border-border dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)] sm:p-7",
  CARD_TITLE: "font-heading text-xl font-extrabold tracking-tight text-charcoal dark:text-foreground sm:text-2xl",
  PAGE_TITLE:
    "font-heading text-[1.75rem] leading-tight font-extrabold tracking-tight text-balance text-charcoal dark:text-foreground sm:text-4xl",
  /** A selectable tile in a radio group (registration type, payout method). */
  CHOICE:
    "pressable flex items-start gap-3 rounded-2xl bg-white p-3.5 text-left ring-1 outline-none focus-visible:ring-2 focus-visible:ring-ember",
  CHOICE_ACTIVE: "ring-2 ring-ember",
  CHOICE_IDLE: "ring-charcoal/10 hover:ring-charcoal/25",
  /** A quiet text action ("Save and finish later", "Edit"). */
  TEXT_ACTION:
    "pressable inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-ember outline-none hover:text-ember-hover focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-60",
} as const;
