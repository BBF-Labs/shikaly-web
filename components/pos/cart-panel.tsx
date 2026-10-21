"use client";

import { Minus, PauseCircle, Percent, Plus, ShieldCheck, ShoppingBasket, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import type { IPosCartLine, IPosCartTotals, TPosDiscount } from "@/interface";
import { lineDiscount, lineGross, lineTotal } from "@/lib";
import { cn } from "@/lib/utils";

import { SellKbd } from "./sell-shortcut-bar";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface CartPanelProps {
  lines: IPosCartLine[];
  totals: IPosCartTotals;
  cartDiscount: TPosDiscount | null;
  /** Who approved the sale's discount above the cashier's cap. */
  discountApprovedBy: string | null;
  /** The last line added or bumped, highlighted and scrolled into view. */
  highlightLineId: string | null;
  onIncrement: (lineId: string) => void;
  onDecrement: (lineId: string) => void;
  onRemove: (lineId: string) => void;
  onLineDiscount: (lineId: string) => void;
  onCartDiscount: () => void;
  onClear: () => void;
  onHold: () => void;
  onPay: () => void;
  /** Why holding is unavailable right now (offline), shown as the button's hint. */
  holdDisabledReason?: string | null;
  className?: string;
}

function describeDiscount(discount: TPosDiscount, formatPrice: (minor: number) => string): string {
  return discount.type === "percent" ? `${discount.value}% off` : `${formatPrice(discount.value)} off`;
}

const ICON_BUTTON =
  "pressable inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] outline-none transition-all focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-40";

/** The right pane: the sale's lines, totals and the hold / pay actions. */
export function CartPanel({
  lines,
  totals,
  cartDiscount,
  discountApprovedBy,
  highlightLineId,
  onIncrement,
  onDecrement,
  onRemove,
  onLineDiscount,
  onCartDiscount,
  onClear,
  onHold,
  onPay,
  holdDisabledReason,
  className,
}: CartPanelProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const listRef = useRef<HTMLOListElement>(null);
  const empty = lines.length === 0;

  useEffect(() => {
    if (!highlightLineId) return;
    listRef.current
      ?.querySelector(`[data-line-id="${highlightLineId}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [highlightLineId, lines]);

  return (
    <section
      aria-label="Current sale"
      className={cn(
        "flex h-full min-h-0 flex-1 flex-col rounded-[1.75rem] bg-white ring-1 ring-charcoal/5 dark:bg-card dark:ring-border print:hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
        <h2 className="font-display text-xl font-extrabold tracking-tight">
          Current sale
          <span className="ml-2 font-body text-sm font-medium text-stone" aria-live="polite">
            {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
          </span>
        </h2>
        {!empty && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="min-h-8 rounded-[6px] px-3 text-xs font-semibold text-stone hover:bg-sand hover:text-charcoal"
          >
            Clear
          </Button>
        )}
      </div>

      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <span className="flex size-14 items-center justify-center rounded-[12px] bg-sand/60 text-stone">
            <ShoppingBasket className="size-7" aria-hidden="true" />
          </span>
          <p className="font-display text-lg font-extrabold tracking-tight">Ready for the next customer</p>
          <p className="max-w-56 text-sm text-stone">Scan a barcode, search, or tap a product to start a sale.</p>
        </div>
      ) : (
        <ol ref={listRef} aria-label="Items in this sale" className="min-h-0 flex-1 divide-y divide-charcoal/5 overflow-y-auto px-3">
          {lines.map((line) => (
            <CartLineRow
              key={line.lineId}
              line={line}
              highlighted={line.lineId === highlightLineId}
              onIncrement={() => onIncrement(line.lineId)}
              onDecrement={() => onDecrement(line.lineId)}
              onRemove={() => onRemove(line.lineId)}
              onDiscount={() => onLineDiscount(line.lineId)}
            />
          ))}
        </ol>
      )}

      <div className="mt-auto flex flex-col gap-3 border-t border-charcoal/5 px-5 pt-3 pb-5">
        <dl className="flex flex-col gap-1 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-stone">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(totals.grossMinor)}</dd>
          </div>
          {totals.discountMinor > 0 && (
            <div className="flex justify-between gap-3">
              <dt className="text-stone">
                Discounts
                {cartDiscount && <span className="ml-1 text-xs">(sale: {describeDiscount(cartDiscount, formatPrice)})</span>}
              </dt>
              <dd className="font-semibold text-forest tabular-nums">−{formatPrice(totals.discountMinor)}</dd>
            </div>
          )}
          {totals.taxMinor > 0 && (
            <div className="flex justify-between gap-3">
              <dt className="text-stone">VAT &amp; levies (included)</dt>
              <dd className="tabular-nums text-stone">{formatPrice(totals.taxMinor)}</dd>
            </div>
          )}
          <div className="mt-1 flex items-end justify-between gap-3">
            <dt className="font-semibold">Total</dt>
            <dd className="font-display text-3xl font-extrabold tracking-tight tabular-nums" aria-live="polite">
              {formatPrice(totals.totalMinor)}
            </dd>
          </div>
        </dl>
        {discountApprovedBy && (
          <p className="flex items-center gap-1.5 rounded-[8px] bg-mint px-3 py-2 text-xs font-semibold text-mint-ink">
            <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            Discount approved by {discountApprovedBy}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCartDiscount}
            disabled={empty}
            className="h-12 text-sm font-semibold"
          >
            <Percent className="size-4" aria-hidden="true" />
            Discount
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onHold}
            disabled={empty || !!holdDisabledReason}
            title={holdDisabledReason ?? undefined}
            aria-keyshortcuts="F4"
            className="h-12 text-sm font-semibold"
          >
            <PauseCircle className="size-4" aria-hidden="true" />
            Hold
            <SellKbd className="hidden lg:inline-flex">F4</SellKbd>
          </Button>
        </div>
        {holdDisabledReason && !empty && <p className="-mt-1 text-xs text-stone">{holdDisabledReason}</p>}
        <Button
          type="button"
          variant="accent"
          size="lg"
          onClick={onPay}
          disabled={empty}
          aria-keyshortcuts="F8"
          className="h-16 justify-between px-6 text-lg font-bold"
        >
          <span className="inline-flex items-center gap-2">
            Pay
            <SellKbd className="hidden bg-white/20 text-white ring-white/30 lg:inline-flex">F8</SellKbd>
          </span>
          <span className="block min-w-0 max-w-full truncate font-display text-2xl font-extrabold tracking-tight tabular-nums">{formatPrice(totals.totalMinor)}</span>
        </Button>
      </div>
    </section>
  );
}

function CartLineRow({
  line,
  highlighted,
  onIncrement,
  onDecrement,
  onRemove,
  onDiscount,
}: {
  line: IPosCartLine;
  highlighted: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
  onDiscount: () => void;
}) {
  const { format: formatPrice } = useBusinessCurrency();
  const stock = typeof line.product.stock_qty === "number"
    ? line.product.stock_qty
    : Number((line.product as any).stock ?? (line.product as any).quantity_on_hand ?? (line.product as any).quantity ?? 0);
  const discount = lineDiscount(line);
  const overStock = stock > 0 ? line.quantity > stock : false;
  const isOutOfStock = stock <= 0;
  const isMaxStock = stock > 0 && line.quantity >= stock;

  return (
    <li
      data-line-id={line.lineId}
      className={cn("flex flex-col gap-2 rounded-[10px] px-2 py-3 transition-colors duration-500", highlighted && "bg-ember-soft/50")}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[0.9375rem] leading-snug font-semibold text-charcoal dark:text-foreground">{line.product.name}</p>
          <p className="text-xs text-stone tabular-nums">
            {formatPrice(line.product.price_minor)} × {line.quantity}
            {discount > 0 && line.discount && (
              <span className="ml-1.5 font-semibold text-forest dark:text-mint">
                {describeDiscount(line.discount, formatPrice)} (−{formatPrice(discount)})
              </span>
            )}
          </p>
          {line.override && (
            <p className="mt-1 inline-flex w-fit items-center gap-1 rounded-[6px] border border-alert/30 bg-alert-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-alert-ink">
              <ShieldCheck className="size-3" aria-hidden="true" />
              Expired batch · approved by {line.override.approvedBy}
            </p>
          )}
          {isOutOfStock ? (
            <p className="text-[0.6875rem] font-semibold text-alert-ink">
              This item is out of stock.
            </p>
          ) : overStock ? (
            <p className="text-[0.6875rem] font-semibold text-alert-ink">
              Only {stock} on record. Check the shelf.
            </p>
          ) : null}
        </div>
        <p className="shrink-0 text-right font-display text-base font-extrabold tracking-tight tabular-nums">
          {formatPrice(lineTotal(line))}
          {discount > 0 && (
            <span className="block font-body text-xs font-normal text-stone line-through">{formatPrice(lineGross(line))}</span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <div role="group" aria-label={`Quantity of ${line.product.name}`} className="flex items-center gap-1.5 rounded-[10px] bg-sand p-1">
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            onClick={onDecrement}
            disabled={line.quantity <= 1}
            aria-label={`One less ${line.product.name}`}
          >
            <Minus className="size-3.5" aria-hidden="true" />
          </Button>
          <span className="min-w-8 text-center font-display text-base font-extrabold tabular-nums text-charcoal" aria-live="polite">
            {line.quantity}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            onClick={onIncrement}
            disabled={isMaxStock || isOutOfStock}
            aria-label={`One more ${line.product.name}`}
          >
            <Plus className="size-3.5" aria-hidden="true" />
          </Button>
        </div>
        <span className="flex-1" />
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          onClick={onDiscount}
          aria-label={`Discount ${line.product.name}`}
        >
          <Percent className="size-3.5" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-xs"
          onClick={onRemove}
          aria-label={`Remove ${line.product.name}`}
          className="text-stone hover:text-danger hover:border-danger hover:shadow-[3px_3px_0_var(--color-danger,#ef4444)]"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
