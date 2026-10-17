import { expect, test } from "@playwright/test";

import {
  PasskeyError,
  passkeyErrorReason,
  toCreationOptionsJSON,
  toRequestOptionsJSON,
} from "@/lib/webauthn";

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

test.describe("toRequestOptionsJSON and toCreationOptionsJSON", () => {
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
});
