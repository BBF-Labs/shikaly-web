"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { getShopProductsRequest, getShopRequest } from "@/services/shop.service";

export function useShopQuery(code: string, enabled = true) {
  return useQuery({ queryKey: ["shop", code], queryFn: () => getShopRequest(code), enabled, retry: false, refetchOnWindowFocus: false });
}

export function useShopProductsQuery(code: string, search: string, category: string | null, enabled = true) {
  return useInfiniteQuery({
    enabled,
    queryKey: ["shop", code, "products", search, category],
    queryFn: ({ pageParam }) => getShopProductsRequest(code, { q: search || undefined, category: category ?? undefined, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.has_more ? pages.length + 1 : undefined),
    retry: false,
  });
}
