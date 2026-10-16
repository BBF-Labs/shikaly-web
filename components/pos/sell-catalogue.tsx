"use client";

import { PackageSearch, ScanBarcode, Search, X } from "lucide-react";
import { useRef } from "react";

import type { IPosProduct } from "@/interface";
import { ALL_FILTER_VALUE, cn, formatGHS } from "@/lib/utils";

import { SellKbd } from "./sell-shortcut-bar";

const LOW_STOCK_THRESHOLD = 5;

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
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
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
          className="h-12 w-full rounded-xl border border-bg-3 bg-white pr-28 pl-10 text-sm font-medium text-ink shadow-xs outline-none placeholder:text-muted focus:border-ink focus:shadow-[3px_3px_0_var(--ink)] [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-2">
          {search ? (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                searchRef.current?.focus();
              }}
              aria-label="Clear search"
              className="pressable inline-flex size-9 items-center justify-center rounded-full text-muted outline-none hover:bg-bg-2 focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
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
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(category)}
              className={cn(
                "pressable h-9 shrink-0 rounded-full px-3.5 text-xs font-bold whitespace-nowrap outline-none transition-all",
                active
                  ? "bg-green-deep text-white shadow-xs"
                  : "bg-white text-ink border border-bg-3 hover:border-ink",
              )}
            >
              {category === ALL_FILTER_VALUE ? "All" : category}
            </button>
          );
        })}
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl bg-alert-soft px-4 py-3 text-sm font-medium text-alert-ink">
          <span>{error}</span>
          {onRetry && (
            <button type="button" onClick={onRetry} className="pressable min-h-10 rounded-full bg-white px-4 font-semibold outline-none focus-visible:ring-4 focus-visible:ring-alert-ink/20">
              Retry
            </button>
          )}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto pb-28 md:pb-4">
        {loading ? (
          <ul aria-label="Loading products" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }, (_, index) => (
              <li key={index} className="h-30 animate-pulse rounded-2xl bg-white/70" />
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
                <ProductTile product={product} expired={isExpired(product)} onAdd={() => onAdd(product)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ProductTile({ product, expired, onAdd }: { product: IPosProduct; expired: boolean; onAdd: () => void }) {
  const outOfStock = product.stock_qty <= 0;
  const categoryLabel = product.category ?? "General";

  return (
    <button
      type="button"
      data-tile
      onClick={onAdd}
      aria-label={`${product.name}, ${formatGHS(product.price_minor)}${expired ? ", expired batch" : ""}`}
      className={cn(
        "prod flex flex-col justify-between w-full h-full min-h-[105px] rounded-[14px] bg-white border border-bg-3 p-3.5 text-left transition-all hover:border-green hover:shadow-[3px_3px_0_var(--ink)] active:scale-[0.98] outline-none cursor-pointer",
        expired && "border-danger/40",
        outOfStock && "opacity-60",
      )}
    >
      <div className="text-xs text-muted font-medium truncate">
        {categoryLabel}
        {product.is_regulated && (
          <span className="ml-1.5 inline-flex items-center rounded-sm bg-mint px-1 py-0.2 text-[0.625rem] font-bold text-mint-ink">
            Rx
          </span>
        )}
        {expired && <span className="ml-1 text-danger font-bold"> · Expired batch</span>}
      </div>
      <div className="font-semibold text-sm my-1 text-ink leading-snug line-clamp-2">
        {product.name}
      </div>
      <div className="font-heading font-extrabold text-base text-ink mt-auto">
        {formatGHS(product.price_minor)}
      </div>
    </button>
  );
}
