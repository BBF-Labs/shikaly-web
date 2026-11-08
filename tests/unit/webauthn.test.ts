import { expect, test } from "@playwright/test";

import {
  browserSupportsWebAuthn,
  PasskeyError,
  passkeyErrorReason,
  toCreationOptionsJSON,
  toRequestOptionsJSON,
} from "@/lib/webauthn";
import { STORAGE_KEYS } from "@/lib/storage-keys";

test.describe("passkeyErrorReason", () => {
  test("identifies cancelled and aborted prompts", () => {
    expect(passkeyErrorReason({ name: "NotAllowedError" })).toBe("cancelled");
    expect(passkeyErrorReason({ name: "AbortError" })).toBe("cancelled");
    expect(passkeyErrorReason({ code: "ERROR_CEREMONY_ABORTED" })).toBe("cancelled");
  });

  test("identifies already registered credentials", () => {
    expect(passkeyErrorReason({ name: "InvalidStateError" })).toBe("already-registered");
    expect(passkeyErrorReason({ code: "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED" })).toBe(
      "already-registered",
    );
  });

  test("identifies unsupported devices or browsers", () => {
    expect(passkeyErrorReason({ name: "NotSupportedError" })).toBe("unsupported");
    expect(passkeyErrorReason(new Error("WebAuthn is not supported in this environment"))).toBe(
      "unsupported",
    );
  });

  test("identifies security domain mismatch errors", () => {
    expect(passkeyErrorReason({ name: "SecurityError" })).toBe("domain-mismatch");
    expect(passkeyErrorReason({ code: "ERROR_INVALID_RP_ID" })).toBe("domain-mismatch");
    expect(passkeyErrorReason({ code: "ERROR_INVALID_DOMAIN" })).toBe("domain-mismatch");
  });

  test("extracts reason directly from PasskeyError instances", () => {
    const error = new PasskeyError("cancelled");
    expect(passkeyErrorReason(error)).toBe("cancelled");
  });

  test("falls back to failed for unrecognized errors", () => {
    expect(passkeyErrorReason(new Error("Unknown problem"))).toBe("failed");
    expect(passkeyErrorReason(null)).toBe("failed");
    expect(passkeyErrorReason("string error")).toBe("failed");
  });
});

test.describe("resolveSafeRpId and toCreationOptionsJSON", () => {
  test("unwraps options nested inside publicKey property", () => {
    const nested = { publicKey: { challenge: "ch_123", rpId: "shikaly.com" } };
    expect(toRequestOptionsJSON(nested)).toEqual({ challenge: "ch_123", rpId: "shikaly.com" });
    expect(toCreationOptionsJSON(nested)).toEqual({ challenge: "ch_123", rpId: "shikaly.com" });
  });

  test("returns bare options as is when not nested", () => {
    const bare = { challenge: "ch_123", rpId: "shikaly.com" };
    expect(toRequestOptionsJSON(bare)).toEqual(bare);
    expect(toCreationOptionsJSON(bare)).toEqual(bare);
  });

  test("resolves safe RP ID for bflabs.tech and its subdomains", () => {
    const options = {
      challenge: "ch_123",
      rp: { id: "api.bflabs.tech", name: "Shikaly API" },
    };
    const unwrapped = toCreationOptionsJSON(options);
    // In node/playwright test environment without window, preserves server rpId
    expect(unwrapped.rp.id).toBe("api.bflabs.tech");
  });
});

test.describe("webauthn integration configuration", () => {
  test("exports browserSupportsWebAuthn function", () => {
    expect(typeof browserSupportsWebAuthn).toBe("function");
  });

  test("defines passkey nudge snooze storage key", () => {
    expect(STORAGE_KEYS.PASSKEY_NUDGE_SNOOZED_UNTIL).toBe("auth.passkey_nudge_snoozed_until");
  });
});
