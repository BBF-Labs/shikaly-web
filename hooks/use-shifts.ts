"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  cashUpShiftRequest,
  endShiftRequest,
  getCurrentShiftRequest,
  startShiftRequest,
} from "@/services/shift.service";

export function useCurrentShiftQuery(enabled = true, deviceId?: string | null) {
  return useQuery({
    queryKey: deviceId ? [...queryKeys.shifts.current(), deviceId] : queryKeys.shifts.current(),
    queryFn: () => getCurrentShiftRequest(deviceId),
    enabled,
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
      if (shift.device_id) {
        queryClient.setQueryData([...queryKeys.shifts.current(), shift.device_id], shift);
        queryClient.setQueryData([...queryKeys.sell.currentShift(), shift.device_id], shift);
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
    },
  });
}

/** Submits the blind cash count and gets the shift's reconciliation back. */
export function useCashUpShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cashUpShiftRequest,
    onSuccess: (shift) => {
      queryClient.setQueryData(queryKeys.shifts.current(), shift);
      if (shift?.device_id) {
        queryClient.setQueryData([...queryKeys.shifts.current(), shift.device_id], shift);
        queryClient.setQueryData([...queryKeys.sell.currentShift(), shift.device_id], shift);
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
    },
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
