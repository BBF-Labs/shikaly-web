"use client";

import { useParams } from "next/navigation";

import { ShopScreenView } from "@/components/shop/shop-screen-view";
import { useShopScreen } from "@/hooks/use-shop-screen";

export default function ShopPage() {
  const params = useParams<{ code: string }>();
  const screen = useShopScreen(decodeURIComponent(params.code));
  return <ShopScreenView screen={screen} />;
}
