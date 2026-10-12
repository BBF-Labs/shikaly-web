import type { Page } from "@playwright/test";

import { STORAGE_ROOT_KEY } from "@/lib/local-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";

/**
 * The app keeps all persisted state in one `shikaly` localStorage object, with
 * `STORAGE_KEYS` values as dot paths into it (see `lib/local-storage.ts`).
 * Specs must seed that shape through these helpers, never by writing a
 * `shikaly.*` key directly — the app would treat those as legacy keys.
 *
 * Runs in the browser, so it can't close over anything: Playwright serializes
 * it and passes the arguments in. It merges into the existing object rather
 * than replacing it, so seeding tokens on every page load (an init script)
 * doesn't wipe a scope a test set in between.
 */
function writeEntries({
  rootKey,
  entries,
}: {
  rootKey: string;
  entries: Record<string, unknown>;
}) {
  let root: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(rootKey) ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      root = parsed;
    }
  } catch {
    // Unreadable entry: start over.
  }

  for (const [path, value] of Object.entries(entries)) {
    const segments = path.split(".");
    let node = root;
    for (const segment of segments.slice(0, -1)) {
      const child = node[segment];
      if (!child || typeof child !== "object" || Array.isArray(child)) {
        node[segment] = {};
      }
      node = node[segment] as Record<string, unknown>;
    }
    node[segments[segments.length - 1]] = value;
  }

  window.localStorage.setItem(rootKey, JSON.stringify(root));
}

/** Merges `entries` (path → value) into the app's storage object now. */
export async function setLocalStorageEntries(
  page: Page,
  entries: Record<string, unknown>,
): Promise<void> {
  await page.evaluate(writeEntries, { rootKey: STORAGE_ROOT_KEY, entries });
}

/** Same, but re-applied before every page load, including reloads. */
export async function seedLocalStorageEntries(
  page: Page,
  entries: Record<string, unknown>,
): Promise<void> {
  await page.addInitScript(writeEntries, { rootKey: STORAGE_ROOT_KEY, entries });
}

/** Seeds a fake signed-in session, skipping the login UI. */
export async function seedAuthTokens(page: Page): Promise<void> {
  await seedLocalStorageEntries(page, {
    [STORAGE_KEYS.ACCESS_TOKEN]: "access-1",
    [STORAGE_KEYS.REFRESH_TOKEN]: "refresh-1",
  });
}
