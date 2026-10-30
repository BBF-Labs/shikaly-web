"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  ICreatePairingCodeRequest,
  IRegisterDeviceRequest,
  ISyncBatchRequest,
  IUpdateDeviceSettingsRequest,
} from "@/interface";
import { queryKeys, useScopeStore } from "@/lib";
import {
  createPairingCodeRequest,
  getSyncDeltasRequest,
  getSyncDeviceRequest,
  getSyncManifestRequest,
  getSyncStatusRequest,
  listSyncDevicesRequest,
  pushSyncOperationsRequest,
  registerSyncDeviceRequest,
  revokeSyncDeviceRequest,
  syncOperationsRequest,
  updateSyncDeviceRequest,
} from "@/services/sync.service";

/** Reads paired terminal devices and synchronization status for the business. */
export function useSyncDevicesQuery(explicitBusinessId?: string | null) {
  const scopeBusinessId = useScopeStore((state) => state.businessId);
  const businessId =
    explicitBusinessId !== undefined ? explicitBusinessId : (scopeBusinessId || null);

  return useQuery({
    queryKey: queryKeys.sync.devices(businessId),
    queryFn: () => listSyncDevicesRequest(businessId ? { business_id: businessId } : undefined),
    enabled: Boolean(businessId),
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

/** Retrieves the initial bootstrap sync manifest and checkpoint. */
export function useSyncManifestQuery(
  params?: { device_id?: string; business_id?: string },
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.sync.manifest(params?.device_id),
    queryFn: () => getSyncManifestRequest(params),
    enabled,
  });
}

/** Pulls incremental synchronization deltas after a given checkpoint. */
export function useSyncDeltasQuery(
  params?: { checkpoint?: string; limit?: number; device_id?: string; business_id?: string },
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.sync.deltas(params?.checkpoint),
    queryFn: () => getSyncDeltasRequest(params),
    enabled,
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

// Saves a till's settings, such as the paper width its receipts print on.
export function useUpdateSyncDeviceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ deviceId, data }: { deviceId: string; data: IUpdateDeviceSettingsRequest }) =>
      updateSyncDeviceRequest(deviceId, data),
    onSuccess: (device) => {
      queryClient.setQueryData(queryKeys.sync.device(device.id), device);
      queryClient.invalidateQueries({ queryKey: [...queryKeys.sync.all, "devices"] });
    },
  });
}

/** Revokes authorization and unpairs a synced terminal device. */
export function useRevokeSyncDeviceMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (deviceId: string) => revokeSyncDeviceRequest(deviceId),
    onSettled: () => {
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

/** Pushes an atomic batch of queued operations via `/v1/sync/operations`. */
export function useSyncOperationsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ISyncBatchRequest) => syncOperationsRequest(data),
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

/** Creates a one-time till pairing code for a branch. */
export function useCreatePairingCodeMutation() {
  return useMutation({
    mutationFn: (body: ICreatePairingCodeRequest) => createPairingCodeRequest(body),
  });
}
