"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { PublicDocumentView } from "@/components/documents/public-document-view";
import { PayLoading, PayUnavailable } from "@/components/pay";
import { usePublicDocumentDownload, usePublicDocumentQuery } from "@/hooks/use-public-document";

function PublicDocument({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const signedQuery = new URLSearchParams({
    expires: searchParams.get("expires") ?? "",
    signature: searchParams.get("signature") ?? "",
  }).toString();
  const query = usePublicDocumentQuery(id, signedQuery);
  const { state, download } = usePublicDocumentDownload(query.data?.pdf_url, `${query.data?.formatted_number ?? "document"}.pdf`);

  if (query.isLoading) return <PayLoading />;
  if (query.isError || !query.data) return <PayUnavailable />;

  return <PublicDocumentView document={query.data} downloadState={state} onDownload={download} />;
}

export default function PublicDocumentPage() {
  const params = useParams<{ id: string }>();
  return (
    <Suspense fallback={<PayLoading />}>
      <PublicDocument id={params.id} />
    </Suspense>
  );
}
