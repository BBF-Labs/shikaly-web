"use client";

import { useInfiniteQuery, useMutation, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { IShopProduct } from "@/interface";
import { getShopProductsRequest, getShopRequest, sendCustomerCartRequest } from "@/services/shop.service";

export function useShopQuery(code: string) {
  return useQuery({ queryKey: ["shop", code], queryFn: () => getShopRequest(code), retry: false, refetchOnWindowFocus: false });
}

export function useShopProductsQuery(code: string, search: string, category: string | null) {
  return useInfiniteQuery({
    queryKey: ["shop", code, "products", search, category],
    queryFn: ({ pageParam }) => getShopProductsRequest(code, { q: search || undefined, category: category ?? undefined, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (last.has_more ? pages.length + 1 : undefined),
    retry: false,
  });
}

export function useSendCustomerCartMutation(code: string) {
  return useMutation({ mutationFn: (body: Parameters<typeof sendCustomerCartRequest>[1]) => sendCustomerCartRequest(code, body) });
}

export interface IShopCartLine {
  product: IShopProduct;
  quantity: number;
}

/** The customer's cart, kept in this browser tab until they send it to the cashier. */
export function useShopCart(code: string) {
  const storageKey = `shikaly_shop_cart_${code}`;
  const [lines, setLines] = useState<IShopCartLine[]>([]);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      if (saved) setLines(JSON.parse(saved) as IShopCartLine[]);
    } catch {
      setLines([]);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(lines));
    } catch {
      // Private browsing can block storage; the cart still works until the tab closes.
    }
  }, [lines, storageKey]);

  const change = useCallback((product: IShopProduct, delta: number) => {
    setLines((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      const quantity = (existing?.quantity ?? 0) + delta;
      if (quantity <= 0) return current.filter((line) => line.product.id !== product.id);
      if (existing) return current.map((line) => (line.product.id === product.id ? { ...line, quantity } : line));
      return [...current, { product, quantity }];
    });
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const totalMinor = useMemo(() => lines.reduce((sum, line) => sum + line.product.price_minor * line.quantity, 0), [lines]);
  const itemCount = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines]);

  return { lines, change, clear, totalMinor, itemCount };
}
