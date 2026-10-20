import { expect, test } from "@playwright/test";

import {
  COMPLIANCE_SECTIONS,
  reviewNoteSectionLabel,
} from "@/components/compliance/compliance-steps";
import {
  normalizeComplianceStatus,
  normalizeVerificationStatus,
  normalizeVerificationTimeline,
} from "@/lib";

test.describe("compliance status normalizer", () => {
  test("maps backend statuses to the web's", () => {
    expect(normalizeVerificationStatus("verified")).toBe("approved");
    expect(normalizeVerificationStatus("in_review")).toBe("under_review");
    expect(normalizeVerificationStatus("rejected")).toBe("needs_changes");
    expect(normalizeVerificationStatus("submitted")).toBe("submitted");
    expect(normalizeVerificationStatus("something_else")).toBe("not_started");
    expect(normalizeVerificationStatus(undefined)).toBe("not_started");
  });

  test("maps timeline statuses, keeps order and drops incomplete events", () => {
    const timeline = normalizeVerificationTimeline([
      { status: "submitted", at: "2026-10-01T10:00:00Z", note: null },
      { status: "in_review", at: "2026-10-01T11:00:00Z", note: "Looking now" },
      { status: "rejected", at: "2026-10-02T09:00:00Z", note: "Certificate is blurry" },
      { status: "verified" },
    ]);
    expect(timeline.map((event) => event.status)).toEqual(["submitted", "under_review", "needs_changes"]);
    expect(timeline[1].note).toBe("Looking now");
    expect(timeline[0].note).toBeNull();
  });

  test("normalizes a whole record without directors and tolerates plain-text review notes", () => {
    const record = normalizeComplianceStatus({
      status: "rejected",
      steps: { business_registration: true, tax: true, settlement_account: false },
      review_notes: ["Please re-upload the certificate", { step: "tax", field: "tin", message: "TIN does not match" }],
      timeline: [{ status: "submitted", at: "2026-10-01T10:00:00Z", note: null }],
    });
    expect(record.status).toBe("needs_changes");
    expect(Object.keys(record.steps)).toEqual(COMPLIANCE_SECTIONS);
    expect(record.review_notes).toEqual([
      { step: null, field: null, message: "Please re-upload the certificate" },
      { step: "tax", field: "tin", message: "TIN does not match" },
    ]);
    expect(reviewNoteSectionLabel(record.review_notes[0])).toBe("");
    expect(reviewNoteSectionLabel(record.review_notes[1])).toBe("Tax");
    expect("directors" in record).toBe(false);
  });

  test("approved status switches on live channels and a missing record is not started", () => {
    expect(normalizeComplianceStatus({ status: "verified" }).channels.card).toBe(true);
    const empty = normalizeComplianceStatus(undefined);
    expect(empty.status).toBe("not_started");
    expect(empty.timeline).toEqual([]);
  });
});
