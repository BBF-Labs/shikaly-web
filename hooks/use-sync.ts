"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  getSyncDeviceRequest,
  getSyncStatusRequest,
  listSyncDevicesRequest,
  pushSyncOperationsRequest,
  registerSyncDeviceRequest,
  revokeSyncDeviceRequest,
} from "@/services/sync.service";
import type { IRegisterDeviceRequest } from "@/interface";

/** Reads paired terminal devices and synchronization status for the business. */
export function useSyncDevicesQuery() {
  return useQuery({
    queryKey: queryKeys.sync.devices(),
    queryFn: () => listSyncDevicesRequest(),
  });
}

/** Reads status and metadata for a specific synced till device. */
export function useSyncDeviceQuery(deviceId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sync.device(deviceId),
    queryFn: () => getSyncDeviceRequest(deviceId),
    enabled: enabled && !!deviceId,
  });
}

/** Registers and pairs a new till terminal device for offline store sync. */
export function useRegisterSyncDeviceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IRegisterDeviceRequest) => registerSyncDeviceRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sync.all });
    },
  });
}

/** Revokes authorization and unpairs a synced terminal device. */
export function useRevokeSyncDeviceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (deviceId: string) => revokeSyncDeviceRequest(deviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sync.all });
    },
  });
}

/** Pushes local queued offline mutations to the cloud backend. */
export function usePushSyncOperationsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) => pushSyncOperationsRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sync.all });
    },
  });
}

/** Reads replication health and sequence lag between local store and cloud. */
export function useSyncStatusQuery() {
  return useQuery({
    queryKey: queryKeys.sync.status(),
    queryFn: () => getSyncStatusRequest(),
    refetchInterval: 15000,
  });
}
