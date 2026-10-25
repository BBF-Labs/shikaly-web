import type { IApiEnvelope } from "@/interface";
import { SHORT_LINK_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/short-links/{key}`: where a texted short code leads. */
export async function resolveShortLinkRequest(key: string): Promise<{ url: string }> {
  const res = await Axios.get<IApiEnvelope<{ url: string }>>(SHORT_LINK_ENDPOINTS.one(key));
  return res.data.data;
}
