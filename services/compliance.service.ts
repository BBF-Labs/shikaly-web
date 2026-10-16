import type {
  IApiEnvelope,
  IComplianceDocument,
  IComplianceProfileRequest,
  IComplianceStatus,
  ISettlementAccountRequest,
  ISubmitVerificationResponse,
  IUploadComplianceDocumentRequest,
} from "@/interface";
import { COMPLIANCE_ENDPOINTS, PAYMENTS_ENDPOINTS, unwrapArray } from "@/lib";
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

/** `POST /v1/payments/subaccount` — sets where payouts land; needs a step-up ticket. */
export async function saveSettlementAccountRequest({
  body,
  stepUpTicket,
}: {
  body: ISettlementAccountRequest;
  stepUpTicket: string;
}): Promise<IComplianceStatus> {
  const payload = {
    account_name: body.account_name,
    account_number: body.account_number,
    settlement_bank: body.bank_code || body.momo_network || "bank",
    provider: "paystack",
  };
  const res = await Axios.post<IApiEnvelope<IComplianceStatus>>(
    PAYMENTS_ENDPOINTS.subaccount,
    payload,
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

/** `POST /v1/compliance/submit` — submits the completed draft for verification. */
export async function submitComplianceReviewRequest(businessId?: string): Promise<IComplianceStatus> {
  const res = await Axios.post<IApiEnvelope<IComplianceStatus>>(COMPLIANCE_ENDPOINTS.submit, {
    business_id: businessId ?? "",
  });
  return res.data.data;
}

/** `POST /v1/compliance/submit` — submits verification for a business. */
export async function submitComplianceVerificationRequest(businessId: string): Promise<ISubmitVerificationResponse> {
  const res = await Axios.post<IApiEnvelope<ISubmitVerificationResponse>>(COMPLIANCE_ENDPOINTS.submit, {
    business_id: businessId,
  });
  return res.data.data;
}
