"use client";

import { create } from "zustand";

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
  mfaTicket: string | null;
  mfaAvailableFactors: TMfaFactor[] | null;
  mfaIdentifier: string | null;
  mfaPhone: string | null;
  /** Kept for callers that used to trigger a rehydrate explicitly — the store now hydrates itself at creation time, so this is a no-op. */
  hydrate: () => void;
  setTokens: (tokens: { access_token: string; refresh_token?: string }) => void;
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
  "accessToken" | "isAuthenticated" | "mfaTicket" | "mfaAvailableFactors" | "mfaIdentifier" | "mfaPhone"
> {
  const accessToken = getItem<string>(STORAGE_KEYS.ACCESS_TOKEN);
  const mfaState = getItem<StoredMfaState>(STORAGE_KEYS.MFA_STATE);

  return {
    accessToken,
    isAuthenticated: !!accessToken,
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

  setTokens: ({ access_token, refresh_token }) => {
    if (access_token) setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
    if (refresh_token) setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh_token);
    removeItem(STORAGE_KEYS.MFA_STATE);
    set({
      accessToken: access_token ?? null,
      isAuthenticated: !!access_token,
      mfaTicket: null,
      mfaAvailableFactors: null,
      mfaIdentifier: null,
      mfaPhone: null,
    });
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
    set({
      accessToken: null,
      isAuthenticated: false,
      mfaTicket: null,
      mfaAvailableFactors: null,
      mfaIdentifier: null,
      mfaPhone: null,
    });
  },
}));

