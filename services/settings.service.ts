import type { IApiEnvelope, IBusinessSettings, IUpdateSettingsRequest } from "@/interface";
import { SETTINGS_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/businesses/{business}/settings` — operational, tax, and receipt settings for the business. */
export async function getBusinessSettingsRequest(businessId: string): Promise<IBusinessSettings> {
  const res = await Axios.get<IApiEnvelope<IBusinessSettings>>(
    SETTINGS_ENDPOINTS.settings(businessId),
  );
  return res.data.data;
}

/** `PUT /v1/businesses/{business}/settings` — updates store operations and receipt configuration. */
export async function updateBusinessSettingsRequest({
  businessId,
  body,
}: {
  businessId: string;
  body: IUpdateSettingsRequest;
}): Promise<IBusinessSettings> {
  const res = await Axios.put<IApiEnvelope<IBusinessSettings>>(
    SETTINGS_ENDPOINTS.settings(businessId),
    body,
  );
  return res.data.data;
}

export async function setCashDrawerRequest({ businessId, enabled }: { businessId: string; enabled: boolean }): Promise<{ drawer_shifts: boolean }> {
  const res = await Axios.put<IApiEnvelope<{ drawer_shifts: boolean }>>(SETTINGS_ENDPOINTS.drawer(businessId), { enabled });
  return res.data.data;
}
