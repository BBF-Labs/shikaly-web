import { expect, test } from "@playwright/test";

import { getItem } from "@/lib/local-storage";
import { SCOPE_ALL_VALUE, useScopeStore } from "@/lib/scope-store";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { FakeLocalStorage } from "@/tests/unit/support/fake-browser-globals";

test.beforeEach(() => {
  const fakeLocalStorage = new FakeLocalStorage();
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis as unknown as { localStorage: unknown }).localStorage =
    fakeLocalStorage;

  useScopeStore.setState({
    businessId: "",
    branchId: "",
  });
});

test.afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test.describe("useScopeStore", () => {
  test("starts with empty strings when nothing is stored", () => {
    const state = useScopeStore.getState();
    expect(state.businessId).toBe("");
    expect(state.branchId).toBe("");
  });

  test("setBusinessId sets businessId, defaults branchId to SCOPE_ALL_VALUE, and persists to storage", () => {
    useScopeStore.getState().setBusinessId("biz-123");

    const state = useScopeStore.getState();
    expect(state.businessId).toBe("biz-123");
    expect(state.branchId).toBe(SCOPE_ALL_VALUE);

    const stored = getItem<{ businessId: string; branchId: string }>(
      STORAGE_KEYS.SCOPE_STATE,
    );
    expect(stored).toEqual({ businessId: "biz-123", branchId: SCOPE_ALL_VALUE });
  });

  test("setBranchId updates branchId while keeping current businessId", () => {
    useScopeStore.getState().setBusinessId("biz-123");
    useScopeStore.getState().setBranchId("branch-osu-9");

    const state = useScopeStore.getState();
    expect(state.businessId).toBe("biz-123");
    expect(state.branchId).toBe("branch-osu-9");

    const stored = getItem<{ businessId: string; branchId: string }>(
      STORAGE_KEYS.SCOPE_STATE,
    );
    expect(stored).toEqual({ businessId: "biz-123", branchId: "branch-osu-9" });
  });

  test("resetScope clears state and persists empty scope", () => {
    useScopeStore.getState().setBusinessId("biz-123");
    useScopeStore.getState().resetScope();

    const state = useScopeStore.getState();
    expect(state.businessId).toBe("");
    expect(state.branchId).toBe("");

    const stored = getItem<{ businessId: string; branchId: string }>(
      STORAGE_KEYS.SCOPE_STATE,
    );
    expect(stored).toEqual({ businessId: "", branchId: "" });
  });
});
