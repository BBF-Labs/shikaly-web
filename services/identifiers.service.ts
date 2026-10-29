import type {
  IApiEnvelope,
  IGenerateIdentifiersRequest,
  IGeneratedIdentifiers,
  IIdentifierTemplate,
  IIdentifierTemplatePreview,
  IPreviewIdentifierTemplateRequest,
  IUpdateIdentifierTemplatesRequest,
} from "@/interface";
import { IDENTIFIER_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `POST /v1/identifiers/generate` — SKUs, barcodes, batch, invoice or reference numbers from the business's templates. */
export async function generateIdentifiersRequest(
  body: IGenerateIdentifiersRequest,
): Promise<IGeneratedIdentifiers> {
  const res = await Axios.post<IApiEnvelope<IGeneratedIdentifiers>>(IDENTIFIER_ENDPOINTS.generate, body);
  return res.data.data;
}

/** `GET /v1/identifiers/templates` — the numbering template in force for every identifier type, with its next value. */
export async function getIdentifierTemplatesRequest(): Promise<IIdentifierTemplate[]> {
  const res = await Axios.get<IApiEnvelope<IIdentifierTemplate[]>>(IDENTIFIER_ENDPOINTS.templates);
  return unwrapArray<IIdentifierTemplate>(res.data);
}

/** `PUT /v1/identifiers/templates` — saves business templates; an empty template restores the default. */
export async function updateIdentifierTemplatesRequest(
  body: IUpdateIdentifierTemplatesRequest,
): Promise<IIdentifierTemplate[]> {
  const res = await Axios.put<IApiEnvelope<IIdentifierTemplate[]>>(IDENTIFIER_ENDPOINTS.templates, body);
  return unwrapArray<IIdentifierTemplate>(res.data);
}

/** `POST /v1/identifiers/templates/preview` — validates a draft template and renders its next value. */
export async function previewIdentifierTemplateRequest(
  body: IPreviewIdentifierTemplateRequest,
): Promise<IIdentifierTemplatePreview> {
  const res = await Axios.post<IApiEnvelope<IIdentifierTemplatePreview>>(IDENTIFIER_ENDPOINTS.previewTemplate, body);
  return res.data.data;
}
