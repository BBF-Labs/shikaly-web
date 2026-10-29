import type { IShopScreen } from "@/hooks/use-shop-screen";

import { ShopView } from "./shop-view";

export function ShopScreenView({ screen, fullBleed = false }: { screen: IShopScreen; fullBleed?: boolean }) {
  if (screen.loading) {
    return (
      <p role="status" className="grid min-h-dvh place-items-center text-lg text-(--lp-muted)">
        Opening the shop…
      </p>
    );
  }

  if (screen.unavailable || !screen.view) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">This shop isn&apos;t available</h1>
        <p className="text-base text-(--lp-muted)">Check the link or scan the code at the counter again.</p>
      </main>
    );
  }

  return <ShopView {...screen.view} fullBleed={fullBleed} />;
}
