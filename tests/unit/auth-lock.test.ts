import { expect, test } from "@playwright/test";

import { selectSignedIn, selectTillLocked, useAuthStore } from "@/lib/auth-store";

test.describe("till lock flag", () => {
  test.beforeEach(() => {
    useAuthStore.getState().setTokens({ access_token: "token" });
  });

  test.afterEach(() => {
    useAuthStore.getState().clearAuth();
  });

  test("lock keeps the session but marks it locked", () => {
    useAuthStore.getState().lock();

    expect(useAuthStore.getState().locked).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  test("signing in again clears the lock", () => {
    useAuthStore.getState().lock();
    useAuthStore.getState().setTokens({ access_token: "next" });

    expect(useAuthStore.getState().locked).toBe(false);
  });

  test("signing out clears the lock", () => {
    useAuthStore.getState().lock();
    useAuthStore.getState().clearAuth();

    expect(useAuthStore.getState().locked).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});

test.describe("selectSignedIn", () => {
  test.afterEach(() => {
    useAuthStore.getState().clearAuth();
  });

  test("a locked till counts as signed out", () => {
    useAuthStore.getState().setTokens({ access_token: "token" });
    expect(selectSignedIn(useAuthStore.getState())).toBe(true);
    expect(selectTillLocked(useAuthStore.getState())).toBe(false);

    useAuthStore.getState().lock();

    expect(selectSignedIn(useAuthStore.getState())).toBe(false);
    expect(selectTillLocked(useAuthStore.getState())).toBe(true);
  });

  test("no session is neither signed in nor locked", () => {
    expect(selectSignedIn(useAuthStore.getState())).toBe(false);
    expect(selectTillLocked(useAuthStore.getState())).toBe(false);
  });
});
