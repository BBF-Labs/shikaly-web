import { expect, test } from "@playwright/test";

import { createAttemptKeys } from "@/lib/idempotency";

function counter() {
  let n = 0;
  return () => `key-${++n}`;
}

test.describe("createAttemptKeys", () => {
  test("reuses the key when the same attempt is retried", () => {
    const keys = createAttemptKeys(counter());
    const payload = { id: "row-1", expected_version: 2 };
    expect(keys.keyFor("approve", payload)).toBe("key-1");
    expect(keys.keyFor("approve", { expected_version: 2, id: "row-1" })).toBe("key-1");
  });

  test("gives a changed payload or another action a new key", () => {
    const keys = createAttemptKeys(counter());
    expect(keys.keyFor("reject", { id: "row-1", rejection_reason: "Wrong number" })).toBe("key-1");
    expect(keys.keyFor("reject", { id: "row-1", rejection_reason: "Not the owner" })).toBe("key-2");
    expect(keys.keyFor("approve", { id: "row-1", rejection_reason: "Wrong number" })).toBe("key-3");
    expect(keys.keyFor("reject", { id: "row-1", rejection_reason: "Wrong number" })).toBe("key-1");
  });

  test("starts afresh once an attempt has settled", () => {
    const keys = createAttemptKeys(counter());
    const payload = { id: "row-1", expected_version: 1 };
    expect(keys.keyFor("confirm", payload)).toBe("key-1");
    keys.settle("confirm", payload);
    expect(keys.keyFor("confirm", payload)).toBe("key-2");
  });

  test("ignores undefined fields when matching an attempt", () => {
    const keys = createAttemptKeys(counter());
    expect(keys.keyFor("propose", { id: "a", evidence_reference: undefined })).toBe("key-1");
    expect(keys.keyFor("propose", { id: "a" })).toBe("key-1");
  });
});
