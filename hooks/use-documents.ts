"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type {
  IDocument,
  IGenerateDocumentRequest,
  IListDocumentsParams,
  ISendDocumentRequest,
} from "@/interface";
import { queryKeys } from "@/lib";
import {
  generateDocumentRequest,
  getDocumentPdfRequest,
  getDocumentRequest,
  getReceiptPdfRequest,
  listDocumentsRequest,
  sendDocumentRequest,
} from "@/services/documents.service";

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
    mutationFn: (data: IGenerateDocumentRequest) => generateDocumentRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
  });
}

export function useSendDocumentMutation() {
  return useMutation<unknown, Error, { documentId: string; data: ISendDocumentRequest }>({
    mutationFn: ({ documentId, data }: { documentId: string; data: ISendDocumentRequest }) =>
      sendDocumentRequest(documentId, data),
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

