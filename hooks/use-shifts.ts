"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  cashUpShiftRequest,
  endShiftRequest,
  getCurrentShiftRequest,
  startShiftRequest,
} from "@/services/shift.service";

/** The signed-in cashier's open shift (null when none); idle until there's a session. */
export function useCurrentShiftQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.shifts.current(),
    queryFn: () => getCurrentShiftRequest(),
    enabled,
    // The till decides where to send the cashier from this, so it's always read fresh.
    staleTime: 0,
  });
}

/** Opens a shift with the counted opening float. */
export function useStartShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startShiftRequest,
    onSuccess: (shift) => {
      queryClient.setQueryData(queryKeys.shifts.current(), shift);
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
    },
  });
}

/** Submits the blind cash count and gets the shift's reconciliation back. */
export function useCashUpShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cashUpShiftRequest,
    onSuccess: (shift) => queryClient.setQueryData(queryKeys.shifts.current(), shift),
  });
}

/** Closes the counted shift. */
export function useEndShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: endShiftRequest,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.shifts.all });
      queryClient.removeQueries({ queryKey: queryKeys.sell.all });
    },
  });
}
