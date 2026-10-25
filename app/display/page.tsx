"use client";

import { Monitor } from "lucide-react";

import { CustomerDisplayView } from "@/components/display/customer-display-view";
import { DisplayPairForm } from "@/components/display/display-pair-form";
import { ShopScreenView } from "@/components/shop/shop-screen-view";
import { useCustomerDisplay } from "@/hooks/use-customer-display";
import { useShopScreen } from "@/hooks/use-shop-screen";

function Waiting({ title, message }: { title: string; message: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-8 text-center">
      <span className="grid size-20 place-items-center rounded-full border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)]">
        <Monitor className="size-10 text-ember" aria-hidden="true" />
      </span>
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <p className="max-w-md text-stone">{message}</p>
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
        <p role="status" className="fixed top-3 left-1/2 z-50 -translate-x-1/2 rounded-full bg-charcoal px-4 py-1.5 text-sm font-semibold text-white shadow-lg">
          Reconnecting…
        </p>
      )}
      <CustomerDisplayView storeName={display.storeName} state={display.state} taxInclusive={display.taxMode !== "exclusive"} feedback={display.feedback} onFeedback={display.submitFeedback} idleSlot={display.shopCode ? <ShopScreenView screen={shop} /> : undefined} />
    </>
  );
}
