import type { IApiEnvelope, IProfile } from "@/interface";
import { IDENTITY_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/me` — the signed-in person, with their authorities. */
export async function getProfileRequest(): Promise<IProfile> {
  const res = await Axios.get<IApiEnvelope<IProfile>>(IDENTITY_ENDPOINTS.me);
  return res.data.data;
}
