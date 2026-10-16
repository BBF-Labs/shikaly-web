"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib";
import {
  generateDocumentRequest,
  getDocumentRequest,
  listDocumentsRequest,
  sendDocumentRequest,
} from "@/services/documents.service";
import type { IGenerateDocumentRequest, IListDocumentsParams, ISendDocumentRequest } from "@/interface";

/** Reads generated receipts, invoices, and credit notes with date filters. */
export function useDocumentsQuery(params: IListDocumentsParams = {}) {
  return useQuery({
    queryKey: queryKeys.documents.list(params as Record<string, unknown>),
    queryFn: () => listDocumentsRequest(params),
  });
}

/** Reads a single document and its line item snapshot by ID. */
export function useDocumentQuery(documentId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.documents.detail(documentId),
    queryFn: () => getDocumentRequest(documentId),
    enabled: enabled && !!documentId,
  });
}

/** Generates a new receipt, invoice, or refund credit note snapshot. */
export function useGenerateDocumentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IGenerateDocumentRequest) => generateDocumentRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.documents.all });
    },
  });
}

/** Sends a document directly to a recipient via email, SMS, or WhatsApp. */
export function useSendDocumentMutation() {
  return useMutation({
    mutationFn: ({ documentId, data }: { documentId: string; data: ISendDocumentRequest }) =>
      sendDocumentRequest(documentId, data),
  });
}
