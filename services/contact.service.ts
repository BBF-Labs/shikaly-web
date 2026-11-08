import type { IApiEnvelope, IContactReceipt, IContactRequest } from "@/interface";
import { CONTACT_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/contact-requests` — sends the visitor an acknowledgement and tells the team. */
export async function sendContactRequest(body: IContactRequest): Promise<IContactReceipt> {
  const res = await Axios.post<IApiEnvelope<IContactReceipt>>(CONTACT_ENDPOINTS.request, body);
  return res.data.data;
}
