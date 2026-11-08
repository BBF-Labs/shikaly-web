"use client";

import { Minus, Plus, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { IShopProduct, IShopVariant } from "@/interface";
import { defaultSelection, findVariantBySelection, formatMoney, isColourOption, optionValueState, swatchColour } from "@/lib";
import type { TOptionSelection } from "@/lib";
import { cn } from "@/lib/utils";

import { MediaGallery } from "./media-gallery";

export interface ShopVariantSheetProps {
  product: IShopProduct;
  currency: string;
  /** How many of each variant are already in the cart. */
  quantities: Record<string, number>;
  locked: boolean;
  onChange: (product: IShopProduct, variant: IShopVariant, delta: number) => void;
  onClose: () => void;
}

const isAvailable = (variant: IShopVariant) => variant.in_stock;

/** The shopper's picker for a product with options: colour swatches first, then chips, each showing what is sold out. */
export function ShopVariantSheet({ product, currency, quantities, locked, onChange, onClose }: ShopVariantSheetProps) {
  const [selection, setSelection] = useState<TOptionSelection>(() => defaultSelection(product.variants, isAvailable));
  const chosen = findVariantBySelection(product.options, product.variants, selection);
  const quantity = chosen ? (quantities[chosen.id] ?? 0) : 0;
  const gallery = chosen?.media.length ? chosen.media : product.media.length ? product.media : [chosen?.image_url ?? product.image_url].filter((src): src is string => !!src);
  const options = [...product.options].sort((a, b) => Number(isColourOption(b.name)) - Number(isColourOption(a.name)));

  const choose = (name: string, value: string) => {
    const next = { ...selection, [name]: value };
    if (findVariantBySelection(product.options, product.variants, next)) {
      setSelection(next);
      return;
    }
    const fallback =
      product.variants.find((variant) => variant.option_values[name] === value && variant.in_stock) ??
      product.variants.find((variant) => variant.option_values[name] === value);
    if (fallback) setSelection({ ...fallback.option_values });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-(--lp-ink)/50 sm:items-center" role="dialog" aria-modal="true" aria-label={`Choose ${product.name}`}>
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-t-[1.25rem] bg-(--lp-bg) p-6 text-(--lp-ink) sm:rounded-[1.25rem] motion-safe:starting:translate-y-4 motion-safe:starting:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-300">
        <MediaGallery key={gallery.join("|")} images={gallery} alt={chosen ? `${product.name}, ${chosen.label}` : product.name} className="mx-auto max-w-[min(100%,45dvh)] shrink-0 rounded-[1rem]" />
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl leading-tight font-semibold tracking-tight [overflow-wrap:anywhere]">{product.name}</h2>
            <p className="mt-1 text-base text-(--lp-muted) [overflow-wrap:anywhere]">{chosen?.label || "Choose an option"}</p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-12 shrink-0 place-items-center rounded-full outline-none transition-[background-color,transform] hover:bg-(--lp-surface) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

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
                  const state = optionValueState(product.variants, selection, option.name, value, isAvailable);
                  const selected = selection[option.name] === value;
                  const swatch = colour ? swatchColour(value) : null;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      disabled={!state.exists}
                      onClick={() => choose(option.name, value)}
                      aria-label={`${option.name} ${value}${state.exists && !state.available ? ", out of stock" : ""}`}
                      className={cn(
                        "inline-flex h-12 max-w-full min-w-12 items-center justify-center gap-2 rounded-full px-4 text-base font-semibold outline-none transition-[background-color,transform] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97] disabled:opacity-40",
                        selected ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
                        state.exists && !state.available && !selected && "bg-transparent text-(--lp-muted) line-through ring-1 ring-(--lp-raise)",
                      )}
                    >
                      {swatch && <span aria-hidden="true" className="size-4 shrink-0 rounded-full ring-1 ring-(--lp-ink)/30" style={{ backgroundColor: swatch }} />}
                      <span className="truncate">{value}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div className="flex items-end justify-between gap-3 rounded-[1.25rem] bg-(--lp-surface) p-4" aria-live="polite">
          <p className="font-display text-2xl font-semibold tabular-nums">{chosen ? formatMoney(chosen.price_minor, currency) : "-"}</p>
          <p className="text-sm font-medium">{!chosen ? "Pick every option" : chosen.in_stock ? "In stock" : "Out of stock"}</p>
        </div>

        {chosen && quantity > 0 && !locked ? (
          <div className="flex h-14 items-center justify-between rounded-full bg-(--lp-raise) px-1">
            <button type="button" aria-label="Remove one" onClick={() => onChange(product, chosen, -1)} className="grid size-12 place-items-center rounded-full outline-none transition-[background-color,transform] hover:bg-(--lp-surface) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]">
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-6 text-center text-lg font-semibold tabular-nums">{quantity} in cart</span>
            <button type="button" aria-label="Add one" onClick={() => onChange(product, chosen, 1)} className="grid size-12 place-items-center rounded-full outline-none transition-[background-color,transform] hover:bg-(--lp-surface) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]">
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <Button type="button" variant="dark" disabled={!chosen || !chosen.in_stock || locked} onClick={() => chosen && onChange(product, chosen, 1)} className="h-14 w-full text-base">
            <Plus className="size-4" aria-hidden="true" />
            Add to cart
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onClose} className="h-12 w-full text-base">
          Done
        </Button>
      </div>
    </div>
  );
}
