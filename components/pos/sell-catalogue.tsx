"use client";

import { PackageSearch, ScanBarcode, Search, X } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPosProduct } from "@/interface";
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
  onAdd: (product: IPosProduct) => void;
  /** Products past expiry (`YYYY-MM-DD` compare), flagged on their tile. */
  isExpired: (product: IPosProduct) => boolean;
  searchRef: React.RefObject<HTMLInputElement | null>;
  loading: boolean;
  /** Set when the catalogue couldn't load; tiles may still show from cache. */
  error?: string | null;
  onRetry?: () => void;
  /** The server search is still answering. */
  searching?: boolean;
  /** Quantities currently in cart by product ID */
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
      if (products[0]) onAdd(products[0]);
      else onSubmitCode(term);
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
          leftIcon={<Search className="size-4 text-muted" aria-hidden="true" />}
          className="h-12 w-full rounded-[12px] pr-28 text-sm font-medium [&::-webkit-search-cancel-button]:hidden"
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
              className="size-8 rounded-[8px] text-muted hover:bg-bg-2"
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
              variant={active ? "forest" : "outline"}
              size="sm"
              aria-pressed={active}
              onClick={() => onCategoryChange(category)}
              className={cn(
                "h-9 shrink-0 px-3.5 text-xs font-bold whitespace-nowrap",
                active && "bg-green-deep border-green-deep text-white",
              )}
            >
              {category === ALL_FILTER_VALUE ? "All" : category}
            </Button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-[12px] bg-alert-soft px-4 py-3 text-sm font-medium text-alert-ink">
          <span>{error}</span>
          {onRetry && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="min-h-9 bg-white"
            >
              Retry
            </Button>
          )}
        </div>
      )}

      <div className="-mx-1 -mt-1 min-h-0 flex-1 overflow-y-auto px-1 pb-28 pt-1 md:pb-4">
        {loading ? (
          <ul aria-label="Loading products" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }, (_, index) => (
              <li key={index} className="h-30 animate-pulse rounded-[12px] bg-white/70" />
            ))}
          </ul>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-[1.75rem] bg-white/60 px-6 py-12 text-center">
            <PackageSearch className="size-8 text-stone" aria-hidden="true" />
            <p className="font-display text-lg font-extrabold tracking-tight">
              {searching ? "Searching…" : "No products match"}
            </p>
            <p className="max-w-xs text-sm text-stone">
              {search ? "Check the spelling, or press Enter to look it up as a barcode." : "Nothing in this category yet."}
            </p>
          </div>
        ) : (
          <ul
            ref={gridRef}
            id="sell-product-grid"
            aria-label={search ? `Results for ${search}` : "Products"}
            onKeyDown={(event) => moveTileFocus(event, searchRef)}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4"
          >
            {products.map((product) => (
              <li key={product.id}>
                <ProductTile
                  product={product}
                  expired={isExpired(product)}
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
  const stock = typeof product.stock_qty === "number"
    ? product.stock_qty
    : Number((product as any).stock ?? (product as any).quantity_on_hand ?? (product as any).quantity ?? 0);
  const outOfStock = Number.isNaN(stock) || stock <= 0;
  const categoryLabel = product.category ?? "General";
  const remainingStock = Math.max(0, stock - inCartQty);
  const isMaxInCart = !outOfStock && remainingStock <= 0;

  return (
    <Button
      type="button"
      variant="outline"
      data-tile
      disabled={outOfStock || isMaxInCart}
      onClick={onAdd}
      aria-label={`${product.name}, ${formatPrice(product.price_minor)}${expired ? ", expired batch" : ""}${outOfStock ? ", out of stock" : isMaxInCart ? ", maximum in cart" : ""}`}
      className={cn(
        "prod relative flex flex-col justify-between items-stretch w-full h-full min-h-28 rounded-[14px] bg-white border border-bg-3 p-3.5 text-left whitespace-normal font-normal transition-all hover:border-green hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none active:scale-[0.98]",
        inCartQty > 0 && "ring-2 ring-forest/30 border-forest bg-mint/5",
        expired && "border-danger/40",
        (outOfStock || isMaxInCart) &&
          "opacity-50 cursor-not-allowed bg-sand/30 hover:translate-x-0 hover:translate-y-0 hover:shadow-none hover:border-bg-3 pointer-events-none",
      )}
    >
      <div className="flex items-center justify-between text-xs text-muted font-medium truncate gap-1">
        <span className="truncate">{categoryLabel}</span>
        <div className="flex items-center gap-1 shrink-0">
          {product.is_regulated && hasPrescriptionClasses && (
            <span className="inline-flex items-center rounded-sm bg-mint px-1 py-0.2 text-[0.625rem] font-bold text-mint-ink">
              Rx
            </span>
          )}
          {inCartQty > 0 && (
            <span className="inline-flex items-center rounded-full bg-forest px-1.5 py-0.2 text-[0.6875rem] font-extrabold text-white">
              {inCartQty} in cart
            </span>
          )}
        </div>
      </div>

      <div className="font-semibold text-sm my-1 text-ink leading-snug line-clamp-2">
        {product.name}
      </div>

      <div className="flex items-center justify-between font-heading font-extrabold text-base text-ink mt-auto pt-1 border-t border-bg-3/40">
        <span>{formatPrice(product.price_minor)}</span>
        {outOfStock ? (
          <span className="text-[11px] font-bold text-ember bg-ember/10 px-1.5 py-0.5 rounded">
            Out of stock
          </span>
        ) : isMaxInCart ? (
          <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
            Max in cart
          </span>
        ) : remainingStock <= 3 ? (
          <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
            {remainingStock} left
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-stone bg-sand px-1.5 py-0.5 rounded">
            {stock} in stock
          </span>
        )}
      </div>
    </Button>
  );
}
