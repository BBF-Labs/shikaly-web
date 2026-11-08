"use client";

import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";

import { getPublicDocumentRequest } from "@/services/public-document.service";

const RETRY_SECONDS = 3;
const MAX_ATTEMPTS = 10;

export type TDocumentDownloadState = "idle" | "preparing" | "failed";

export function usePublicDocumentQuery(id: string, signedQuery: string) {
  return useQuery({
    queryKey: ["public-document", id, signedQuery],
    queryFn: () => getPublicDocumentRequest(id, signedQuery),
    enabled: !!id && !!signedQuery,
    refetchOnWindowFocus: false,
    retry: false,
  });
}

/** Asks for the PDF; while it is still being prepared the server answers 202 and this waits and asks again. */
export function usePublicDocumentDownload(pdfUrl: string | undefined, fileName: string) {
  const [state, setState] = useState<TDocumentDownloadState>("idle");

  const download = useCallback(async () => {
    if (!pdfUrl) return;
    setState("preparing");
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      try {
        const response = await fetch(pdfUrl, { referrerPolicy: "no-referrer" });
        if (response.status === 200) {
          const href = URL.createObjectURL(await response.blob());
          const link = document.createElement("a");
          link.href = href;
          link.download = fileName;
          document.body.appendChild(link);
          link.click();
          link.remove();
          URL.revokeObjectURL(href);
          setState("idle");
          return;
        }
        if (response.status !== 202) break;
      } catch {
        break;
      }
      await new Promise((resolve) => window.setTimeout(resolve, RETRY_SECONDS * 1000));
    }
    setState("failed");
  }, [pdfUrl, fileName]);

  return { state, download };
}
