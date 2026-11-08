"use client";

import { useEffect, useState } from "react";

import { ProductImage } from "@/components/ui/product-image";
import type { IShopProduct } from "@/interface";
import { formatMoney, promoProducts } from "@/lib";
import { cn } from "@/lib/utils";

const ROTATE_MS = 6000;

/** A quiet rotating banner of the shop's own product photos for the idle customer screen. It stands still for reduced motion. */
export function PromoCarousel({ products }: { products: IShopProduct[] }) {
  const slides = promoProducts(products);
  const [index, setIndex] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [count]);

  if (count === 0) return null;
  const active = index % count;

  return (
    <section aria-roledescription="carousel" aria-label="Featured products" className="relative h-56 shrink-0 overflow-hidden bg-(--lp-surface) sm:h-72">
      {slides.map((product, position) => (
        <div
          key={product.id}
          aria-hidden={position !== active}
          className={cn(
            "absolute inset-0 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-6 px-8 transition-opacity duration-700 ease-out motion-reduce:transition-none sm:px-12",
            position === active ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <div className="min-w-0">
            <p className="text-base font-semibold text-(--lp-muted)">{product.category ?? "In store today"}</p>
            <p className="mt-1 line-clamp-2 font-display text-4xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-5xl">{product.name}</p>
            <p className="mt-3 inline-flex rounded-full bg-(--lp-ember) px-4 py-1.5 text-lg font-semibold text-(--lp-ember-ink) tabular-nums">
              {product.variants.length > 1 ? "From " : ""}
              {formatMoney(product.price_minor, product.currency)}
            </p>
          </div>
          <ProductImage src={product.media[0]} alt={product.name} className="h-44 w-full justify-self-end rounded-[1.25rem] sm:h-60" sizes="(min-width: 640px) 50vw, 100vw" />
        </div>
      ))}
      {count > 1 && (
        <div aria-hidden="true" className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {slides.map((product, position) => (
            <span key={product.id} className={cn("h-2 rounded-full bg-(--lp-ink) transition-[width,opacity] duration-300 motion-reduce:transition-none", position === active ? "w-5 opacity-80" : "w-2 opacity-25")} />
          ))}
        </div>
      )}
    </section>
  );
}
