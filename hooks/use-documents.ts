"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  IDocument,
  IDocumentSummary,
  IGenerateDocumentRequest,
  IListDocumentsParams,
  IPage,
  ISendDocumentRequest,
} from "@/interface";
import { queryKeys } from "@/lib";
import { issueTransferDocumentRequest } from "@/services/inventory.service";
import {
  generateDocumentRequest,
  getDocumentPdfRequest,
  getDocumentRequest,
  getReceiptPdfRequest,
  listDocumentsPageRequest,
  listDocumentsRequest,
  sendDocumentRequest,
} from "@/services/documents.service";

export function useDocumentsPageQuery(params: IListDocumentsParams = {}) {
  return useQuery<IPage<IDocument> & { summary?: IDocumentSummary }>({
    queryKey: queryKeys.documents.list(params as Record<string, unknown>),
    queryFn: () => listDocumentsPageRequest(params),
  });
}

export function useDocumentsQuery(params: IListDocumentsParams = {}) {
  return useQuery<IDocument[]>({
    queryKey: queryKeys.documents.list(params as Record<string, unknown>),
    queryFn: () => listDocumentsRequest(params),
  });
}

export function useDocumentQuery(documentId: string, enabled = true) {
  return useQuery<IDocument>({
    queryKey: queryKeys.documents.detail(documentId),
    queryFn: () => getDocumentRequest(documentId),
    enabled: enabled && !!documentId,
  });
}

export function useGenerateDocumentMutation() {
  const queryClient = useQueryClient();
  return useMutation<IDocument, Error, IGenerateDocumentRequest>({
    mutationFn: (data: IGenerateDocumentRequest) =>
      generateDocumentRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
  });
}

export function useSendDocumentMutation() {
  return useMutation<
    unknown,
    Error,
    { documentId: string; data: ISendDocumentRequest }
  >({
    mutationFn: ({
      documentId,
      data,
    }: {
      documentId: string;
      data: ISendDocumentRequest;
    }) => sendDocumentRequest(documentId, data),
  });
}

export function useDocumentPdfMutation() {
  return useMutation<Blob, Error, string>({
    mutationFn: async (idOrReceipt: string) => {
      try {
        return await getDocumentPdfRequest(idOrReceipt);
      } catch {
        return await getReceiptPdfRequest(idOrReceipt);
      }
    },
  });
}

/** Has the backend issue a stock transfer's waybill and fetches its PDF. */
export function useDownloadWaybillMutation() {
  return useMutation({
    mutationFn: async (transferId: string) => {
      const document = await issueTransferDocumentRequest(transferId);
      const blob = await getDocumentPdfRequest(document.id);
      return { blob, number: document.formatted_number };
    },
  });
}
