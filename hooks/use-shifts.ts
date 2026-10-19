"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  cashUpShiftRequest,
  endShiftRequest,
  getCurrentShiftRequest,
  listShiftsRequest,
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

export function useShiftsQuery(params: { branch_id?: string; device_id?: string; cashier_user_id?: string; status?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.shifts.list(params as Record<string, unknown>),
    queryFn: () => listShiftsRequest(params),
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
      queryClient.setQueryData(queryKeys.shifts.current(), null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
    },
  });
}
