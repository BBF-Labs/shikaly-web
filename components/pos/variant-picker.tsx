"use client";

import { Check } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ProductImage } from "@/components/ui/product-image";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import type { IPosProduct, IPosSellable } from "@/interface";
import { defaultSelection, findVariantBySelection, isColourOption, optionValueState, swatchColour } from "@/lib";
import type { TOptionSelection } from "@/lib";
import { cn } from "@/lib/utils";

export interface VariantPickerProps {
  /** The product being picked; `null` keeps the dialog closed. */
  product: IPosProduct | null;
  /** Quantity already in the cart per variant, so stock left is honest. */
  cartQuantities: Record<string, number>;
  /** Variants whose batch is past expiry, flagged on the picker. */
  isExpired: (item: IPosSellable) => boolean;
  onPick: (item: IPosSellable) => void;
  onClose: () => void;
}

const inStock = (item: IPosSellable) => item.stock_qty > 0;

/** Picks one variant of a product for the cart: colour swatches first, then the other option chips. */
export function VariantPicker({ product, cartQuantities, isExpired, onPick, onClose }: VariantPickerProps) {
  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      {product && <PickerBody key={product.id} product={product} cartQuantities={cartQuantities} isExpired={isExpired} onPick={onPick} />}
    </Dialog>
  );
}

function PickerBody({ product, cartQuantities, isExpired, onPick }: Omit<VariantPickerProps, "onClose" | "product"> & { product: IPosProduct }) {
  const { format: formatPrice } = useBusinessCurrency();
  const [selection, setSelection] = useState<TOptionSelection>(() => defaultSelection(product.variants, inStock));

  const chosen = findVariantBySelection(product.options, product.variants, selection);
  const left = chosen ? Math.max(0, chosen.stock_qty - (cartQuantities[chosen.variant_id] ?? 0)) : 0;
  const soldOut = !!chosen && chosen.stock_qty <= 0;
  const atMax = !!chosen && !soldOut && left <= 0;
  const options = [...product.options].sort((a, b) => Number(isColourOption(b.name)) - Number(isColourOption(a.name)));

  const choose = (name: string, value: string) => {
    const next = { ...selection, [name]: value };
    if (findVariantBySelection(product.options, product.variants, next)) {
      setSelection(next);
      return;
    }
    const fallback = product.variants.find((variant) => variant.option_values[name] === value && Object.entries(next).every(([key, chosenValue]) => key === name || variant.option_values[key] === chosenValue)) ??
      product.variants.find((variant) => variant.option_values[name] === value && inStock(variant)) ??
      product.variants.find((variant) => variant.option_values[name] === value);
    if (fallback) setSelection({ ...fallback.option_values });
  };

  return (
    <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
      <DialogHeader className="flex-row items-center gap-4 pr-10">
        <ProductImage src={chosen?.image_url ?? product.image_url} alt="" className="size-20 rounded-[1rem]" sizes="80px" />
        <div className="min-w-0">
          <DialogTitle className="text-xl leading-tight [overflow-wrap:anywhere]">{product.name}</DialogTitle>
          <DialogDescription className="mt-1 text-base [overflow-wrap:anywhere]">{chosen?.label || "Choose an option"}</DialogDescription>
        </div>
      </DialogHeader>

      <div className="flex flex-col gap-4">
        {options.map((option) => {
          const colour = isColourOption(option.name);
          return (
            <div key={option.name} role="group" aria-label={option.name} className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-(--lp-muted)">
                {option.name}
                {selection[option.name] ? <span className="ml-1.5 text-(--lp-ink)">{selection[option.name]}</span> : null}
              </p>
              <div className="flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const state = optionValueState(product.variants, selection, option.name, value, inStock);
                  const selected = selection[option.name] === value;
                  const swatch = colour ? swatchColour(value) : null;
                  return (
                    <Button
                      key={value}
                      type="button"
                      variant={selected ? "dark" : "outline"}
                      aria-pressed={selected}
                      disabled={!state.exists}
                      onClick={() => choose(option.name, value)}
                      aria-label={`${option.name} ${value}${state.exists && !state.available ? ", out of stock" : ""}`}
                      className={cn(
                        "h-11 max-w-full min-w-11 gap-2 px-4 text-base font-semibold",
                        state.exists && !state.available && !selected && "bg-transparent text-(--lp-muted) line-through ring-1 ring-(--lp-raise)",
                      )}
                    >
                      {swatch && <span aria-hidden="true" className="size-4 shrink-0 rounded-full ring-1 ring-(--lp-ink)/30" style={{ backgroundColor: swatch }} />}
                      <span className="truncate">{value}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-end justify-between gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4" aria-live="polite">
        <div className="min-w-0">
          <p className="text-sm text-(--lp-muted)">{chosen ? "Price" : "Pick every option"}</p>
          <p className="font-display text-2xl font-semibold tabular-nums">{chosen ? formatPrice(chosen.price_minor) : "-"}</p>
        </div>
        <p className="shrink-0 text-right text-sm font-medium">
          {!chosen ? "" : soldOut ? "Out of stock" : atMax ? "Maximum in cart" : left <= 3 ? `${left} left` : `${left} in stock`}
          {chosen && isExpired(chosen) ? <span className="block text-(--lp-ember-ink)">Expired batch</span> : null}
        </p>
      </div>

      <DialogFooter>
        <Button type="button" variant="forest" size="lg" disabled={!chosen || soldOut || atMax} onClick={() => chosen && onPick(chosen)} className="h-12 w-full">
          <Check className="size-4" aria-hidden="true" />
          Add to sale
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
