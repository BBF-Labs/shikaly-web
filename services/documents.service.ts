import type {
  IApiEnvelope,
  IGenerateDocumentRequest,
  IListDocumentsParams,
  ISendDocumentRequest,
} from "@/interface";
import { DOCUMENTS_ENDPOINTS, RECEIPT_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

/** `GET /v1/documents` — lists generated documents (receipts, invoices, credit notes). */
export async function listDocumentsRequest(params: IListDocumentsParams = {}): Promise<unknown[]> {
  const res = await Axios.get<IApiEnvelope<unknown[]>>(DOCUMENTS_ENDPOINTS.documents, {
    params,
  });
  return unwrapArray(res.data);
}

/** `POST /v1/documents/generate` — generates a formal document snapshot from a source transaction. */
export async function generateDocumentRequest(data: IGenerateDocumentRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(DOCUMENTS_ENDPOINTS.generate, data);
  return res.data.data;
}

/** `GET /v1/documents/{id}` — retrieves a single document's metadata and line items. */
export async function getDocumentRequest(documentId: string): Promise<unknown> {
  const res = await Axios.get<IApiEnvelope<unknown>>(DOCUMENTS_ENDPOINTS.document(documentId));
  return res.data.data;
}

/** `GET /v1/documents/{id}/pdf` — downloads or streams the printable PDF of a document. */
export async function getDocumentPdfRequest(documentId: string): Promise<Blob> {
  const res = await Axios.get(DOCUMENTS_ENDPOINTS.pdf(documentId), {
    responseType: "blob",
  });
  return res.data;
}

/** `POST /v1/documents/{id}/send` — dispatches document via SMS, email, or WhatsApp. */
export async function sendDocumentRequest(documentId: string, data: ISendDocumentRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(DOCUMENTS_ENDPOINTS.send(documentId), data);
  return res.data.data;
}

/** `GET /v1/documents/receipts/{receipt}/pdf` — downloads or streams the printable PDF of a receipt. */
export async function getReceiptPdfRequest(receipt: string): Promise<Blob> {
  const res = await Axios.get(RECEIPT_ENDPOINTS.pdf(receipt), {
    responseType: "blob",
  });
  return res.data;
}
