"use client";

import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";

import type { TTillSection } from "@/interface";
import {
  clearTillProducts,
  describeRequestError,
  getTillMeta,
  getTillSection,
  initialBootstrapProgress,
  keepPendingProducts,
  listOutbox,
  listTillProducts,
  pendingProductIds,
  openShiftFromSection,
  putTillProducts,
  queryKeys,
  saveTillSection,
  setTillMeta,
  TILL_SECTIONS,
  tillProductToPosProduct,
  useTillStore,
  type TTillBootstrapProgress,
} from "@/lib";
import {
  claimTillRequest,
  getTillChangesRequest,
  getTillProductsPageRequest,
  getTillSectionRequest,
  previewTillClaimRequest,
  tillPinLoginRequest,
} from "@/services/till.service";

/** This browser's till pairing, read from IndexedDB once per page load. */
export function useTillIdentity() {
  const status = useTillStore((state) => state.status);
  const identity = useTillStore((state) => state.identity);
  const load = useTillStore((state) => state.load);

  useEffect(() => {
    if (status === "unknown") void load();
  }, [status, load]);

  return { status, identity, resolved: status === "paired" || status === "unpaired" };
}

/** Which business and branch a pairing code belongs to. */
export function useTillClaimPreviewMutation() {
  return useMutation({ mutationFn: previewTillClaimRequest });
}

/** Pairs this browser with a one-time code. */
export function useClaimTillMutation() {
  return useMutation({ mutationFn: claimTillRequest });
}

/** A cashier's phone and PIN sign-in on this till. */
export function useTillPinLoginMutation() {
  return useMutation({ mutationFn: tillPinLoginRequest });
}

async function fetchSection(
  section: TTillSection,
  deviceToken: string,
  onPage: (page: number, lastPage: number) => void,
): Promise<void> {
  const fetchedAt = new Date().toISOString();
  if (section !== "products") {
    const result = await getTillSectionRequest({ section, deviceToken });
    await saveTillSection({ section, version: result.version, data: result.data ?? {}, fetched_at: fetchedAt });
    return;
  }

  let page = 1;
  let version = "";
  let lastPage = 1;
  const pages = [];
  do {
    const result = await getTillProductsPageRequest({ page, deviceToken });
    version = result.version;
    lastPage = result.pagination?.last_page ?? 1;
    pages.push(result.data?.items ?? []);
    onPage(page, lastPage);
    page += 1;
  } while (page <= lastPage);

  const fresh = pages.flat();
  // Products created offline and still waiting in the outbox survive a re-download.
  const [local, outbox] = await Promise.all([listTillProducts(), listOutbox()]);
  const kept = keepPendingProducts(local, fresh, pendingProductIds(outbox));
  await clearTillProducts();
  await putTillProducts([...fresh, ...kept]);
  await saveTillSection({ section, version, data: { pages: lastPage }, fetched_at: fetchedAt });
}

let pulling: Promise<TTillSection[]> | null = null;

// Re-downloads the sections that changed since the stored cursor (a changed product section is
// replaced whole, so server deletes and archives drop out of IndexedDB). One pull at a time per tab.
export function pullTillChanges(deviceToken: string): Promise<TTillSection[]> {
  if (pulling) return pulling;
  pulling = (async () => {
    const since = await getTillMeta("changes_cursor");
    const changes = await getTillChangesRequest({ since, deviceToken });
    for (const section of changes.changed) {
      await fetchSection(section, deviceToken, () => undefined);
    }
    await setTillMeta("changes_cursor", changes.cursor);
    return changes.changed;
  })().finally(() => {
    pulling = null;
  });
  return pulling;
}

async function storeChangesCursor(deviceToken: string): Promise<void> {
  const changes = await getTillChangesRequest({ since: null, deviceToken });
  await setTillMeta("changes_cursor", changes.cursor);
}

/** Downloads every bootstrap section into IndexedDB, one row of progress per section. */
export function useTillBootstrap() {
  const [progress, setProgress] = useState<TTillBootstrapProgress>(initialBootstrapProgress);
  const [running, setRunning] = useState(false);
  const runningRef = useRef(false);

  const run = useCallback(async (deviceToken: string, from: TTillSection = TILL_SECTIONS[0].section) => {
    if (runningRef.current) return false;
    runningRef.current = true;
    setRunning(true);
    const startIndex = Math.max(0, TILL_SECTIONS.findIndex((meta) => meta.section === from));
    // Sections already saved before a resume point show as done, not waiting.
    setProgress((current) => {
      const next = { ...current };
      for (const { section } of TILL_SECTIONS.slice(0, startIndex)) {
        next[section] = { ...next[section], status: "done", error: null };
      }
      return next;
    });
    try {
      const sections = TILL_SECTIONS.slice(startIndex);
      setProgress((current) => {
        const next = { ...current };
        for (const [index, { section }] of sections.entries()) {
          next[section] = { status: index === 0 ? "loading" : "waiting", page: 0, lastPage: null, error: null };
        }
        return next;
      });
      const results = await Promise.all(
        sections.map(async ({ section }) => {
          try {
            await fetchSection(section, deviceToken, (page, lastPage) =>
              setProgress((current) => ({ ...current, [section]: { ...current[section], page, lastPage } })),
            );
            setProgress((current) => ({ ...current, [section]: { ...current[section], status: "done", error: null } }));
            return true;
          } catch (error) {
            setProgress((current) => ({
              ...current,
              [section]: { ...current[section], status: "failed", error: describeRequestError(error) },
            }));
            return false;
          }
        }),
      );
      if (results.some((ok) => !ok)) return false;
      await storeChangesCursor(deviceToken).catch(() => undefined);
      return true;
    } finally {
      runningRef.current = false;
      setRunning(false);
    }
  }, []);

  return { progress, running, run };
}

async function seedTillQueries(queryClient: QueryClient, deviceId: string, branchId: string): Promise<void> {
  const catalogueKey = [...queryKeys.sell.catalogue(), branchId];
  if (queryClient.getQueryData(catalogueKey) === undefined) {
    const products = await listTillProducts();
    if (products.length > 0 && queryClient.getQueryData(catalogueKey) === undefined) {
      queryClient.setQueryData(catalogueKey, products.map(tillProductToPosProduct), { updatedAt: 0 });
    }
  }
  const shiftKey = queryKeys.shifts.current(deviceId);
  if (queryClient.getQueryData(shiftKey) === undefined) {
    const section = await getTillSection("open_shift");
    if (section && queryClient.getQueryData(shiftKey) === undefined) {
      queryClient.setQueryData(shiftKey, openShiftFromSection(section), { updatedAt: 0 });
    }
  }
}

/** Fills the till's queries from IndexedDB, so the POS works before (or without) the network. */
export function useTillSeed(deviceId: string | null | undefined, branchId: string | null | undefined) {
  const queryClient = useQueryClient();
  const [seeded, setSeeded] = useState<string | null>(null);
  const key = deviceId && branchId ? `${deviceId}:${branchId}` : null;

  useEffect(() => {
    if (!deviceId || !branchId || seeded === key) return;
    let active = true;
    void seedTillQueries(queryClient, deviceId, branchId)
      .catch(() => undefined)
      .finally(() => {
        if (active) setSeeded(key);
      });
    return () => {
      active = false;
    };
  }, [queryClient, deviceId, branchId, key, seeded]);

  return key !== null && seeded === key;
}

/** Re-downloads only the sections that changed since the last visit, in the background; returns a counter bumped whenever the staff list changed. */
export function useTillRefresh(enabled: boolean) {
  const identity = useTillStore((state) => state.identity);
  const queryClient = useQueryClient();
  const done = useRef<string | null>(null);
  const [staffVersion, setStaffVersion] = useState(0);

  useEffect(() => {
    // Going offline (or signing out) disables the refresh; clearing the marker makes every reconnect pull again.
    if (!enabled) {
      done.current = null;
      return;
    }
    if (!identity || done.current === identity.device_id) return;
    done.current = identity.device_id;
    void pullTillChanges(identity.device_token)
      .then((changed) => {
        if (changed.includes("products")) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.sell.catalogue() });
        }
        if (changed.includes("staff_login")) setStaffVersion((version) => version + 1);
      })
      .catch(() => {
        done.current = null;
      });
  }, [enabled, identity, queryClient]);

  return { staffVersion };
}
