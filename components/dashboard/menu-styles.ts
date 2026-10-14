/**
 * The account screens' light popup for the dashboard's dropdowns, replacing the shadcn surface
 * (which follows the app's dark theme).
 */
export const MENU_STYLES = {
  CONTENT:
    "min-w-64 max-w-[calc(100vw-2rem)] rounded-2xl border-none bg-white p-1.5 font-body text-charcoal shadow-[0_12px_32px_rgb(29_30_27/0.12)] ring-1 ring-charcoal/5",
  ITEM: "gap-3 rounded-xl px-3 py-2.5 text-sm text-charcoal data-[highlighted]:bg-sand",
  LABEL: "px-3 pt-2 pb-1.5 text-xs font-semibold tracking-wide text-stone uppercase",
} as const;
