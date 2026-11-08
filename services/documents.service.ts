import type {
  IApiEnvelope,
  IDocument,
  IDocumentSummary,
  IGenerateDocumentRequest,
  IListDocumentsParams,
  IPage,
  ISendDocumentRequest,
} from "@/interface";
import { DOCUMENTS_ENDPOINTS, RECEIPT_ENDPOINTS, unwrapArray, unwrapPage } from "@/lib";
import Axios from "@/utils/axios";

export async function listDocumentsPageRequest(
  params: IListDocumentsParams = {},
): Promise<IPage<IDocument> & { summary?: IDocumentSummary }> {
  const res = await Axios.get<IApiEnvelope<IDocument[]>>(DOCUMENTS_ENDPOINTS.documents, {
    params,
  });
  const page = unwrapPage<IDocument>(res.data);
  const rawSummary =
    (typeof res.data?.data === "object" && res.data?.data !== null && "summary" in res.data.data
      ? (res.data.data as { summary?: IDocumentSummary }).summary
      : undefined) ??
    (res.data && "summary" in res.data ? (res.data as unknown as { summary?: IDocumentSummary }).summary : undefined);

  return {
    ...page,
    summary: rawSummary,
  };
}

export async function listDocumentsRequest(
  params: IListDocumentsParams = {},
): Promise<IDocument[] & { summary?: IDocumentSummary }> {
  const res = await Axios.get<IApiEnvelope<IDocument[]> & { summary?: IDocumentSummary }>(
    DOCUMENTS_ENDPOINTS.documents,
    {
      params,
    },
  );
  const docs = unwrapArray<IDocument>(res.data) as IDocument[] & { summary?: IDocumentSummary };
  const rawSummary =
    (typeof res.data?.data === "object" && res.data?.data !== null && "summary" in res.data.data
      ? (res.data.data as { summary?: IDocumentSummary }).summary
      : undefined) ??
    (res.data && "summary" in res.data ? res.data.summary : undefined);
  if (rawSummary) {
    docs.summary = rawSummary;
  }
  return docs;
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

