"use client";

import { useCallback } from "react";

import type { IBranch, IBusinessMembership, IProfile, ITillIdentity } from "@/interface";
import {
  buildOfflineSessionData,
  createOfflinePinVerifier,
  getOfflinePinVerifier,
  getTillMeta,
  isOfflineSignInExpired,
  latestSyncTime,
  listTillSections,
  resolveOfflineHours,
  resolveOfflineSalt,
  saveOfflinePinVerifier,
  setTillMeta,
  staffAuthoritiesFor,
  staffLoginEntryFor,
  verifyOfflinePin,
  verifyServerPinHash,
} from "@/lib";

export type TOfflinePinCheck =
  | { kind: "ok"; userId: string; name: string; profile: IProfile; membership: IBusinessMembership; branch: IBranch }
  | { kind: "wrong_pin" }
  | { kind: "unknown" }
  | { kind: "expired" }
  | { kind: "no_salt" };

/** Keeps this till's offline PIN verifiers: saved after an online sign-in, checked when offline. */
export function useOfflinePin() {
  const remember = useCallback(
    async ({ identity, phone, pin, userId, name }: { identity: ITillIdentity; phone: string; pin: string; userId: string; name: string }) => {
      const now = new Date().toISOString();
      await setTillMeta("last_online_at", now);
      const sections = await listTillSections();
      const salt = resolveOfflineSalt(identity.offline_salt, sections);
      if (!salt) return;
      const verifier = await createOfflinePinVerifier({
        pin,
        offlineSalt: salt,
        phone,
        userId,
        name,
        authorities: staffAuthoritiesFor(sections, phone),
        now,
      });
      await saveOfflinePinVerifier(verifier);
    },
    [],
  );

  const check = useCallback(async ({ identity, phone, pin }: { identity: ITillIdentity; phone: string; pin: string }): Promise<TOfflinePinCheck> => {
    const [sections, lastSync, lastOnline] = await Promise.all([
      listTillSections(),
      getTillMeta("last_sync_at"),
      getTillMeta("last_online_at"),
    ]);
    const lastOnlineAt = latestSyncTime(lastSync, lastOnline, ...sections.map((section) => section.fetched_at));
    if (isOfflineSignInExpired(lastOnlineAt, resolveOfflineHours(sections), Date.now())) return { kind: "expired" };
    const salt = resolveOfflineSalt(identity.offline_salt, sections);
    if (!salt) return { kind: "no_salt" };
    const stored = await getOfflinePinVerifier(phone);
    if (stored && (await verifyOfflinePin(stored, pin, salt))) {
      return { kind: "ok", userId: stored.user_id, name: stored.name, ...buildOfflineSessionData(identity, sections, stored) };
    }
    const entry = staffLoginEntryFor(sections, phone);
    if (!entry) return stored ? { kind: "wrong_pin" } : { kind: "unknown" };
    if (!(await verifyServerPinHash(pin, entry.pin_hash))) return { kind: "wrong_pin" };
    const verifier = await createOfflinePinVerifier({
      pin,
      offlineSalt: salt,
      phone,
      userId: entry.user_id,
      name: entry.display_name || stored?.name || "",
      authorities: entry.authorities,
      now: new Date().toISOString(),
    });
    await saveOfflinePinVerifier(verifier);
    return { kind: "ok", userId: verifier.user_id, name: verifier.name, ...buildOfflineSessionData(identity, sections, verifier) };
  }, []);

  return { remember, check };
}
