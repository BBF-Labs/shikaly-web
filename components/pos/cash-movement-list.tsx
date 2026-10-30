"use client";

import { ArrowLeftRight } from "lucide-react";

import type { ICashMovement } from "@/interface";
import { cashMovementEffectMinor, describeCashMovement } from "@/lib";
import { formatTime } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface CashMovementListProps {
  movements: ICashMovement[];
  // Ids still waiting in this till's outbox.
  pendingIds?: ReadonlySet<string>;
}

/** The shift's pay-ins, payouts and drops, newest last. Nothing renders when there are none. */
export function CashMovementList({ movements, pendingIds }: CashMovementListProps) {
  const { format: formatPrice } = useBusinessCurrency();
  if (movements.length === 0) return null;
  return (
    <section aria-labelledby="cash-movements" className="rounded-[1.25rem] bg-(--lp-surface) p-4 text-(--lp-ink)">
      <h2 id="cash-movements" className="flex items-center gap-2 text-lg font-semibold">
        <ArrowLeftRight className="size-4" aria-hidden="true" />
        Cash in/out this shift
      </h2>
      <ul className="mt-2 flex flex-col divide-y divide-(--lp-ink)/10">
        {movements.map((movement) => {
          const effect = cashMovementEffectMinor(movement);
          return (
            <li key={movement.id} className="flex items-baseline justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block break-words font-medium">{describeCashMovement(movement)}</span>
                <span className="text-sm text-(--lp-muted)">
                  {formatTime(movement.recorded_at)}
                  {movement.actor_name ? ` · ${movement.actor_name}` : ""}
                  {pendingIds?.has(movement.id) ? " · waiting to sync" : ""}
                </span>
              </span>
              <span className="shrink-0 font-mono tabular-nums">
                {effect >= 0 ? "+" : "−"} {formatPrice(Math.abs(effect))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
