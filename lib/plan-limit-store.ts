"use client";

import { create } from "zustand";

import type { IPlanLimitError } from "@/interface";

export interface IPlanLimitState {
  limit: IPlanLimitError | null;
  show: (limit: IPlanLimitError) => void;
  dismiss: () => void;
}

export const usePlanLimitStore = create<IPlanLimitState>((set) => ({
  limit: null,
  show: (limit) => set({ limit }),
  dismiss: () => set({ limit: null }),
}));
