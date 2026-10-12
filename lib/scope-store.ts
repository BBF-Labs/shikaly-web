"use client";

import { create } from "zustand";

import { getItem, setItem } from "@/lib/local-storage";
import { STORAGE_KEYS } from "@/lib/storage-keys";
import { ALL_FILTER_VALUE } from "@/lib/utils";

/**
 * Sentinel stored in `branchId` for "viewing all branches in this business",
 * as opposed to "" which means "not resolved yet".
 */
export const SCOPE_ALL_VALUE = ALL_FILTER_VALUE;

export interface StoredScopeState {
  businessId: string;
  branchId: string;
}

export interface ScopeState extends StoredScopeState {
  setBusinessId: (businessId: string) => void;
  setBranchId: (branchId: string) => void;
  resetScope: () => void;
}

/**
 * Synchronous initialization at module-evaluation time so initial render
 * on client immediately reflects stored scope.
 */
function readInitialState(): StoredScopeState {
  const stored = getItem<StoredScopeState>(STORAGE_KEYS.SCOPE_STATE);
  return {
    businessId: stored?.businessId ?? "",
    branchId: stored?.branchId ?? "",
  };
}

export const useScopeStore = create<ScopeState>((set, get) => ({
  ...readInitialState(),

  setBusinessId: (businessId) => {
    const next: StoredScopeState = { businessId, branchId: SCOPE_ALL_VALUE };
    setItem(STORAGE_KEYS.SCOPE_STATE, next);
    set(next);
  },

  setBranchId: (branchId) => {
    const next: StoredScopeState = { businessId: get().businessId, branchId };
    setItem(STORAGE_KEYS.SCOPE_STATE, next);
    set({ branchId });
  },

  resetScope: () => {
    const next: StoredScopeState = { businessId: "", branchId: "" };
    setItem(STORAGE_KEYS.SCOPE_STATE, next);
    set(next);
  },
}));
