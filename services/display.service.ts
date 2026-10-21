import type { IApiEnvelope, IDisplayPairResult, IDisplayPairing, IDisplaySnapshot, IDisplayState, IDisplayStatus } from "@/interface";
import { DISPLAY_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

export async function pairDisplayRequest(code: string): Promise<IDisplayPairResult> {
  const res = await Axios.post<IApiEnvelope<IDisplayPairResult>>(DISPLAY_ENDPOINTS.pair, { code });
  return res.data.data;
}

export async function getDisplayStateRequest(token: string): Promise<IDisplaySnapshot> {
  const res = await Axios.get<IApiEnvelope<IDisplaySnapshot>>(DISPLAY_ENDPOINTS.state, { headers: { "X-Display-Token": token } });
  return res.data.data;
}

export async function startDisplayPairingRequest(deviceId: string, branchId: string | null): Promise<IDisplayPairing> {
  const res = await Axios.post<IApiEnvelope<IDisplayPairing>>(DISPLAY_ENDPOINTS.start, { device_id: deviceId, ...(branchId ? { branch_id: branchId } : {}) });
  return res.data.data;
}

export async function getDisplayStatusRequest(session: string): Promise<IDisplayStatus> {
  const res = await Axios.get<IApiEnvelope<IDisplayStatus>>(DISPLAY_ENDPOINTS.status(session));
  return res.data.data;
}

export async function pushDisplayStateRequest(session: string, state: IDisplayState): Promise<void> {
  await Axios.put(DISPLAY_ENDPOINTS.push(session), state);
}

export async function endDisplayRequest(session: string): Promise<void> {
  await Axios.delete(DISPLAY_ENDPOINTS.end(session));
}
