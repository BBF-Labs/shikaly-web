"use client";

import { useQuery } from "@tanstack/react-query";

import { resolveShortLinkRequest } from "@/services/short-link.service";

export function useShortLinkQuery(key: string) {
  return useQuery({ queryKey: ["short-link", key], queryFn: () => resolveShortLinkRequest(key), enabled: !!key, retry: false });
}
