"use client";

import { Minus, PauseCircle, Percent, Plus, ShieldCheck, ShoppingBasket, Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type { IPosCartLine, IPosCartTotals, TPosDiscount } from "@/interface";
import { lineDiscount, lineGross, lineTotal } from "@/lib";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/utils";

import { SellKbd } from "./sell-shortcut-bar";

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
  "pressable inline-flex size-10 shrink-0 items-center justify-center rounded-[1rem] outline-none transition-all focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-40";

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
        "flex h-full min-h-0 flex-1 flex-col rounded-[1.25rem] bg-(--lp-surface) print:hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-2">
        <h2 className="text-xl font-semibold tracking-tight">
          Current sale
          <span className="ml-2 font-body text-base font-medium text-(--lp-muted)" aria-live="polite">
            {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
          </span>
        </h2>
        {!empty && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="h-10 rounded-full px-4 text-base font-medium text-(--lp-muted) hover:bg-(--lp-raise) hover:text-(--lp-ink)"
          >
            Clear
          </Button>
        )}
      </div>

      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
            <ShoppingBasket className="size-7" aria-hidden="true" />
          </span>
          <p className="text-2xl font-semibold tracking-tight">Ready for the next customer</p>
          <p className="max-w-64 text-base text-(--lp-muted)">Scan a barcode, search, or tap a product to start a sale.</p>
        </div>
      ) : (
        <ol ref={listRef} aria-label="Items in this sale" className="min-h-0 flex-1 overflow-y-auto px-3">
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

      <div className="mt-auto flex flex-col gap-3 px-6 pt-3 pb-6">
        <dl className="flex flex-col gap-1 text-base">
          <div className="flex justify-between gap-3">
            <dt className="text-(--lp-muted)">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(totals.grossMinor)}</dd>
          </div>
          {totals.discountMinor > 0 && (
            <div className="flex justify-between gap-3">
              <dt className="text-(--lp-muted)">
                Discounts
                {cartDiscount && <span className="ml-1 text-xs">(sale: {describeDiscount(cartDiscount, formatPrice)})</span>}
              </dt>
              <dd className="font-semibold tabular-nums">−{formatPrice(totals.discountMinor)}</dd>
            </div>
          )}
          {totals.taxMinor > 0 && (
            <div className="flex justify-between gap-3">
              <dt className="text-(--lp-muted)">VAT &amp; levies (included)</dt>
              <dd className="tabular-nums text-(--lp-muted)">{formatPrice(totals.taxMinor)}</dd>
            </div>
          )}
          <div className="mt-1 flex items-end justify-between gap-3">
            <dt className="text-xl font-semibold">Total</dt>
            <dd className="lp-display text-4xl tabular-nums" aria-live="polite">
              {formatPrice(totals.totalMinor)}
            </dd>
          </div>
        </dl>
        {discountApprovedBy && (
          <p className="flex items-center gap-1.5 rounded-full bg-(--lp-mint) px-4 py-2 text-base font-medium text-(--lp-mint-ink)">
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
            className="h-12 border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) text-base font-semibold hover:bg-(--lp-raise)"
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
            className="h-12 border-[1.5px] border-(--lp-ink)/35 bg-(--lp-bg) text-base font-semibold hover:bg-(--lp-raise)"
          >
            <PauseCircle className="size-4" aria-hidden="true" />
            Hold
            <SellKbd className="hidden lg:inline-flex">F4</SellKbd>
          </Button>
        </div>
        {holdDisabledReason && !empty && <p className="-mt-1 text-sm text-(--lp-muted)">{holdDisabledReason}</p>}
        <Button
          type="button"
          variant="accent"
          size="lg"
          onClick={() => {
            playSound("keypad");
            onPay();
          }}
          disabled={empty}
          aria-keyshortcuts="F8"
          className="h-16 justify-between px-6 text-lg font-semibold"
        >
          <span className="inline-flex items-center gap-2">
            Pay
            <SellKbd className="hidden bg-(--lp-ink)/10 text-(--lp-ember-ink) lg:inline-flex">F8</SellKbd>
          </span>
          <span className="block min-w-0 max-w-full truncate text-2xl font-semibold tracking-tight tabular-nums">{formatPrice(totals.totalMinor)}</span>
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
  const stock = line.item.stock_qty;
  const discount = lineDiscount(line);
  const overStock = stock > 0 ? line.quantity > stock : false;
  const isOutOfStock = stock <= 0;
  const isMaxStock = stock > 0 && line.quantity >= stock;

  return (
    <li
      data-line-id={line.lineId}
      className={cn("flex flex-col gap-2 rounded-[1rem] px-3 py-3 transition-colors duration-500", highlighted ? "bg-(--lp-mint)" : "bg-(--lp-bg)")}
    >
      <div className="flex items-start justify-between gap-3">
        <ProductImage src={line.item.image_url} className="size-11 rounded-[0.75rem]" sizes="44px" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-base leading-snug font-semibold [overflow-wrap:anywhere]">{line.item.display_name}</p>
          <p className="text-base text-(--lp-muted) tabular-nums">
            {formatPrice(line.item.price_minor)} × {line.quantity}
            {discount > 0 && line.discount && (
              <span className="ml-1.5 font-semibold">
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
        <p className="shrink-0 text-right text-base font-semibold tracking-tight tabular-nums">
          {formatPrice(lineTotal(line))}
          {discount > 0 && (
            <span className="block font-body text-sm font-normal text-(--lp-muted) line-through">{formatPrice(lineGross(line))}</span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-1.5">
        <div role="group" aria-label={`Quantity of ${line.item.display_name}`} className="flex items-center gap-1.5 rounded-full bg-(--lp-surface) p-1">
          <Button
            type="button"
            variant="outline"
            size="icon" className="size-10 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) hover:bg-(--lp-raise)"
            onClick={onDecrement}
            disabled={line.quantity <= 1}
            aria-label={`One less ${line.item.display_name}`}
          >
            <Minus className="size-4.5" aria-hidden="true" />
          </Button>
          <span className="min-w-8 text-center text-xl font-semibold tabular-nums" aria-live="polite">
            {line.quantity}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon" className="size-10 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) hover:bg-(--lp-raise)"
            onClick={onIncrement}
            disabled={isMaxStock || isOutOfStock}
            aria-label={`One more ${line.item.display_name}`}
          >
            <Plus className="size-4.5" aria-hidden="true" />
          </Button>
        </div>
        <span className="flex-1" />
        <Button
          type="button"
          variant="outline"
          size="icon" className="size-10 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) hover:bg-(--lp-raise)"
          onClick={onDiscount}
          aria-label={`Discount ${line.item.display_name}`}
        >
          <Percent className="size-4.5" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon" className="size-10 rounded-full border-[1.5px] border-(--lp-ink)/35 bg-(--lp-surface) hover:bg-(--lp-raise)"
          onClick={onRemove}
          aria-label={`Remove ${line.item.display_name}`}
        >
          <Trash2 className="size-4.5" aria-hidden="true" />
        </Button>
      </div>
    </li>
  );
}
