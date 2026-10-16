import type { IReviewNote, TComplianceStep } from "@/interface";

/** A stable empty list, so a step's "notes changed" effect doesn't fire on every render. */
export const NO_NOTES: IReviewNote[] = [];

/** What a step's save should do next: open the following step, or leave the wizard. */
export type TStepIntent = "next" | "exit";

/**
 * Field messages for one step from a 422's `field_errors` (keys like `tax.tin` or
 * `directors.0.phone`) and a reviewer's notes (`field: "tin"`), keyed by the backend's field path
 * within the step. The step maps them onto its own form fields.
 */
export function stepFieldMessages(
  step: TComplianceStep,
  serverErrors: Record<string, string[]> | undefined,
  notes: IReviewNote[] = [],
): Record<string, string> {
  const messages: Record<string, string> = {};
  for (const note of notes) {
    if (note.step === step && note.field) messages[note.field] = note.message;
  }
  for (const [key, list] of Object.entries(serverErrors ?? {})) {
    const prefix = `${step}.`;
    const field = key.startsWith(prefix) ? key.slice(prefix.length) : step === "settlement_account" ? key : null;
    if (field && list[0]) messages[field] = list[0];
  }
  return messages;
}

/** The wizard's steps in order: the four sections, then the review. Also the `?step=` values. */
export const VERIFY_STEP_IDS = [
  "business_registration",
  "tax",
  "directors",
  "settlement_account",
  "review",
] as const satisfies readonly (TComplianceStep | "review")[];

export type TVerifyStep = (typeof VERIFY_STEP_IDS)[number];

/** The four sections the owner fills in, in order. */
export const COMPLIANCE_SECTIONS: TComplianceStep[] = ["business_registration", "tax", "directors", "settlement_account"];

/** What each step is called on screen. */
export const VERIFY_STEP_COPY: Record<TVerifyStep, { label: string; description: string }> = {
  business_registration: { label: "Business registration", description: "RGD number and certificate" },
  tax: { label: "Tax", description: "GRA TIN and VAT" },
  directors: { label: "Directors & owners", description: "Names and Ghana Cards" },
  settlement_account: { label: "Settlement account", description: "Where payouts land" },
  review: { label: "Review & submit", description: "Check and send" },
};
