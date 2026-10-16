import type { IApiEnvelope, IStepUpRequest, IStepUpTicket } from "@/interface";
import { AUTH_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/auth/step-up` — re-confirms the signed-in person and returns a single-use ticket. */
export async function stepUpRequest(body: IStepUpRequest): Promise<IStepUpTicket> {
  const res = await Axios.post<IApiEnvelope<IStepUpTicket>>(AUTH_ENDPOINTS.stepUp, body);
  return res.data.data;
}
