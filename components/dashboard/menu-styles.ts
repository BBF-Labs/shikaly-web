/** The dashboard's dropdowns: a flat cream card with pill-shaped rows. */
export const MENU_STYLES = {
  CONTENT:
    "min-w-64 max-w-[calc(100vw-2rem)] rounded-[1.25rem] border-0 bg-(--lp-bg) p-2 font-body text-(--lp-ink) shadow-[0_16px_40px_rgb(20_21_20/0.16)]",
  ITEM: "min-h-11 gap-3 rounded-full px-4 py-2 text-[0.9375rem] text-(--lp-ink) data-[highlighted]:bg-(--lp-surface)",
  LABEL: "px-4 pt-2 pb-1.5 text-sm text-(--lp-muted)",
} as const;
