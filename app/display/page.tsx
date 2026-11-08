"use client";

import { Monitor } from "lucide-react";

import { CustomerDisplayView } from "@/components/display/customer-display-view";
import { DisplayPairForm } from "@/components/display/display-pair-form";
import { PromoCarousel } from "@/components/display/promo-carousel";
import { SoundUnlockButton } from "@/components/display/sound-unlock-button";
import { ShopScreenView } from "@/components/shop/shop-screen-view";
import { useCustomerDisplay } from "@/hooks/use-customer-display";
import { useShopScreen } from "@/hooks/use-shop-screen";

function Waiting({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
      <span className="grid size-24 place-items-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
        <Monitor className="size-10" aria-hidden="true" />
      </span>
      <h1 className="text-5xl font-semibold tracking-tight">{title}</h1>
      <p className="max-w-lg text-xl text-(--lp-muted)">{message}</p>
    </div>
  );
}

export default function CustomerDisplayPage() {
  const display = useCustomerDisplay();
  const shop = useShopScreen(display.shopCode ?? "", Boolean(display.shopCode), "counter_screen", { shiftId: display.shiftId, selfCheckout: display.selfCheckout });

  if (display.connection === "loading") return null;
  if (display.connection === "standby") return <Waiting title="Ready" message="This screen is set up. The cashier connects it from the till." />;
  if (display.connection === "pending") return <Waiting title="Waiting for the cashier" message="Ask the cashier to allow this screen on the till." />;
  if (display.connection === "pairing") return <DisplayPairForm pairing={display.pairing} error={display.pairError} onPair={(code) => void display.pair(code)} />;

  return (
    <>
      {display.reconnecting && (
        <p role="status" className="fixed top-3 left-1/2 z-50 -translate-x-1/2 rounded-full bg-(--lp-ink) px-5 py-2 text-base font-semibold text-(--lp-bg)">
          Reconnecting…
        </p>
      )}
      <SoundUnlockButton />
      <CustomerDisplayView
        storeName={display.storeName}
        state={display.state}
        taxInclusive={display.taxMode !== "exclusive"}
        feedback={display.feedback}
        onFeedback={display.submitFeedback}
        payModes={display.selfCheckout ? display.payModes : []}
        onStartCheckout={display.startCheckout}
        idleSlot={
          display.shopCode ? (
            <>
              {shop.view && shop.view.itemCount === 0 && <PromoCarousel products={shop.view.products} />}
              <ShopScreenView screen={shop} fullBleed />
            </>
          ) : undefined
        }
      />
    </>
  );
}
