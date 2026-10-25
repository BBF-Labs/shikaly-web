"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";

import { PayLoading, PayUnavailable } from "@/components/pay";
import { useShortLinkQuery } from "@/hooks/use-short-link";

export default function ShortLinkPage() {
  const params = useParams<{ code: string }>();
  const query = useShortLinkQuery(params.code);
  const url = query.data?.url;

  useEffect(() => {
    if (url && /^https?:\/\//i.test(url)) window.location.replace(url);
  }, [url]);

  if (query.isError) return <PayUnavailable />;
  return <PayLoading />;
}
