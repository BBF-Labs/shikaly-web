"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import type { IPage, IShift } from "@/interface";
import { queryKeys } from "@/lib";
import {
  cashUpShiftRequest,
  createCashMovementRequest,
  listCashMovementsRequest,
  endShiftRequest,
  getCurrentShiftRequest,
  listShiftsPageRequest,
  listShiftsRequest,
  startShiftRequest,
  type IListShiftsParams,
} from "@/services/shift.service";

export function useCurrentShiftQuery(enabled = true, deviceId?: string | null) {
  return useQuery({
    queryKey: queryKeys.shifts.current(deviceId),
    queryFn: () => getCurrentShiftRequest(deviceId),
    enabled,
    staleTime: 0,
  });
}

export function useShiftsPageQuery(params: IListShiftsParams = {}) {
  return useQuery<IPage<IShift>>({
    queryKey: queryKeys.shifts.list(params as Record<string, unknown>),
    queryFn: () => listShiftsPageRequest(params),
  });
}

export function useShiftsQuery(params: IListShiftsParams = {}) {
  return useQuery({
    queryKey: queryKeys.shifts.list(params as Record<string, unknown>),
    queryFn: () => listShiftsRequest(params),
  });
}

function seedCurrentShift(queryClient: QueryClient, shift: IShift | null, deviceId: string | null | undefined) {
  queryClient.setQueryData(queryKeys.shifts.current(deviceId), shift);
  if (shift?.device_id && shift.device_id !== deviceId) {
    queryClient.setQueryData(queryKeys.shifts.current(shift.device_id), shift);
  }
  void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
  void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
}

export function useStartShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startShiftRequest,
    onSuccess: (shift, variables) => seedCurrentShift(queryClient, shift, variables.body.device_id ?? shift.device_id),
  });
}

export function useCashUpShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cashUpShiftRequest,
    onSuccess: (shift, variables) => seedCurrentShift(queryClient, shift, variables.body.device_id ?? shift?.device_id),
  });
}

export function useEndShiftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: endShiftRequest,
    onSuccess: (shift, variables) => {
      const deviceId = variables.device_id ?? shift?.device_id;
      queryClient.setQueryData(queryKeys.shifts.current(deviceId), null);
      queryClient.setQueryData(queryKeys.shifts.current(), null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.sell.all });
    },
  });
}

/** The pay-ins, payouts and drops recorded on a shift. */
export function useCashMovementsQuery(shiftId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: queryKeys.shifts.cashMovements(shiftId ?? ""),
    queryFn: () => listCashMovementsRequest(shiftId ?? ""),
    enabled: enabled && !!shiftId,
    staleTime: 30 * 1000,
  });
}

/** Records cash put into or taken out of the drawer. */
export function useCreateCashMovementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCashMovementRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.shifts.all });
    },
  });
}
