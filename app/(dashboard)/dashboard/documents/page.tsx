"use client";

import { useState } from "react";
import { toast } from "sonner";

import { DashboardSkeleton, DocumentsView } from "@/components/dashboard";
import {
  useDocumentPdfMutation,
  useDocumentsPageQuery,
  useGenerateDocumentMutation,
  useSendDocumentMutation,
} from "@/hooks/use-documents";
import { useBusinessesQuery } from "@/hooks/use-tenancy";
import type { IGenerateDocumentRequest } from "@/interface";
import { describeRequestError, downloadReceiptBlob, useScopeStore } from "@/lib";

export default function DocumentsPage() {
  const businessId = useScopeStore((state) => state.businessId);
  const branchId = useScopeStore((state) => state.branchId);
  const businesses = useBusinessesQuery();
  const membership = businesses.data?.find((candidate) => candidate.id === businessId);
  const role = membership?.role ?? "owner";

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [kindFilter, setKindFilter] = useState("all");

  const documentsQuery = useDocumentsPageQuery({
    page,
    per_page: pageSize,
    search: searchQuery.trim() || undefined,
    kind: kindFilter !== "all" ? kindFilter : undefined,
    branch_id: branchId && branchId !== "all" ? branchId : undefined,
  });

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
      documents={documentsQuery.data?.items ?? []}
      summary={documentsQuery.data?.summary}
      isLoading={businesses.isLoading || documentsQuery.isLoading}
      currentPage={page}
      pageSize={pageSize}
      totalItems={documentsQuery.data?.total}
      onPageChange={setPage}
      onPageSizeChange={(newSize) => {
        setPageSize(newSize);
        setPage(1);
      }}
      searchQuery={searchQuery}
      onSearchChange={(q) => {
        setSearchQuery(q);
        setPage(1);
      }}
      kindFilter={kindFilter}
      onKindFilterChange={(k) => {
        setKindFilter(k);
        setPage(1);
      }}
      onDownloadPdf={handleDownloadPdf}
      onSendDocument={handleSendDocument}
      onGenerateDocument={handleGenerateDocument}
      isDownloadingPdf={downloadPdfMutation.isPending}
    />
  );
}
