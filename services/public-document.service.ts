import type { IApiEnvelope, IPublicDocument } from "@/interface";
import { PUBLIC_DOCUMENT_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/public/documents/{id}` — signed link, no sign-in; the document a customer was sent. */
export async function getPublicDocumentRequest(id: string, signedQuery: string): Promise<IPublicDocument> {
  const res = await Axios.get<IApiEnvelope<IPublicDocument>>(`${PUBLIC_DOCUMENT_ENDPOINTS.show(id)}?${signedQuery}`);
  return res.data.data;
}
