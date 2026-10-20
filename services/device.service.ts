import type {
  IApiEnvelope,
  IDeviceClaimRequest,
  IDeviceClaimResult,
} from "@/interface";
import { DEVICE_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

export async function claimDeviceRequest(body: IDeviceClaimRequest): Promise<IDeviceClaimResult> {
  const payload = {
    business_id: body.business_id,
    branch_id: body.branch_id,
    name: body.name,
    mode: body.mode ?? "cloud",
    app_version: "1.0.0",
    platform: body.platform ?? "web",
  };
  const res = await Axios.post<IApiEnvelope<any>>(DEVICE_ENDPOINTS.claim, payload);
  const data = res.data.data;
  const rawDevice = data?.device ?? data;
  return {
    device: {
      id: rawDevice.id,
      business_id: rawDevice.business_id,
      branch_id: rawDevice.branch_id,
      name: rawDevice.name,
      status: rawDevice.is_revoked || rawDevice.status === "revoked" ? "revoked" : "active",
      paired_at: rawDevice.registered_at ?? rawDevice.paired_at ?? new Date().toISOString(),
    },
    device_token: data?.device_token ?? rawDevice.id,
    pin_length: data?.pin_length ?? null,
  };
}
