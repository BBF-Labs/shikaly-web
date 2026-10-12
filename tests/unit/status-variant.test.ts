import { expect, test } from "@playwright/test";

import { statusVariant } from "@/lib/status-variant";

test.describe("statusVariant", () => {
  test("maps positive, negative, pending and inert statuses", () => {
    expect(statusVariant("active")).toBe("success");
    expect(statusVariant("Approved")).toBe("success");
    expect(statusVariant("issued")).toBe("success");
    expect(statusVariant("rejected")).toBe("destructive");
    expect(statusVariant("revoke_requested")).toBe("destructive");
    expect(statusVariant("refused")).toBe("destructive");
    expect(statusVariant("pending")).toBe("warning");
    expect(statusVariant("draft")).toBe("muted");
  });

  test("a negated status doesn't land in the positive bucket it contains", () => {
    expect(statusVariant("inactive")).toBe("destructive");
    expect(statusVariant("unverified")).toBe("warning");
    expect(statusVariant("incomplete")).toBe("warning");
  });

  test("pending and fallback tones are per call", () => {
    expect(statusVariant("proposed", { pending: "violet" })).toBe("violet");
    expect(statusVariant("pending", { pending: "violet" })).toBe("violet");
    expect(statusVariant("something else")).toBe("warning");
    expect(statusVariant("something else", { fallback: "muted" })).toBe("muted");
    expect(statusVariant("open", { fallback: "muted" })).toBe("warning");
  });

  test("a missing status falls back rather than throwing", () => {
    expect(statusVariant(undefined)).toBe("warning");
    expect(statusVariant(null, { fallback: "muted" })).toBe("muted");
  });
});

test.describe("statusVariant on free-text field outcomes", () => {
  test("captured/survey are positive, refused/failed negative, not found needs a look", () => {
    expect(statusVariant("Captured", { fallback: "muted" })).toBe("success");
    expect(statusVariant("Survey completed", { fallback: "muted" })).toBe("success");
    expect(statusVariant("Refused entry", { fallback: "muted" })).toBe("destructive");
    expect(statusVariant("Upload failed", { fallback: "muted" })).toBe("destructive");
    expect(statusVariant("Not found", { fallback: "muted" })).toBe("warning");
    expect(statusVariant("Something else", { fallback: "muted" })).toBe("muted");
  });
});

test.describe("statusVariant on payment intent statuses", () => {
  test("in-flight intents are pending, finished-bad ones negative, cancelled is inert", () => {
    expect(statusVariant("initiated", { fallback: "muted" })).toBe("warning");
    expect(statusVariant("authorizing", { fallback: "muted" })).toBe("warning");
    // Confirmed means the money landed — green, like a confirmed payment.
    expect(statusVariant("confirmed", { fallback: "muted" })).toBe("success");
    expect(statusVariant("failed", { fallback: "muted" })).toBe("destructive");
    expect(statusVariant("expired", { fallback: "muted" })).toBe("destructive");
    expect(statusVariant("cancelled", { fallback: "muted" })).toBe("muted");
  });
});

test.describe("statusVariant on message statuses", () => {
  test("sent is positive, scheduled/sending/queued pending, failed negative, draft/cancelled inert", () => {
    expect(statusVariant("sent")).toBe("success");
    expect(statusVariant("scheduled")).toBe("warning");
    expect(statusVariant("sending", { pending: "violet" })).toBe("violet");
    expect(statusVariant("queued")).toBe("warning");
    expect(statusVariant("failed")).toBe("destructive");
    expect(statusVariant("draft")).toBe("muted");
    expect(statusVariant("cancelled")).toBe("muted");
  });

  test("a word merely containing \"sent\" isn't positive", () => {
    expect(statusVariant("absent")).toBe("warning");
    expect(statusVariant("consented")).toBe("warning");
  });
});

test.describe("statusVariant on bill, obligation and payment statuses", () => {
  test("settled/paid/confirmed money is positive; unpaid/overdue negative; partial needs a look", () => {
    expect(statusVariant("settled")).toBe("success");
    expect(statusVariant("paid")).toBe("success");
    expect(statusVariant("succeeded")).toBe("success");
    expect(statusVariant("reconciled")).toBe("success");
    expect(statusVariant("unpaid")).toBe("destructive");
    expect(statusVariant("overdue")).toBe("destructive");
    expect(statusVariant("partially_paid")).toBe("warning");
    expect(statusVariant("partial")).toBe("warning");
    expect(statusVariant("unallocated")).toBe("warning");
  });
});
