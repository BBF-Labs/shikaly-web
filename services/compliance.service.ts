import type {
  IApiEnvelope,
  IComplianceDocument,
  IComplianceProfileRequest,
  IComplianceStatus,
  ISettlementAccountRequest,
  IUploadComplianceDocumentRequest,
} from "@/interface";
import { COMPLIANCE_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/compliance/status` — the verification record of the business in scope. */
export async function getComplianceStatusRequest(): Promise<IComplianceStatus> {
  const res = await Axios.get<IApiEnvelope<IComplianceStatus>>(COMPLIANCE_ENDPOINTS.status);
  return res.data.data;
}

/** `PUT /v1/compliance/profile` (planned) — saves registration, tax or directors to the draft. */
export async function saveComplianceProfileRequest(
  body: IComplianceProfileRequest,
): Promise<IComplianceStatus> {
  const res = await Axios.put<IApiEnvelope<IComplianceStatus>>(COMPLIANCE_ENDPOINTS.profile, body);
  return res.data.data;
}

/** `PUT /v1/compliance/settlement-account` (planned) — sets where payouts land; needs a step-up ticket. */
export async function saveSettlementAccountRequest({
  body,
  stepUpTicket,
}: {
  body: ISettlementAccountRequest;
  stepUpTicket: string;
}): Promise<IComplianceStatus> {
  const res = await Axios.put<IApiEnvelope<IComplianceStatus>>(
    COMPLIANCE_ENDPOINTS.settlementAccount,
    body,
    { headers: { "X-Step-Up-Ticket": stepUpTicket } },
  );
  return res.data.data;
}

/** `GET /v1/compliance/documents` — the verification documents uploaded so far. */
export async function getComplianceDocumentsRequest(): Promise<IComplianceDocument[]> {
  const res = await Axios.get<IApiEnvelope<IComplianceDocument[]>>(COMPLIANCE_ENDPOINTS.documents);
  return unwrapArray<IComplianceDocument>(res.data);
}

/** `POST /v1/compliance/documents` — uploads one document as multipart form data. */
export async function uploadComplianceDocumentRequest({
  type,
  file,
  director_id,
}: IUploadComplianceDocumentRequest): Promise<IComplianceDocument> {
  const form = new FormData();
  form.append("type", type);
  form.append("file", file);
  if (director_id) form.append("director_id", director_id);
  const res = await Axios.post<IApiEnvelope<IComplianceDocument>>(COMPLIANCE_ENDPOINTS.documents, form);
  return res.data.data;
}

/** `POST /v1/compliance/review` — submits the completed draft for review. */
export async function submitComplianceReviewRequest(): Promise<IComplianceStatus> {
  const res = await Axios.post<IApiEnvelope<IComplianceStatus>>(COMPLIANCE_ENDPOINTS.review, {});
  return res.data.data;
}
