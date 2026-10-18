import type {
  IApiEnvelope,
  IDocument,
  IGenerateDocumentRequest,
  IListDocumentsParams,
  ISendDocumentRequest,
} from "@/interface";
import { DOCUMENTS_ENDPOINTS, RECEIPT_ENDPOINTS, unwrapArray } from "@/lib";
import Axios from "@/utils/axios";

export async function listDocumentsRequest(params: IListDocumentsParams = {}): Promise<IDocument[]> {
  const res = await Axios.get<IApiEnvelope<IDocument[]>>(DOCUMENTS_ENDPOINTS.documents, {
    params,
  });
  return unwrapArray<IDocument>(res.data);
}

export async function generateDocumentRequest(data: IGenerateDocumentRequest): Promise<IDocument> {
  const res = await Axios.post<IApiEnvelope<IDocument>>(DOCUMENTS_ENDPOINTS.generate, data);
  return res.data.data;
}

export async function getDocumentRequest(documentId: string): Promise<IDocument> {
  const res = await Axios.get<IApiEnvelope<IDocument>>(DOCUMENTS_ENDPOINTS.document(documentId));
  return res.data.data;
}

export async function getDocumentPdfRequest(documentId: string): Promise<Blob> {
  const res = await Axios.get(DOCUMENTS_ENDPOINTS.pdf(documentId), {
    responseType: "blob",
  });
  return res.data;
}

export async function sendDocumentRequest(documentId: string, data: ISendDocumentRequest): Promise<unknown> {
  const res = await Axios.post<IApiEnvelope<unknown>>(DOCUMENTS_ENDPOINTS.send(documentId), data);
  return res.data.data;
}

export async function getReceiptPdfRequest(receipt: string): Promise<Blob> {
  const res = await Axios.get(RECEIPT_ENDPOINTS.pdf(receipt), {
    responseType: "blob",
  });
  return res.data;
}

