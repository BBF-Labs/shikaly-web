"use client";

import { useState } from "react";

import type { ShopViewProps } from "@/components/shop/shop-view";
import type { TCartSessionSource } from "@/interface";

import { useShopCartSession } from "./use-shop-cart-session";
import { useShopProductsQuery, useShopQuery } from "./use-shop";

export interface IShopScreen {
  loading: boolean;
  unavailable: boolean;
  view: ShopViewProps | null;
}

/** Everything a shop screen needs for one shop code: the catalogue and the shopper's live, shared cart. */
export function useShopScreen(
  code: string,
  enabled = true,
  source: Exclude<TCartSessionSource, "till"> = "phone",
  counter?: { shiftId: string | null; selfCheckout: boolean },
): IShopScreen {
  const shop = useShopQuery(code, enabled);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const products = useShopProductsQuery(code, search.trim(), category, enabled);
  const cart = useShopCartSession(code, source, enabled, counter?.shiftId ?? null);

  if (!enabled) return { loading: false, unavailable: false, view: null };
  if (shop.isLoading) return { loading: true, unavailable: false, view: null };
  if (shop.isError || !shop.data) return { loading: false, unavailable: true, view: null };

  return {
    loading: false,
    unavailable: false,
    view: {
      shop: shop.data,
      products: products.data?.pages.flatMap((page) => page.items) ?? [],
      loading: products.isLoading,
      hasMore: !!products.hasNextPage,
      loadingMore: products.isFetchingNextPage,
      search,
      category,
      lines: cart.lines,
      totalMinor: cart.totalMinor,
      itemCount: cart.itemCount,
      status: cart.status,
      needsPharmacist: cart.needsPharmacist,
      approved: cart.approved,
      locked: cart.locked,
      canCancel: cart.canCancel,
      showSent: cart.showSent,
      notice: cart.notice,
      selfCheckout: counter ? counter.selfCheckout : shop.data.self_checkout,
      paying: cart.payingNow,
      sending: cart.submitting,
      sendError: cart.error,
      onSearch: setSearch,
      onCategory: setCategory,
      onLoadMore: () => void products.fetchNextPage(),
      onChange: cart.change,
      onSend: (details) => void cart.submit(details),
      onPay: (phone) => void cart.pay(phone),
      onCancel: () => void cart.cancel(),
      onKeepShopping: cart.keepShopping,
      onDismissNotice: cart.dismissNotice,
    },
  };
}
