import type {
  IApiEnvelope,
  IBusinessLookup,
  IDeviceClaimRequest,
  IDeviceClaimResult,
} from "@/interface";
import { DEVICE_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/sync/devices/claim` (planned) — registers this browser as a till in one branch. */
export async function claimDeviceRequest(body: IDeviceClaimRequest): Promise<IDeviceClaimResult> {
  const res = await Axios.post<IApiEnvelope<IDeviceClaimResult>>(DEVICE_ENDPOINTS.claim, body);
  return res.data.data;
}

/** `GET /v1/businesses/lookup?code=` (planned) — finds a shop by its business code, before anyone signs in. */
export async function lookupBusinessRequest(code: string): Promise<IBusinessLookup> {
  const res = await Axios.get<IApiEnvelope<IBusinessLookup>>(DEVICE_ENDPOINTS.businessLookup, {
    params: { code },
  });
  return res.data.data;
}
