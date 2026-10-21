"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { queryKeys } from "@/lib";
import { getOrderRequest, listOrdersRequest } from "@/services/pos-sell.service";

import { StuckPaymentsList } from "./stuck-payments-list";

export function AwaitingPaymentsTray({ shiftId, onResume }: { shiftId: string | null | undefined; onResume: (orderId: string) => void }) {
  const [open, setOpen] = useState(false);
  const orders = useQuery({
    queryKey: queryKeys.sell.orders({ status: "awaiting_payment", tray: true }),
    queryFn: () => listOrdersRequest({ status: "awaiting_payment", limit: 50 }),
    enabled: Boolean(shiftId),
    refetchInterval: 5000,
  });
  const waiting = (orders.data ?? []).filter((order) => order.shift_id === shiftId);
  const seen = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    const now = new Map(waiting.map((order) => [order.id, order.order_number]));
    seen.current.forEach((number, id) => {
      if (now.has(id)) return;
      void getOrderRequest(id).then((sale) => {
        if (sale.status === "completed") toast.success(`Payment received for ${number}`);
      }).catch(() => undefined);
    });
    seen.current = now;
  }, [waiting.map((order) => order.id).join(",")]);

  if (waiting.length === 0) return null;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 left-4 z-30 h-11 rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] print:hidden"
      >
        {waiting.length} awaiting payment
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Waiting for payment</DialogTitle>
            <DialogDescription>These sales finish by themselves once the customer pays. Resume one to add items, or cancel any the customer left.</DialogDescription>
          </DialogHeader>
          <StuckPaymentsList
            shiftId={shiftId}
            enabled={open}
            onResume={(orderId) => {
              setOpen(false);
              onResume(orderId);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
