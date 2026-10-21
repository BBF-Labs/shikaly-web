"use client";

import { Button } from "@/components/ui/button";
import { useCancelPaymentMutation, useOrdersQuery } from "@/hooks/use-pos-sell";
import { formatMoney } from "@/lib";

export function useStuckPayments(shiftId: string | null | undefined, enabled: boolean) {
  const query = useOrdersQuery({ status: "awaiting_payment", limit: 50 }, enabled && Boolean(shiftId));
  return (query.data ?? []).filter((order) => order.shift_id === shiftId);
}

export function StuckPaymentsList({ shiftId, enabled }: { shiftId: string | null | undefined; enabled: boolean }) {
  const stuck = useStuckPayments(shiftId, enabled);
  const cancel = useCancelPaymentMutation();

  if (stuck.length === 0) return null;

  return (
    <div className="mt-3 rounded-xl border-[1.5px] border-border bg-card p-3 text-left">
      <p className="text-sm font-semibold">Payments still waiting on this shift</p>
      <p className="mb-2 text-xs text-muted-foreground">Cancel any that were abandoned before you close the shift.</p>
      <ul className="space-y-2">
        {stuck.map((order) => (
          <li key={order.id} className="flex items-center justify-between gap-3">
            <span className="text-sm">
              {order.order_number} · {formatMoney(order.total_minor, order.currency)}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate(order.id)}
            >
              {cancel.isPending && cancel.variables === order.id ? "Cancelling…" : "Cancel payment"}
            </Button>
          </li>
        ))}
      </ul>
      {cancel.isError ? <p className="mt-2 text-xs text-destructive">Could not cancel that payment. Try again.</p> : null}
    </div>
  );
}
