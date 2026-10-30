import type {
  IApiEnvelope,
  ICreatePairingCodeRequest,
  IRevokeDeviceResult,
  ITillPairingCode,
  IRegisterDeviceRequest,
  ISyncBatchRequest,
  ISyncBatchResponse,
  ISyncDeltasResponse,
  ISyncManifest,
  ISyncDevice,
  ISyncStatus,
  IUpdateDeviceSettingsRequest,
} from "@/interface";
import { SYNC_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/sync/devices` — pairs and registers a POS till terminal for sync. */
export async function registerSyncDeviceRequest(data: IRegisterDeviceRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.devices, data);
  return res.data.data;
}

/** `GET /v1/sync/devices` — lists paired till devices and their sync status. */
export async function listSyncDevicesRequest(params?: { business_id?: string }): Promise<ISyncStatus[]> {
  const res = await Axios.get<IApiEnvelope<ISyncStatus[]>>(SYNC_ENDPOINTS.devices, { params });
  return unwrapArray(res.data);
}

/** `GET /v1/sync/devices/{id}` — retrieves paired till device heartbeat and configuration. */
export async function getSyncDeviceRequest(deviceId: string): Promise<ISyncDevice> {
  const res = await Axios.get<IApiEnvelope<ISyncDevice>>(SYNC_ENDPOINTS.device(deviceId));
  return res.data.data;
}

// `PATCH /v1/sync/devices/{id}`: saves a till's settings (its receipt paper width).
export async function updateSyncDeviceRequest(
  deviceId: string,
  data: IUpdateDeviceSettingsRequest,
): Promise<ISyncDevice> {
  const res = await Axios.patch<IApiEnvelope<ISyncDevice>>(SYNC_ENDPOINTS.device(deviceId), data);
  return res.data.data;
}

/** `DELETE /v1/sync/devices/{id}` — revokes a till; it wipes its local data on its next contact. */
export async function revokeSyncDeviceRequest(deviceId: string): Promise<IRevokeDeviceResult> {
  const res = await Axios.delete<IApiEnvelope<IRevokeDeviceResult>>(SYNC_ENDPOINTS.device(deviceId));
  return res.data.data;
}

/** `POST /v1/sync/devices/pairing-codes` — a one-time code a new till types in or scans. */
export async function createPairingCodeRequest(body: ICreatePairingCodeRequest): Promise<ITillPairingCode> {
  const res = await Axios.post<IApiEnvelope<ITillPairingCode>>(SYNC_ENDPOINTS.pairingCodes, body);
  return res.data.data;
}

/** `POST /v1/sync/push` — pushes queued offline transaction operations to backend. */
export async function pushSyncOperationsRequest(data: unknown): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.push, data);
  return res.data.data;
}

/** `POST /v1/sync/operations` — pushes a batch of offline operations with conflict resolution. */
export async function syncOperationsRequest(data: ISyncBatchRequest): Promise<ISyncBatchResponse> {
  const res = await Axios.post<IApiEnvelope<ISyncBatchResponse>>(SYNC_ENDPOINTS.operations, data);
  return res.data.data;
}

/** `GET /v1/sync/pull` — pulls server deltas to update local SQLite/IndexedDB store. */
export async function pullSyncOperationsRequest(params?: Record<string, unknown>): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.pull, { params });
  return res.data.data;
}

/** `GET /v1/sync/manifest` — retrieves initial bootstrap sync checkpoint and metadata. */
export async function getSyncManifestRequest(params?: { device_id?: string; business_id?: string }): Promise<ISyncManifest> {
  const res = await Axios.get<IApiEnvelope<ISyncManifest>>(SYNC_ENDPOINTS.manifest, { params });
  return res.data.data;
}

/** `GET /v1/sync/deltas` — pulls incremental synchronization deltas after a given checkpoint. */
export async function getSyncDeltasRequest(params?: { checkpoint?: string; limit?: number; device_id?: string; business_id?: string }): Promise<ISyncDeltasResponse> {
  const res = await Axios.get<IApiEnvelope<ISyncDeltasResponse>>(SYNC_ENDPOINTS.deltas, { params });
  return res.data.data;
}

/** `GET /v1/sync/status` — checks synchronization replication state and pending sequence. */
export async function getSyncStatusRequest(): Promise<ISyncStatus> {
  const res = await Axios.get<IApiEnvelope<ISyncStatus>>(SYNC_ENDPOINTS.status);
  return res.data.data;
}

