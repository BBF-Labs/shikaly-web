/**
 * Canonical semantic tones used across timeline dots, indicators, badges, and status cards.
 */
export const SEMANTIC_TONES = ["info", "success", "danger", "warning"] as const;

export type SemanticTone = (typeof SEMANTIC_TONES)[number];

/** Shorthand alias for semantic tone. */
export type Tone = SemanticTone;

/**
 * Reusable Tailwind background classes for indicator dots and status rings.
 */
export const TONE_DOT_CLASSES: Record<SemanticTone, string> = {
  info: "bg-primary",
  success: "bg-emerald-500",
  danger: "bg-destructive",
  warning: "bg-amber-500",
};

/**
 * Mapping from semantic tone to shadcn Badge variant.
 */
export const TONE_TO_BADGE_VARIANT: Record<
  SemanticTone,
  "info" | "success" | "destructive" | "warning"
> = {
  info: "info",
  success: "success",
  danger: "destructive",
  warning: "warning",
};
