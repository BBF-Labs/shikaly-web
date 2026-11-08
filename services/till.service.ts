import type {
  IApiEnvelope,
  ITillChanges,
  ITillClaimPreview,
  ITillClaimRequest,
  ITillClaimResult,
  ITillPinLoginRequest,
  ITillPinLoginResult,
  ITillProduct,
  ITillSectionResponse,
  TTillSection,
} from "@/interface";
import { normalizePairingCode, TILL_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/till/claim/preview` — which business and branch a pairing code belongs to. */
export async function previewTillClaimRequest(code: string): Promise<ITillClaimPreview> {
  const res = await Axios.post<IApiEnvelope<ITillClaimPreview>>(TILL_ENDPOINTS.claimPreview, {
    code: normalizePairingCode(code),
  });
  return res.data.data;
}

/** `POST /v1/till/claim` — pairs this browser and returns its device token once. */
export async function claimTillRequest(body: ITillClaimRequest): Promise<ITillClaimResult> {
  const res = await Axios.post<IApiEnvelope<ITillClaimResult>>(TILL_ENDPOINTS.claim, {
    ...body,
    code: normalizePairingCode(body.code),
  });
  return res.data.data;
}

/** `GET /v1/till/bootstrap?section=` — one section of the till's offline data. */
export async function getTillSectionRequest({
  section,
  page,
  deviceToken,
}: {
  section: TTillSection;
  page?: number;
  deviceToken: string;
}): Promise<ITillSectionResponse<Record<string, unknown>>> {
  const res = await Axios.get<IApiEnvelope<ITillSectionResponse<Record<string, unknown>>>>(TILL_ENDPOINTS.bootstrap, {
    params: page ? { section, page } : { section },
    headers: { "X-Device-Token": deviceToken },
  });
  return res.data.data;
}

/** `GET /v1/till/bootstrap?section=products&page=` — one page of the catalogue. */
export async function getTillProductsPageRequest({
  page,
  deviceToken,
}: {
  page: number;
  deviceToken: string;
}): Promise<ITillSectionResponse<{ items: ITillProduct[] }>> {
  const res = await Axios.get<IApiEnvelope<ITillSectionResponse<{ items: ITillProduct[] }>>>(TILL_ENDPOINTS.bootstrap, {
    params: { section: "products", page },
    headers: { "X-Device-Token": deviceToken },
  });
  return res.data.data;
}

/** `GET /v1/till/bootstrap/changes?since=` — which sections changed since the till's cursor. */
export async function getTillChangesRequest({
  since,
  deviceToken,
}: {
  since: string | null;
  deviceToken: string;
}): Promise<ITillChanges> {
  const res = await Axios.get<IApiEnvelope<ITillChanges>>(TILL_ENDPOINTS.bootstrapChanges, {
    params: since ? { since } : undefined,
    headers: { "X-Device-Token": deviceToken },
  });
  return res.data.data;
}

/** `POST /v1/till/pin-login` — a cashier's phone and PIN on this paired till. */
export async function tillPinLoginRequest(body: ITillPinLoginRequest): Promise<ITillPinLoginResult> {
  const res = await Axios.post<IApiEnvelope<ITillPinLoginResult>>(TILL_ENDPOINTS.pinLogin, body);
  return res.data.data;
}
