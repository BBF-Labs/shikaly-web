import type {
  IComplianceStatus,
  IReviewNote,
  IVerificationEvent,
  TComplianceStep,
  TPaymentChannel,
  TVerificationStatus,
} from "@/interface";

const DEFAULT_CHANNELS: Record<TPaymentChannel, boolean> = {
  cash: true,
  manual_momo: true,
  card: false,
  automated_momo: false,
  bank_settlement: false,
};

const DEFAULT_STEPS: Record<TComplianceStep, boolean> = {
  business_registration: false,
  tax: false,
  settlement_account: false,
};

const COMPLIANCE_STEP_KEYS = Object.keys(DEFAULT_STEPS) as TComplianceStep[];

const STATUS_ALIASES: Record<string, TVerificationStatus> = {
  not_started: "not_started",
  in_progress: "in_progress",
  submitted: "submitted",
  under_review: "under_review",
  needs_changes: "needs_changes",
  approved: "approved",
  verified: "approved",
  in_review: "under_review",
  rejected: "needs_changes",
};

export function normalizeVerificationStatus(status: string | null | undefined): TVerificationStatus {
  return STATUS_ALIASES[status ?? ""] ?? "not_started";
}

export function normalizeVerificationTimeline(
  events: (Partial<Omit<IVerificationEvent, "status">> & { status?: string })[] | null | undefined,
): IVerificationEvent[] {
  return (events ?? [])
    .filter((event): event is Partial<IVerificationEvent> & { status: string; at: string } =>
      Boolean(event.status && event.at),
    )
    .map((event) => ({
      status: normalizeVerificationStatus(event.status),
      at: event.at,
      note: event.note ?? null,
    }));
}

function normalizeReviewNotes(notes: unknown): IReviewNote[] {
  if (!Array.isArray(notes)) return [];
  return notes.flatMap((note): IReviewNote[] => {
    if (typeof note === "string") return note ? [{ step: null, field: null, message: note }] : [];
    if (typeof note !== "object" || note === null) return [];
    const record = note as Partial<IReviewNote>;
    if (!record.message) return [];
    const step = COMPLIANCE_STEP_KEYS.includes(record.step as TComplianceStep) ? (record.step as TComplianceStep) : null;
    return [{ step, field: record.field ?? null, message: record.message }];
  });
}

export function normalizeComplianceStatus(
  raw: (Omit<Partial<IComplianceStatus>, "status" | "review_notes" | "timeline"> & {
    status?: string;
    review_notes?: unknown;
    timeline?: (Partial<Omit<IVerificationEvent, "status">> & { status?: string })[];
    can_accept_live_payments?: boolean;
  }) | undefined,
): IComplianceStatus {
  if (!raw) {
    return {
      status: "not_started",
      steps: DEFAULT_STEPS,
      business_registration: null,
      tax: null,
      settlement_account: null,
      channels: DEFAULT_CHANNELS,
      review_notes: [],
      timeline: [],
      submitted_at: null,
      decided_at: null,
    };
  }

  const status = normalizeVerificationStatus(raw.status);
  const isApproved = status === "approved";
  const steps = { ...DEFAULT_STEPS };
  for (const key of COMPLIANCE_STEP_KEYS) steps[key] = Boolean(raw.steps?.[key]);

  return {
    ...raw,
    status,
    steps,
    business_registration: raw.business_registration ?? null,
    tax: raw.tax ?? null,
    settlement_account: raw.settlement_account ?? null,
    channels: {
      cash: true,
      manual_momo: true,
      card: isApproved || Boolean(raw.can_accept_live_payments || raw.channels?.card),
      automated_momo: isApproved || Boolean(raw.can_accept_live_payments || raw.channels?.automated_momo),
      bank_settlement: isApproved || Boolean(raw.can_accept_live_payments || raw.channels?.bank_settlement),
      ...(raw.channels ?? {}),
    },
    review_notes: normalizeReviewNotes(raw.review_notes),
    timeline: normalizeVerificationTimeline(raw.timeline),
    submitted_at: raw.submitted_at ?? null,
    decided_at: raw.decided_at ?? null,
  };
}
