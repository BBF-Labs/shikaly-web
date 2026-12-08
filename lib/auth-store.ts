"use client";

import { create } from "zustand";

import type { IOfflineCashier } from "@/interface";

import type { TMfaFactor } from "./validators";
import { getItem, removeItem, setItem, STORAGE_KEYS } from "@/lib";

interface StoredMfaState {
  mfaTicket: string;
  mfaAvailableFactors: TMfaFactor[] | null;
  identifier?: string | null;
  phone?: string | null;
}

interface AuthState {
  accessToken: string | null;
  isAuthenticated: boolean;
  locked: boolean;
  // A cashier signed in offline with their PIN on this till: no tokens, sales only.
  offlineCashier: IOfflineCashier | null;
  mfaTicket: string | null;
  mfaAvailableFactors: TMfaFactor[] | null;
  mfaIdentifier: string | null;
  mfaPhone: string | null;
  /** Kept for callers that used to trigger a rehydrate explicitly — the store now hydrates itself at creation time, so this is a no-op. */
  hydrate: () => void;
  lock: () => void;
  setTokens: (tokens: { access_token: string; refresh_token?: string }) => void;
  startOfflineSession: (cashier: IOfflineCashier) => void;
  setMfaTicket: (
    ticket: string | null,
    availableFactors?: TMfaFactor[] | null,
    identifier?: string | null,
    phone?: string | null,
  ) => void;
  clearAuth: () => void;
}

/**
 * Reads whatever's already in localStorage *synchronously, at module
 * evaluation time* — before zustand's `create()` call even returns — rather
 * than starting the store at null/empty and patching it in a follow-up
 * `hydrate()` call. That follow-up-call approach left a window where a
 * client component's very first render (particularly right after SSR, where
 * the server always sees no storage at all) could read the still-null
 * initial state, act on it (e.g. redirect away because there's "no"
 * mfaTicket), and it wouldn't matter that the store corrected itself a tick
 * later — the redirect had already fired. Computing the initial state
 * up front removes that window entirely: the first `getState()` anyone ever
 * calls already reflects storage.
 */
function readInitialState(): Pick<
  AuthState,
  "accessToken" | "isAuthenticated" | "locked" | "offlineCashier" | "mfaTicket" | "mfaAvailableFactors" | "mfaIdentifier" | "mfaPhone"
> {
  const accessToken = getItem<string>(STORAGE_KEYS.ACCESS_TOKEN);
  const mfaState = getItem<StoredMfaState>(STORAGE_KEYS.MFA_STATE);
  const offlineCashier = accessToken ? null : getItem<IOfflineCashier>(STORAGE_KEYS.POS_OFFLINE_SESSION);
  const signedIn = !!accessToken || !!offlineCashier;

  return {
    accessToken,
    isAuthenticated: signedIn,
    locked: signedIn && getItem<boolean>(STORAGE_KEYS.TILL_LOCKED) === true,
    offlineCashier,
    mfaTicket: mfaState?.mfaTicket ?? null,
    mfaAvailableFactors: mfaState?.mfaAvailableFactors ?? null,
    mfaIdentifier: mfaState?.identifier ?? null,
    mfaPhone: mfaState?.phone ?? null,
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  ...readInitialState(),

  // No-op: initial state above already reads storage. Kept so existing
  // callers of `hydrate()` don't need to change.
  hydrate: () => {},

  lock: () => {
    setItem(STORAGE_KEYS.TILL_LOCKED, true);
    set({ locked: true });
  },

  setTokens: ({ access_token, refresh_token }) => {
    removeItem(STORAGE_KEYS.TILL_LOCKED);
    removeItem(STORAGE_KEYS.POS_OFFLINE_SESSION);
    if (access_token) setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
    if (refresh_token) setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh_token);
    removeItem(STORAGE_KEYS.MFA_STATE);
    set({
      accessToken: access_token ?? null,
      isAuthenticated: !!access_token,
      locked: false,
      offlineCashier: null,
      mfaTicket: null,
      mfaAvailableFactors: null,
      mfaIdentifier: null,
      mfaPhone: null,
    });
  },

  startOfflineSession: (cashier) => {
    removeItem(STORAGE_KEYS.TILL_LOCKED);
    removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    setItem(STORAGE_KEYS.POS_OFFLINE_SESSION, cashier);
    set({ accessToken: null, isAuthenticated: true, locked: false, offlineCashier: cashier });
  },

  setMfaTicket: (mfaTicket, availableFactors = null, identifier = null, phone = null) => {
    if (mfaTicket) {
      setItem<StoredMfaState>(STORAGE_KEYS.MFA_STATE, {
        mfaTicket,
        mfaAvailableFactors: availableFactors,
        identifier,
        phone,
      });
    } else {
      removeItem(STORAGE_KEYS.MFA_STATE);
    }
    set({ mfaTicket, mfaAvailableFactors: availableFactors, mfaIdentifier: identifier, mfaPhone: phone });
  },

  clearAuth: () => {
    removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    removeItem(STORAGE_KEYS.MFA_STATE);
    removeItem(STORAGE_KEYS.TILL_LOCKED);
    removeItem(STORAGE_KEYS.POS_OFFLINE_SESSION);
    set({
      accessToken: null,
      isAuthenticated: false,
      locked: false,
      offlineCashier: null,
      mfaTicket: null,
      mfaAvailableFactors: null,
      mfaIdentifier: null,
      mfaPhone: null,
    });
  },
}));

// "Signed in" means holding a session that isn't locked: a locked till counts as signed out everywhere
// except the PIN screen, which unlocks it.
export const selectSignedIn = (state: AuthState): boolean => state.isAuthenticated && !state.locked;

export const selectTillLocked = (state: AuthState): boolean => state.isAuthenticated && state.locked;

export function useSignedIn(): boolean {
  return useAuthStore(selectSignedIn);
}

// A lock in another tab, or a page restored by Back from the browser cache, must not show stale unlocked state.
if (typeof window !== "undefined") {
  const syncLocked = () => {
    const { accessToken, offlineCashier } = useAuthStore.getState();
    const locked = (!!accessToken || !!offlineCashier) && getItem<boolean>(STORAGE_KEYS.TILL_LOCKED) === true;
    if (useAuthStore.getState().locked !== locked) useAuthStore.setState({ locked });
  };
  window.addEventListener("storage", syncLocked);
  window.addEventListener("pageshow", syncLocked);
}
