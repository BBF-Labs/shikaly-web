"use client";

import { useState } from "react";
import { toast } from "sonner";

import { DashboardSkeleton, DocumentsView } from "@/components/dashboard";
import {
  useDocumentPdfMutation,
  useDocumentsQuery,
  useGenerateDocumentMutation,
  useSendDocumentMutation,
} from "@/hooks/use-documents";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IGenerateDocumentRequest, TDocumentKind } from "@/interface";
import { describeRequestError, downloadReceiptBlob, useScopeStore } from "@/lib";

export default function DocumentsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const [kindFilter, setKindFilter] = useState<TDocumentKind | undefined>();

  const documentsQuery = useDocumentsQuery(
    kindFilter ? { kind: kindFilter, branch_id: branchId || undefined } : { branch_id: branchId || undefined }
  );

  const downloadPdfMutation = useDocumentPdfMutation();
  const sendDocumentMutation = useSendDocumentMutation();
  const generateDocumentMutation = useGenerateDocumentMutation();

  const handleDownloadPdf = async (documentId: string, formattedNumber: string) => {
    try {
      const blob = await downloadPdfMutation.mutateAsync(documentId);
      downloadReceiptBlob(blob, `document-${formattedNumber.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`);
      toast.success(`Downloaded ${formattedNumber}`);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to download document PDF");
      throw error;
    }
  };

  const handleSendDocument = async (
    documentId: string,
    channel: "email" | "sms" | "whatsapp",
    recipient: string
  ) => {
    try {
      await sendDocumentMutation.mutateAsync({
        documentId,
        data: {
          channel,
          recipient,
        },
      });
      toast.success(`Document dispatched via ${channel.toUpperCase()}`);
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to send document");
      throw error;
    }
  };

  const handleGenerateDocument = async (data: IGenerateDocumentRequest) => {
    try {
      await generateDocumentMutation.mutateAsync({
        ...data,
        branch_id: data.branch_id || branchId || undefined,
      });
      toast.success("Document issued successfully");
    } catch (error) {
      const msg = describeRequestError(error);
      toast.error(msg || "Failed to generate document");
      throw error;
    }
  };

  if (businesses.isLoading && !businesses.data) {
    return <DashboardSkeleton />;
  }

  return (
    <DocumentsView
      role={role}
      documents={documentsQuery.data ?? []}
      summary={(documentsQuery.data as { summary?: import("@/interface").IDocumentSummary } | undefined)?.summary}
      isLoading={businesses.isLoading || documentsQuery.isLoading}
      onDownloadPdf={handleDownloadPdf}
      onSendDocument={handleSendDocument}
      onGenerateDocument={handleGenerateDocument}
      isDownloadingPdf={downloadPdfMutation.isPending}
    />
  );
}
