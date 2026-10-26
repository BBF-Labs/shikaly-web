import type { IShopScreen } from "@/hooks/use-shop-screen";

import { ShopView } from "./shop-view";

export function ShopScreenView({ screen }: { screen: IShopScreen }) {
  if (screen.loading) {
    return (
      <p role="status" className="grid min-h-dvh place-items-center text-(--lp-muted)">
        Opening the shop…
      </p>
    );
  }

  if (screen.unavailable || !screen.view) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-2 px-6 text-center">
        <h1 className="text-2xl font-semibold">This shop isn&apos;t available</h1>
        <p className="text-(--lp-muted)">Check the link or scan the code at the counter again.</p>
      </main>
    );
  }

  return <ShopView {...screen.view} />;
}
