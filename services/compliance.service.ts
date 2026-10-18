import type {
  IApiEnvelope,
  IComplianceDocument,
  IComplianceExportRecord,
  IComplianceProfileRequest,
  IComplianceReviewResponse,
  IComplianceStatus,
  IReviewComplianceRequest,
  ISettlementAccountRequest,
  ISubmitVerificationResponse,
  IUploadComplianceDocumentRequest,
  TComplianceStep,
  TPaymentChannel,
  TVerificationStatus,
} from "@/interface";
import { COMPLIANCE_ENDPOINTS, PAYMENTS_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

const DEFAULT_CHANNELS: Record<TPaymentChannel, boolean> = {
  cash: true,
  manual_momo: true,
  card: false,
  automated_momo: false,
  bank_settlement: false,
};

const DEFAULT_STEPS: Record<TComplianceStep, boolean> = {
  business_registration: false,
  tax: false,
  directors: false,
  settlement_account: false,
};

function normalizeComplianceStatus(
  raw: (Partial<IComplianceStatus> & { can_accept_live_payments?: boolean }) | undefined,
): IComplianceStatus {
  if (!raw) {
    return {
      status: "not_started",
      steps: DEFAULT_STEPS,
      business_registration: null,
      tax: null,
      directors: [],
      settlement_account: null,
      channels: DEFAULT_CHANNELS,
      review_notes: [],
      timeline: [],
      submitted_at: null,
      decided_at: null,
    };
  }

  const isApproved = raw.status === "approved" || (raw.status as string) === "verified";
  const status: TVerificationStatus =
    (raw.status as string) === "verified"
      ? "approved"
      : (raw.status ?? "not_started");

  return {
    status,
    steps: {
      ...DEFAULT_STEPS,
      ...(raw.steps ?? {}),
    },
    business_registration: raw.business_registration ?? null,
    tax: raw.tax ?? null,
    directors: raw.directors ?? [],
    settlement_account: raw.settlement_account ?? null,
    channels: {
      cash: true,
      manual_momo: true,
      card: isApproved || Boolean(raw.can_accept_live_payments || raw.channels?.card),
      automated_momo: isApproved || Boolean(raw.can_accept_live_payments || raw.channels?.automated_momo),
      bank_settlement: isApproved || Boolean(raw.can_accept_live_payments || raw.channels?.bank_settlement),
      ...(raw.channels ?? {}),
    },
    review_notes: raw.review_notes ?? [],
    timeline: raw.timeline ?? [],
    submitted_at: raw.submitted_at ?? null,
    decided_at: raw.decided_at ?? null,
  };
}

/** `GET /v1/compliance/status` — the verification record of the business in scope. */
export async function getComplianceStatusRequest(): Promise<IComplianceStatus> {
  const res = await Axios.get<IApiEnvelope<IComplianceStatus>>(COMPLIANCE_ENDPOINTS.status);
  return normalizeComplianceStatus(res.data?.data);
}

/** `PUT /v1/compliance/profile` (planned) — saves registration, tax or directors to the draft. */
export async function saveComplianceProfileRequest(
  body: IComplianceProfileRequest,
): Promise<IComplianceStatus> {
  const res = await Axios.put<IApiEnvelope<IComplianceStatus>>(COMPLIANCE_ENDPOINTS.profile, body);
  return normalizeComplianceStatus(res.data?.data);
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

/** `POST /v1/compliance/review` — platform reviewer approval or rejection of KYC compliance submission. */
export async function reviewComplianceRequest(body: IReviewComplianceRequest): Promise<IComplianceReviewResponse> {
  const res = await Axios.post<IApiEnvelope<IComplianceReviewResponse>>(COMPLIANCE_ENDPOINTS.review, body);
  return res.data.data;
}

/** `GET /v1/compliance/export` — exports complete compliance audit record with verification trail and documents. */
export async function exportComplianceRecordRequest(): Promise<IComplianceExportRecord> {
  const res = await Axios.get<IApiEnvelope<IComplianceExportRecord>>(COMPLIANCE_ENDPOINTS.export);
  return res.data.data;
}

/** `GET /v1/compliance/taxes` — retrieves computed statutory taxes (GRA VAT, NHIL, GETFund, COVID-19 levy). */
export async function getComplianceTaxesRequest(params: {
  amount_minor: number;
  vat_registered?: boolean;
}): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(COMPLIANCE_ENDPOINTS.taxes, { params });
  return unwrapArray(res.data);
}
