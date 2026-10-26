import type { IApiEnvelope } from "@/interface";
import { AUTH_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

export type TAvailabilityField = "email" | "phone";

export async function checkAvailabilityRequest(field: TAvailabilityField, value: string, mine: boolean): Promise<boolean> {
  const res = await Axios.get<IApiEnvelope<{ available: boolean }>>(mine ? AUTH_ENDPOINTS.myAvailability : AUTH_ENDPOINTS.availability, {
    params: { field, value },
  });
  return res.data.data.available;
}
