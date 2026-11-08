"use client";

import { PackageSearch, ScanBarcode, Search, X } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductImage } from "@/components/ui/product-image";
import type { IPosProduct, IPosSellable } from "@/interface";
import { hasPriceRange } from "@/lib";
import { ALL_FILTER_VALUE, cn } from "@/lib/utils";

import { SellKbd } from "./sell-shortcut-bar";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useBusinessCurrency } from "@/hooks/use-business-currency";


export interface SellCatalogueProps {
  products: IPosProduct[];
  categories: string[];
  /** `ALL_FILTER_VALUE` for every category. */
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  /** Enter in the search box with no result to add: try it as a typed barcode or SKU. */
  onSubmitCode: (code: string) => void;
  /** A tap on a product: the page adds it, or opens the variant picker when it has more than one. */
  onAdd: (product: IPosProduct) => void;
  /** Variants past expiry (`YYYY-MM-DD` compare); a product with one is flagged on its tile. */
  isExpired: (item: IPosSellable) => boolean;
  searchRef: React.RefObject<HTMLInputElement | null>;
  loading: boolean;
  /** Set when the catalogue couldn't load; tiles may still show from cache. */
  error?: string | null;
  onRetry?: () => void;
  /** The server search is still answering. */
  searching?: boolean;
  /** Quantities currently in the cart by product ID, all variants together. */
  cartQuantities?: Record<string, number>;
}

/** Moves focus between product tiles with the arrow keys, row by row. */
function moveTileFocus(event: React.KeyboardEvent<HTMLUListElement>, searchRef: React.RefObject<HTMLInputElement | null>) {
  const tiles = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-tile]"));
  const index = tiles.indexOf(document.activeElement as HTMLButtonElement);
  if (index < 0) return;
  const firstTop = tiles[0]?.offsetTop ?? 0;
  const columns = Math.max(1, tiles.filter((tile) => tile.offsetTop === firstTop).length);
  const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns };
  if (event.key === "Escape" || (event.key === "ArrowUp" && index < columns)) {
    event.preventDefault();
    searchRef.current?.focus();
    return;
  }
  const delta = step[event.key];
  if (delta === undefined) return;
  event.preventDefault();
  tiles[Math.min(Math.max(index + delta, 0), tiles.length - 1)]?.focus();
}

/** The left pane: search (scanner-friendly), category chips and the product grid. */
export function SellCatalogue({
  products,
  categories,
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
  onSubmitCode,
  onAdd,
  isExpired,
  searchRef,
  loading,
  error,
  onRetry,
  searching,
  cartQuantities = {},
}: SellCatalogueProps) {
  const gridRef = useRef<HTMLUListElement>(null);

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      gridRef.current?.querySelector<HTMLButtonElement>("button[data-tile]")?.focus();
    } else if (event.key === "Enter") {
      event.preventDefault();
      const term = search.trim();
      if (!term) return;
      const lower = term.toLowerCase();
      const exactCode = products.some((product) => product.variants.some((variant) => variant.barcode === term || variant.sku.toLowerCase() === lower));
      if (exactCode || !products[0]) onSubmitCode(term);
      else onAdd(products[0]);
    } else if (event.key === "Escape" && search) {
      event.preventDefault();
      onSearchChange("");
    }
  };

  const chips = [ALL_FILTER_VALUE, ...categories];

  return (
    <section aria-label="Products" className="flex min-h-0 flex-1 flex-col gap-3 print:hidden">
      <div className="relative">
        <Input
          ref={searchRef}
          type="search"
          data-scanner="allow"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          aria-label="Search products or scan a barcode"
          aria-controls="sell-product-grid"
          aria-keyshortcuts="F2"
          placeholder="Search or scan a barcode (scanner ready)"
          autoComplete="off"
          enterKeyHint="search"
          leftIcon={<Search className="size-5 text-(--lp-muted)" aria-hidden="true" />}
          className="h-12 w-full rounded-full pr-28 pl-12 text-base font-medium [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2">
          {search ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={() => {
                onSearchChange("");
                searchRef.current?.focus();
              }}
              aria-label="Clear search"
              className="size-9 rounded-full text-(--lp-muted) hover:bg-(--lp-raise)"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          ) : (
            <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
              <ScanBarcode className="size-4" aria-hidden="true" />
              <SellKbd>F2</SellKbd>
            </span>
          )}
        </div>
      </div>

      <div role="group" aria-label="Categories" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {chips.map((category) => {
          const active = category === activeCategory;
          return (
            <Button
              key={category}
              type="button"
              variant={active ? "dark" : "outline"}
              size="sm"
              aria-pressed={active}
              onClick={() => onCategoryChange(category)}
              className={cn(
                "h-10 shrink-0 border-0 px-4 text-sm font-semibold whitespace-nowrap",
                !active && "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
              )}
            >
              {category === ALL_FILTER_VALUE ? "All" : category}
            </Button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-[1rem] bg-(--lp-ember) px-4 py-3 text-base font-medium text-(--lp-ember-ink)">
          <span>{error}</span>
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="min-h-9 bg-card"
            >
              Retry
            </Button>
          )}
        </div>
      )}

      <div className="-mx-1 -mt-1 min-h-0 flex-1 overflow-y-auto px-1 pb-28 pt-1 md:pb-4">
        {loading ? (
          <ul aria-label="Loading products" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }, (_, index) => (
              <li key={index} className="h-36 animate-pulse rounded-[1.25rem] bg-(--lp-surface)" />
            ))}
          </ul>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-[1.25rem] bg-(--lp-surface) px-6 py-12 text-center">
            <PackageSearch className="size-8 text-(--lp-muted)" aria-hidden="true" />
            <p className="text-2xl font-semibold tracking-tight">
              {searching ? "Searching…" : "No products match"}
            </p>
            <p className="max-w-xs text-base text-(--lp-muted)">
              {search ? "Check the spelling, or press Enter to look it up as a barcode." : "Nothing in this category yet."}
            </p>
          </div>
        ) : (
          <ul
            ref={gridRef}
            id="sell-product-grid"
            aria-label={search ? `Results for ${search}` : "Products"}
            onKeyDown={(event) => moveTileFocus(event, searchRef)}
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4"
          >
            {products.map((product) => (
              <li key={product.id}>
                <ProductTile
                  product={product}
                  expired={product.variants.some(isExpired)}
                  inCartQty={cartQuantities[product.id] ?? 0}
                  onAdd={() => onAdd(product)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

const TILE_TONES = [
  "bg-(--lp-surface) text-(--lp-ink)",
  "bg-(--lp-mint) text-(--lp-mint-ink)",
  "bg-(--lp-black) text-(--lp-black-ink)",
  "bg-(--lp-green) text-(--lp-green-ink)",
  "bg-(--lp-ember) text-(--lp-ember-ink)",
]

function toneFor(category: string): string {
  let hash = 0
  for (const char of category) hash = (hash * 31 + char.charCodeAt(0)) % TILE_TONES.length
  return TILE_TONES[hash]
}

function ProductTile({
  product,
  expired,
  inCartQty = 0,
  onAdd,
}: {
  product: IPosProduct;
  expired: boolean;
  inCartQty?: number;
  onAdd: () => void;
}) {
  const { format: formatPrice } = useBusinessCurrency();
  const { has } = useBusinessCapabilities();
  const hasPrescriptionClasses = has("prescription_classes");
  const stock = product.stock_qty;
  const outOfStock = Number.isNaN(stock) || stock <= 0;
  const categoryLabel = product.category ?? "General";
  const tone = toneFor(categoryLabel);
  const remainingStock = Math.max(0, stock - inCartQty);
  const isMaxInCart = !outOfStock && remainingStock <= 0;
  const choices = product.variants.length;
  const regulated = product.variants.some((variant) => variant.is_regulated);
  const priceLabel = hasPriceRange(product) ? `From ${formatPrice(product.price_min_minor)}` : formatPrice(product.price_min_minor);

  return (
    <Button
      type="button"
      variant="outline"
      data-tile
      disabled={outOfStock || isMaxInCart}
      onClick={onAdd}
      aria-label={`${product.name}, ${priceLabel}${choices > 1 ? `, ${choices} options` : ""}${expired ? ", expired batch" : ""}${outOfStock ? ", out of stock" : isMaxInCart ? ", maximum in cart" : ""}`}
      className={cn(
        "relative flex h-full min-h-32 w-full flex-col items-stretch justify-between gap-2 rounded-[1.25rem] border-0 p-3 text-left font-normal whitespace-normal",
        tone,
        inCartQty > 0 && "ring-4 ring-(--lp-ink)",
        expired && "ring-4 ring-(--lp-ember)",
        (outOfStock || isMaxInCart) && "pointer-events-none opacity-45",
      )}
    >
      <div className="relative">
        <ProductImage src={product.image_url} className="aspect-4/3 w-full rounded-[0.875rem]" sizes="(min-width: 1280px) 15vw, 30vw" />
        <div className="absolute top-1.5 right-1.5 left-1.5 flex items-start justify-between gap-1.5">
          <span className="flex gap-1.5">
            {regulated && hasPrescriptionClasses && (
              <span className="rounded-full bg-(--lp-bg) px-2 text-sm font-semibold text-(--lp-ink)">Rx</span>
            )}
          </span>
          {inCartQty > 0 && (
            <span className="rounded-full bg-(--lp-ink) px-2.5 py-0.5 text-sm font-semibold text-(--lp-bg)">{inCartQty}</span>
          )}
        </div>
      </div>

      <div className="min-w-0 px-1">
        <p className="truncate text-sm opacity-75">{categoryLabel}</p>
        <p className="line-clamp-2 text-base leading-tight font-semibold [overflow-wrap:anywhere]">{product.name}</p>
      </div>

      <div className="flex flex-col items-start gap-0.5 px-1">
        <span className="text-xl font-semibold tracking-tight">{priceLabel}</span>
        <span className="text-sm opacity-75">
          {outOfStock
            ? "Out of stock"
            : isMaxInCart
              ? "Max in cart"
              : choices > 1
                ? `${choices} options`
                : remainingStock <= 3
                  ? `${remainingStock} left`
                  : `${stock} in stock`}
        </span>
      </div>
    </Button>
  );
}
