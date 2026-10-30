"use client";

import { useCallback } from "react";

import type { IBranch, IBusinessMembership, IProfile, ITillIdentity } from "@/interface";
import {
  buildOfflineSessionData,
  getTillMeta,
  isOfflineSignInExpired,
  latestSyncTime,
  listTillSections,
  resolveOfflineHours,
  setTillMeta,
  staffLoginEntryFor,
  verifyServerPinHash,
} from "@/lib";

export type TOfflinePinCheck =
  | { kind: "ok"; userId: string; name: string; profile: IProfile; membership: IBusinessMembership; branch: IBranch }
  | { kind: "wrong_pin" }
  | { kind: "unknown" }
  | { kind: "expired" };

/** Offline PIN sign-in on this till, checked against the staff section's current PIN hashes. */
export function useOfflinePin() {
  const markOnline = useCallback(async () => {
    await setTillMeta("last_online_at", new Date().toISOString());
  }, []);

  const check = useCallback(async ({ identity, phone, pin }: { identity: ITillIdentity; phone: string; pin: string }): Promise<TOfflinePinCheck> => {
    const [sections, lastSync, lastOnline] = await Promise.all([
      listTillSections(),
      getTillMeta("last_sync_at"),
      getTillMeta("last_online_at"),
    ]);
    const lastOnlineAt = latestSyncTime(lastSync, lastOnline, ...sections.map((section) => section.fetched_at));
    if (isOfflineSignInExpired(lastOnlineAt, resolveOfflineHours(sections), Date.now())) return { kind: "expired" };
    const entry = staffLoginEntryFor(sections, phone);
    if (!entry) return { kind: "unknown" };
    if (!(await verifyServerPinHash(pin, entry.pin_hash))) return { kind: "wrong_pin" };
    return { kind: "ok", userId: entry.user_id, name: entry.display_name || "Cashier", ...buildOfflineSessionData(identity, sections, entry) };
  }, []);

  return { markOnline, check };
}
