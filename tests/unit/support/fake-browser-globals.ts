/**
 * Populates minimal `window` / `localStorage` globals for the plain-Node
 * unit test runner (see playwright.unit.config.ts — no DOM, no browser).
 *
 * lib/auth-store.ts reads localStorage *at module-evaluation time* (its
 * initial state is computed by calling `readInitialState()` once, right
 * when the module first loads) so these globals must exist *before* that
 * module is imported, not just before a test runs. ES modules evaluate their
 * imports in declaration order, so a test file that wants a specific
 * pre-seeded starting state must import this module first:
 *
 *   import "@/tests/unit/support/fake-browser-globals";
 *   import { useAuthStore } from "@/lib/auth-store";
 *
 * lib/local-storage.ts additionally checks `typeof window !== "undefined"`
 * per call (not just at import time), so this also covers tests that stub
 * localStorage from within a beforeEach/test body rather than needing this
 * import at all.
 */
export class FakeLocalStorage {
  private store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  get length(): number {
    return this.store.size;
  }

  key(index: number): string | null {
    return [...this.store.keys()][index] ?? null;
  }
}

(globalThis as unknown as { window: unknown }).window = globalThis;
(globalThis as unknown as { localStorage: unknown }).localStorage =
  new FakeLocalStorage();
