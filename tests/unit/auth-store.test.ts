import { expect, test } from "@playwright/test";

import { useAuthStore } from "@/lib/auth-store";
import { getItem } from "@/lib/local-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { FakeLocalStorage } from "@/tests/unit/support/fake-browser-globals";

test.beforeEach(() => {
  const fakeLocalStorage = new FakeLocalStorage();
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis as unknown as { localStorage: unknown }).localStorage =
    fakeLocalStorage;

  useAuthStore.setState({
    accessToken: null,
    isAuthenticated: false,
    mfaTicket: null,
    mfaAvailableFactors: null,
  });
});

test.afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test.describe("useAuthStore", () => {
  test("starts signed out with no pending MFA ticket", () => {
    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.mfaTicket).toBeNull();
    expect(state.mfaAvailableFactors).toBeNull();
  });

  test("setTokens sets accessToken and isAuthenticated, and syncs to localStorage", () => {
    useAuthStore.getState().setTokens({
      access_token: "test_access_token_123",
      refresh_token: "test_refresh_token_456",
    });

    const state = useAuthStore.getState();
    expect(state.accessToken).toBe("test_access_token_123");
    expect(state.isAuthenticated).toBe(true);

    expect(getItem<string>(STORAGE_KEYS.ACCESS_TOKEN)).toBe("test_access_token_123");
    expect(getItem<string>(STORAGE_KEYS.REFRESH_TOKEN)).toBe("test_refresh_token_456");
  });

  test("setMfaTicket stores mfa ticket and available factors", () => {
    useAuthStore.getState().setMfaTicket("mfa_challenge_ticket_789", ["totp", "passkey"]);

    const state = useAuthStore.getState();
    expect(state.mfaTicket).toBe("mfa_challenge_ticket_789");
    expect(state.mfaAvailableFactors).toEqual(["totp", "passkey"]);

    const stored = getItem<{ mfaTicket: string; mfaAvailableFactors: string[] }>(
      STORAGE_KEYS.MFA_STATE,
    );
    expect(stored?.mfaTicket).toBe("mfa_challenge_ticket_789");
    expect(stored?.mfaAvailableFactors).toEqual(["totp", "passkey"]);
  });

  test("clearAuth resets in-memory state and removes tokens from storage", () => {
    useAuthStore.getState().setTokens({ access_token: "tok" });
    useAuthStore.getState().setMfaTicket("ticket");

    useAuthStore.getState().clearAuth();

    const state = useAuthStore.getState();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.mfaTicket).toBeNull();

    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBeNull();
    expect(getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
    expect(getItem(STORAGE_KEYS.MFA_STATE)).toBeNull();
  });
});
