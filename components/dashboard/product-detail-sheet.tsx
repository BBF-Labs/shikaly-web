"use client";

import { Pencil } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/button";
import { ProductImage } from "@/components/ui/product-image";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

import type { IInventoryItem, IInventoryVariant } from "./inventory-view";
import { chipClass } from "./status-chip";

export interface ProductDetailSheetProps {
  item: IInventoryItem | null;
  onClose: () => void;
  formatPrice: (minor: number) => string;
  editHref: string | null;
  onReceive?: (variantId: string) => void;
  onAdjust?: (variantId: string) => void;
}

function stockChip(variant: IInventoryVariant) {
  if (variant.onHand <= 0) return <span className={chipClass("danger")}>Out of stock</span>;
  if (variant.onHand < variant.minThreshold) return <span className={chipClass("warn")}>Running low</span>;
  return <span className={chipClass("ok")}>In stock</span>;
}

export function ProductDetailSheet({ item, onClose, formatPrice, editHref, onReceive, onAdjust }: ProductDetailSheetProps) {
  const lowCount = item ? item.variants.filter((variant) => variant.onHand < variant.minThreshold).length : 0;

  return (
    <Sheet open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 sm:max-w-lg">
        {item ? (
          <>
            <SheetHeader className="flex-row items-center gap-4 p-5 pr-14">
              <ProductImage src={item.imageUrl} className="size-20 rounded-[1rem]" sizes="160px" />
              <div className="min-w-0">
                <SheetTitle className="text-xl font-semibold tracking-tight text-balance">{item.name}</SheetTitle>
                <SheetDescription className="text-sm text-(--lp-muted)">{item.category ?? "General"}</SheetDescription>
              </div>
            </SheetHeader>

            <dl className="grid grid-cols-3 gap-2 px-5">
              <div className="rounded-[1rem] bg-(--lp-bg) p-3">
                <dt className="text-sm text-(--lp-muted)">In stock</dt>
                <dd className="font-mono text-xl font-semibold">{item.onHand}</dd>
              </div>
              <div className="rounded-[1rem] bg-(--lp-bg) p-3">
                <dt className="text-sm text-(--lp-muted)">Price</dt>
                <dd className="font-mono text-[0.9375rem] font-semibold">
                  {item.priceMinMinor === item.priceMaxMinor
                    ? formatPrice(item.priceMinMinor)
                    : `${formatPrice(item.priceMinMinor)} to ${formatPrice(item.priceMaxMinor)}`}
                </dd>
              </div>
              <div className="rounded-[1rem] bg-(--lp-bg) p-3">
                <dt className="text-sm text-(--lp-muted)">Running low</dt>
                <dd className="font-mono text-xl font-semibold">
                  {lowCount} of {item.variants.length}
                </dd>
              </div>
            </dl>

            <section aria-label="Variants" className="flex flex-col gap-2 p-5">
              <h3 className="font-semibold">{item.variants.length > 1 ? "Variants" : "Details"}</h3>
              <ul className="flex flex-col gap-2">
                {item.variants.map((variant) => (
                  <li key={variant.id} className="flex flex-col gap-3 rounded-[1rem] bg-(--lp-bg) p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium">{variant.label || item.name}</p>
                        <p className="font-mono text-sm text-(--lp-muted)">{formatPrice(variant.priceMinor)}</p>
                      </div>
                      {stockChip(variant)}
                    </div>
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <dt className="text-(--lp-muted)">On hand</dt>
                        <dd className="font-mono font-medium">{variant.onHand}</dd>
                      </div>
                      <div>
                        <dt className="text-(--lp-muted)">Reorder below</dt>
                        <dd className="font-mono font-medium">{variant.minThreshold}</dd>
                      </div>
                      <div>
                        <dt className="text-(--lp-muted)">Product code</dt>
                        <dd className="font-mono font-medium break-all">{variant.sku || "None"}</dd>
                      </div>
                      <div>
                        <dt className="text-(--lp-muted)">Barcode</dt>
                        <dd className="font-mono font-medium break-all">{variant.barcode || "None"}</dd>
                      </div>
                    </dl>
                    {onReceive || onAdjust ? (
                      <div className="flex flex-wrap gap-2">
                        {onReceive ? (
                          <Button type="button" variant="outline" size="sm" onClick={() => onReceive(variant.id)}>
                            Receive stock
                          </Button>
                        ) : null}
                        {onAdjust ? (
                          <Button type="button" variant="outline" size="sm" onClick={() => onAdjust(variant.id)}>
                            Adjust count
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>

            {editHref ? (
              <div className="sticky bottom-0 mt-auto bg-(--lp-surface) p-5">
                <ButtonLink href={editHref} variant="dark" className="w-full">
                  <Pencil aria-hidden="true" />
                  <span>Edit product</span>
                </ButtonLink>
              </div>
            ) : null}
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
