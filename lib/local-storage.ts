import { STORAGE_KEYS } from "./storage-keys";

export const STORAGE_ROOT_KEY = "shikaly";

/**
 * Runs before hydration so the first dashboard paint can reflect the saved
 * desktop sidebar preference. Storage access stays centralized in this module
 * even though the script itself is serialized into the root layout.
 */
export const SIDEBAR_PREFERENCE_SCRIPT = `
try {
  var shikalyState = JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_ROOT_KEY)}) || "{}");
  var sidebarCollapsed = shikalyState.ui && shikalyState.ui.sidebar_collapsed === true;
  if (sidebarCollapsed) {
    document.documentElement.dataset.sidebarCollapsed = "true";
  }
} catch (_) {}
`;

const UNSAFE_SEGMENTS = new Set(["__proto__", "constructor", "prototype"]);

type Tree = Record<string, unknown>;

function isTree(value: unknown): value is Tree {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toSegments(path: string): string[] {
  const segments = path.split(".");
  if (segments.some((segment) => segment === "" || UNSAFE_SEGMENTS.has(segment))) {
    throw new Error(`Invalid storage path: "${path}"`);
  }
  return segments;
}

function getIn(tree: Tree, segments: string[]): unknown {
  let node: unknown = tree;
  for (const segment of segments) {
    if (!isTree(node)) return undefined;
    node = node[segment];
  }
  return node;
}

function setIn(tree: Tree, segments: string[], value: unknown): void {
  let node = tree;
  segments.slice(0, -1).forEach((segment) => {
    const child = node[segment];
    if (isTree(child)) {
      node = child;
    } else {
      const created: Tree = {};
      node[segment] = created;
      node = created;
    }
  });
  node[segments[segments.length - 1]] = value;
}

/** Deletes the leaf, then prunes any parent object it leaves empty. */
function removeIn(tree: Tree, segments: string[]): void {
  const [head, ...rest] = segments;
  if (rest.length === 0) {
    delete tree[head];
    return;
  }
  const child = tree[head];
  if (!isTree(child)) return;
  removeIn(child, rest);
  if (Object.keys(child).length === 0) delete tree[head];
}

function readRoot(): Tree {
  const raw = window.localStorage.getItem(STORAGE_ROOT_KEY);
  if (raw === null) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isTree(parsed)) return {};

    return parsed;
  } catch {
    // A corrupted entry reads as empty, so the next write replaces it
    // instead of failing forever.
    return {};
  }
}

function writeRoot(tree: Tree): void {
  if (Object.keys(tree).length === 0) {
    window.localStorage.removeItem(STORAGE_ROOT_KEY);
  } else {
    window.localStorage.setItem(STORAGE_ROOT_KEY, JSON.stringify(tree));
  }
}

/**
 * Generic, synchronous localStorage access — no callbacks, since
 * `localStorage` itself is synchronous. Non-component code (the axios
 * interceptor, the auth store's init) uses these functions directly; a
 * component that wants reactive updates uses `hooks/use-local-storage.ts`
 * instead, built on top of these same functions.
 *
 * Every call reads the object fresh from storage rather than caching it, so a
 * write from another tab is never overwritten with a stale copy.
 */

export function getItem<T = string>(path: string): T | null {
  if (typeof window === "undefined") return null;
  const segments = toSegments(path);
  try {
    const value = getIn(readRoot(), segments);
    return value === undefined ? null : (value as T);
  } catch {
    return null;
  }
}

export function setItem<T>(path: string, value: T): void {
  if (typeof window === "undefined") return;
  const segments = toSegments(path);
  try {
    const tree = readRoot();
    setIn(tree, segments, value);
    writeRoot(tree);
  } catch {
    // Storage can fail (private browsing, quota, disabled) — a failed write
    // is treated the same as "no value", not a crash. See architecture.md's
    // "graceful degradation" rule.
  }
}

export function removeItem(path: string): void {
  if (typeof window === "undefined") return;
  const segments = toSegments(path);
  try {
    const tree = readRoot();
    removeIn(tree, segments);
    writeRoot(tree);
  } catch {
    // See setItem.
  }
}

/**
 * Wipes every persisted value on logout — the whole `shikaly` entry (auth,
 * scope, basemap, sidebar) plus `next-themes`' separate `theme` key and
 * anything in `sessionStorage`. A deliberate deviation from the narrower
 */
export function clearAllStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.clear();
    window.sessionStorage.clear();
  } catch {
    // See setItem — a failing/disabled storage is a no-op, not a crash.
  }
}

/**
 * Returns a stable UUID for this browser terminal session, creating and persisting
 * one if not already present. This ensures unpaired browser kiosks satisfy backend
 * device_id requirements without failing validation.
 */
export function getOrCreateBrowserTerminalId(): string {
  if (typeof window === "undefined") return "00000000-0000-4000-8000-000000000000";
  const stored = getItem<string>(STORAGE_KEYS.BROWSER_TERMINAL_ID);
  if (stored) return stored;
  const newId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "00000000-0000-4000-8000-000000000000";
  setItem(STORAGE_KEYS.BROWSER_TERMINAL_ID, newId);
  return newId;
}

