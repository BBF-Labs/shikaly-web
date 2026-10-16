import type { IApiEnvelope, IRegisterDeviceRequest } from "@/interface";
import { SYNC_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/sync/devices` — pairs and registers a POS till terminal for sync. */
export async function registerSyncDeviceRequest(data: IRegisterDeviceRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.devices, data);
  return res.data.data;
}

/** `GET /v1/sync/devices` — lists paired till devices and their sync status. */
export async function listSyncDevicesRequest(): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(SYNC_ENDPOINTS.devices);
  return unwrapArray(res.data);
}

/** `GET /v1/sync/devices/{id}` — retrieves paired till device heartbeat and configuration. */
export async function getSyncDeviceRequest(deviceId: string): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.device(deviceId));
  return res.data.data;
}

/** `POST /v1/sync/devices/{id}/revoke` — unpairs and revokes terminal device authorization. */
export async function revokeSyncDeviceRequest(deviceId: string): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.revokeDevice(deviceId));
  return res.data.data;
}

/** `POST /v1/sync/push` — pushes queued offline transaction operations to backend. */
export async function pushSyncOperationsRequest(data: unknown): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.push, data);
  return res.data.data;
}

/** `GET /v1/sync/pull` — pulls server deltas to update local SQLite/IndexedDB store. */
export async function pullSyncOperationsRequest(params?: Record<string, unknown>): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.pull, { params });
  return res.data.data;
}

/** `GET /v1/sync/status` — checks synchronization replication state and pending sequence. */
export async function getSyncStatusRequest(): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(SYNC_ENDPOINTS.status);
  return res.data.data;
}
