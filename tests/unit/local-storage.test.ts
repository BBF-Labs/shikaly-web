import { expect, test } from "@playwright/test";

import { getItem, removeItem, setItem } from "@/lib/local-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { FakeLocalStorage } from "@/tests/unit/support/fake-browser-globals";

// `lib/local-storage.ts` gates every read/write behind `typeof window !== "undefined"`, so the
// plain-Node unit runner (no DOM) needs a fake `window`/`localStorage` before calling it.
test.beforeEach(() => {
  const fakeLocalStorage = new FakeLocalStorage();
  (globalThis as unknown as { window: unknown }).window = globalThis;
  (globalThis as unknown as { localStorage: unknown }).localStorage =
    fakeLocalStorage;
});

test.afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

function readRoot(): unknown {
  const raw = localStorage.getItem("shikaly");
  return raw === null ? null : JSON.parse(raw);
}

test.describe("getItem/setItem/removeItem", () => {
  test("round-trips a string value", () => {
    setItem("group.key-1", "value-1");
    expect(getItem<string>("group.key-1")).toBe("value-1");

    removeItem("group.key-1");
    expect(getItem<string>("group.key-1")).toBeNull();
  });

  test("round-trips an object value", () => {
    setItem("group.key-2", { a: 1, b: ["x", "y"] });
    expect(getItem<{ a: number; b: string[] }>("group.key-2")).toEqual({
      a: 1,
      b: ["x", "y"],
    });
  });

  test("reports null when nothing is stored", () => {
    expect(getItem("group.missing-key")).toBeNull();
    expect(getItem("missing-group.missing-key")).toBeNull();
  });

  test("reports null instead of throwing on malformed stored JSON", () => {
    // Bypass setItem to write something that isn't valid JSON, simulating
    // corrupted or hand-edited storage.
    localStorage.setItem("shikaly", "{not valid json");
    expect(getItem("auth.access_token")).toBeNull();
  });

  test("replaces a malformed or non-object entry on the next write", () => {
    localStorage.setItem("shikaly", "{not valid json");
    setItem("auth.access_token", "token-1");
    expect(readRoot()).toEqual({ auth: { access_token: "token-1" } });

    localStorage.setItem("shikaly", JSON.stringify(["not", "an", "object"]));
    setItem("auth.access_token", "token-2");
    expect(readRoot()).toEqual({ auth: { access_token: "token-2" } });
  });

  test("rejects an empty or prototype-polluting path", () => {
    expect(() => getItem("")).toThrow();
    expect(() => setItem("auth.", "x")).toThrow();
    expect(() => setItem("__proto__.polluted", "x")).toThrow();
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });
});

test.describe("single storage object", () => {
  test("keeps every path inside one `shikaly` entry, with no prefixed keys", () => {
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "access-1");
    setItem(STORAGE_KEYS.REFRESH_TOKEN, "refresh-1");
    setItem(STORAGE_KEYS.SCOPE_STATE, { businessId: "b1", branchId: "br1" });
    setItem(STORAGE_KEYS.THEME_PREFERENCE, "dark");
    setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, true);

    expect(readRoot()).toEqual({
      auth: { access_token: "access-1", refresh_token: "refresh-1" },
      tenancy: { scope: { businessId: "b1", branchId: "br1" } },
      ui: { theme: "dark", sidebar_collapsed: true },
    });
    expect(localStorage.length).toBe(1);
  });

  test("writing one path leaves its siblings and other sections alone", () => {
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "access-1");
    setItem(STORAGE_KEYS.THEME_PREFERENCE, "dark");
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "access-2");

    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBe("access-2");
    expect(getItem(STORAGE_KEYS.THEME_PREFERENCE)).toBe("dark");
  });

  test("removing an auth path keeps the saved scope, basemap and sidebar state", () => {
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "access-1");
    setItem(STORAGE_KEYS.REFRESH_TOKEN, "refresh-1");
    setItem(STORAGE_KEYS.MFA_STATE, { mfaTicket: "t" });
    setItem(STORAGE_KEYS.SCOPE_STATE, { businessId: "b1", branchId: "br1" });
    setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, true);

    removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    removeItem(STORAGE_KEYS.MFA_STATE);

    expect(readRoot()).toEqual({
      tenancy: { scope: { businessId: "b1", branchId: "br1" } },
      ui: { sidebar_collapsed: true },
    });
  });

  test("removing the last path deletes the whole entry", () => {
    setItem(STORAGE_KEYS.ACCESS_TOKEN, "access-1");
    removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    expect(localStorage.getItem("shikaly")).toBeNull();
  });

  test("removing a path that was never set is a no-op", () => {
    setItem(STORAGE_KEYS.THEME_PREFERENCE, "dark");
    removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    expect(readRoot()).toEqual({ ui: { theme: "dark" } });
  });

  test("degrades to null / no-op when storage throws", () => {
    const throwing = () => {
      throw new Error("storage disabled");
    };
    (globalThis as unknown as { localStorage: unknown }).localStorage = {
      getItem: throwing,
      setItem: throwing,
      removeItem: throwing,
      key: throwing,
      length: 0,
    };

    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBeNull();
    expect(() => setItem(STORAGE_KEYS.ACCESS_TOKEN, "x")).not.toThrow();
    expect(() => removeItem(STORAGE_KEYS.ACCESS_TOKEN)).not.toThrow();
  });
});

test.describe("legacy key migration", () => {
  test("moves the misplaced nested sidebar preference to the canonical UI path", () => {
    localStorage.setItem(
      "shikaly",
      JSON.stringify({ sidebar: { collapsed: true } }),
    );

    expect(getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED)).toBe(true);
    expect(readRoot()).toEqual({ ui: { sidebar_collapsed: true } });
  });

  test("moves old `shikaly.*` keys into the object and deletes them", () => {
    localStorage.setItem("shikaly.auth.access_token", JSON.stringify("access-1"));
    localStorage.setItem("shikaly.auth.refresh_token", JSON.stringify("refresh-1"));
    localStorage.setItem(
      "shikaly.auth.mfa_state",
      JSON.stringify({ mfaTicket: "t", mfaAvailableFactors: ["totp"] }),
    );
    localStorage.setItem(
      "shikaly.tenancy.scope",
      JSON.stringify({ businessId: "b1", branchId: "br1" }),
    );
    localStorage.setItem("shikaly.gis.basemap", JSON.stringify("satellite"));
    localStorage.setItem("shikaly.sidebar.collapsed", JSON.stringify(true));

    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBe("access-1");

    expect(readRoot()).toEqual({
      auth: {
        access_token: "access-1",
        refresh_token: "refresh-1",
        mfa_state: { mfaTicket: "t", mfaAvailableFactors: ["totp"] },
      },
      tenancy: { scope: { businessId: "b1", branchId: "br1" } },
      gis: { basemap: "satellite" },
      ui: { sidebar_collapsed: true },
    });
    expect(localStorage.length).toBe(1);
  });

  test("leaves unrelated keys (like next-themes' `theme`) untouched", () => {
    localStorage.setItem("theme", "dark");
    localStorage.setItem("shikaly.ui.theme", JSON.stringify("system"));

    expect(getItem(STORAGE_KEYS.THEME_PREFERENCE)).toBe("system");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  test("keeps a value already at the new path over the legacy one", () => {
    localStorage.setItem(
      "shikaly",
      JSON.stringify({ auth: { access_token: "new" } }),
    );
    localStorage.setItem("shikaly.auth.access_token", JSON.stringify("old"));
    localStorage.setItem("shikaly.auth.refresh_token", JSON.stringify("refresh-old"));

    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBe("new");
    expect(getItem(STORAGE_KEYS.REFRESH_TOKEN)).toBe("refresh-old");
    expect(localStorage.getItem("shikaly.auth.access_token")).toBeNull();
  });

  test("drops an unparseable legacy value without breaking the rest", () => {
    localStorage.setItem("shikaly.auth.access_token", "{not valid json");
    localStorage.setItem("shikaly.ui.theme", JSON.stringify("dark"));

    expect(getItem(STORAGE_KEYS.ACCESS_TOKEN)).toBeNull();
    expect(getItem(STORAGE_KEYS.THEME_PREFERENCE)).toBe("dark");
    expect(localStorage.length).toBe(1);
  });

  test("migrates on the first write too, not just the first read", () => {
    localStorage.setItem("shikaly.auth.access_token", JSON.stringify("access-1"));

    setItem(STORAGE_KEYS.THEME_PREFERENCE, "dark");

    expect(readRoot()).toEqual({
      auth: { access_token: "access-1" },
      ui: { theme: "dark" },
    });
  });
});
