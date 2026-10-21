"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

import { ShopView } from "@/components/shop/shop-view";
import { useSendCustomerCartMutation, useShopCart, useShopProductsQuery, useShopQuery } from "@/hooks/use-shop";
import type { IShopCartSent } from "@/interface";

export default function ShopPage() {
  const params = useParams<{ code: string }>();
  const code = decodeURIComponent(params.code);
  const shop = useShopQuery(code);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const products = useShopProductsQuery(code, search.trim(), category);
  const cart = useShopCart(code);
  const send = useSendCustomerCartMutation(code);
  const [sent, setSent] = useState<IShopCartSent | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  if (shop.isLoading) {
    return (
      <p role="status" className="grid min-h-dvh place-items-center text-stone">
        Opening the shop…
      </p>
    );
  }

  if (shop.isError || !shop.data) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-2 px-6 text-center">
        <h1 className="text-2xl font-extrabold">This shop isn&apos;t available</h1>
        <p className="text-stone">Check the link or scan the code at the counter again.</p>
      </main>
    );
  }

  return (
    <ShopView
      shop={shop.data}
      products={products.data?.pages.flatMap((page) => page.items) ?? []}
      loading={products.isLoading}
      hasMore={!!products.hasNextPage}
      loadingMore={products.isFetchingNextPage}
      search={search}
      category={category}
      lines={cart.lines}
      totalMinor={cart.totalMinor}
      itemCount={cart.itemCount}
      sending={send.isPending}
      sendError={sendError}
      sent={sent}
      onSearch={setSearch}
      onCategory={setCategory}
      onLoadMore={() => void products.fetchNextPage()}
      onChange={cart.change}
      onSend={({ phone, note }) => {
        setSendError(null);
        send.mutate(
          {
            lines: cart.lines.map((line) => ({ product_id: line.product.id, quantity: line.quantity })),
            ...(phone.trim() ? { phone: phone.trim() } : {}),
            ...(note.trim() ? { note: note.trim() } : {}),
          },
          {
            onSuccess: (result) => {
              setSent(result);
              cart.clear();
            },
            onError: () => setSendError("We couldn't send your cart. Check your items and try again."),
          },
        );
      }}
      onNewCart={() => setSent(null)}
    />
  );
}
