"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, Printer, RotateCw, ScanLine, Search, Sticker, WandSparkles } from "lucide-react";
import { useMemo } from "react";

import { Eyebrow, NoticeBanner, PillButton, SelectInput } from "@/components/auth";
import type { ILabelProduct } from "@/interface";
import {
  FADE_UP,
  LABEL_LAYOUTS,
  MAX_LABEL_COPIES,
  STAGGER_CONTAINER,
  labelsPerPage,
  paginateLabels,
  totalLabels,
  type TLabelLayoutId,
} from "@/lib";
import { cn } from "@/lib/utils";

import { labelPrice } from "./label-card";
import { LabelSheet } from "./label-sheet";

/** Which products the picker lists. */
export type TLabelFilter = "all" | "missing";

/** Pages drawn in the on-screen preview (every page still prints). */
const PREVIEW_PAGES: Record<TLabelLayoutId, number> = { thermal: 24, a4: 3 };
const SEARCH_INPUT_ID = "label-product-search";
const START_POSITION_ID = "label-start-position";

const CARD_CLASS = "rounded-[1.75rem] bg-white p-4 shadow-[0_1px_2px_rgb(29_30_27/0.04)] sm:p-6";

export interface LabelsWorkspaceProps {
  businessName: string;
  products: ILabelProduct[] | undefined;
  loading: boolean;
  /** Why the product list didn't load, if it didn't. */
  loadError: string | null;
  onRetry: () => void;
  search: string;
  onSearchChange: (search: string) => void;
  filter: TLabelFilter;
  onFilterChange: (filter: TLabelFilter) => void;
  /** Selected product id → copies to print. */
  selection: Record<string, number>;
  onToggleProduct: (productId: string) => void;
  onCopiesChange: (productId: string, copies: number) => void;
  onSelectProducts: (productIds: string[]) => void;
  onClearSelection: () => void;
  layoutId: TLabelLayoutId;
  onLayoutChange: (layoutId: TLabelLayoutId) => void;
  /** First free sticker on a part-used A4 sheet (1-based). */
  startPosition: number;
  onStartPositionChange: (position: number) => void;
  onGenerate: (productIds: string[]) => void;
  onScan: () => void;
  onPrint: () => void;
}

function matchesSearch(product: ILabelProduct, needle: string): boolean {
  if (!needle) return true;
  return [product.name, product.sku, product.barcode, product.category_name].some((field) =>
    field?.toLowerCase().includes(needle),
  );
}

/**
 * §21.7's label desk: pick products and copies, give loose items a barcode, choose a thermal roll
 * or an A4 sheet, check the live preview and print.
 */
export function LabelsWorkspace({
  businessName,
  products,
  loading,
  loadError,
  onRetry,
  search,
  onSearchChange,
  filter,
  onFilterChange,
  selection,
  onToggleProduct,
  onCopiesChange,
  onSelectProducts,
  onClearSelection,
  layoutId,
  onLayoutChange,
  startPosition,
  onStartPositionChange,
  onGenerate,
  onScan,
  onPrint,
}: LabelsWorkspaceProps) {
  const reduceMotion = useReducedMotion();
  const item = reduceMotion ? undefined : FADE_UP;
  const layout = LABEL_LAYOUTS[layoutId];
  const all = useMemo(() => products ?? [], [products]);
  const missingCount = all.filter((product) => !product.barcode).length;

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return all.filter((product) => (filter === "missing" ? !product.barcode : true) && matchesSearch(product, needle));
  }, [all, filter, search]);

  const selected = useMemo(() => all.filter((product) => selection[product.id] !== undefined), [all, selection]);
  const selectedWithoutBarcode = selected.filter((product) => !product.barcode);
  const requests = useMemo(
    () => selected.map((product) => ({ item: product, copies: selection[product.id] ?? 0 })),
    [selected, selection],
  );
  const pages = useMemo(() => paginateLabels(requests, layout, startPosition), [requests, layout, startPosition]);
  const total = totalLabels(requests);
  const canPrint = total > 0 && selectedWithoutBarcode.length === 0;
  const unselectedVisible = visible.filter((product) => selection[product.id] === undefined);

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col gap-5 sm:gap-6"
    >
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <Eyebrow className="text-ember">Stock</Eyebrow>
          <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl">
            Barcode labels
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-stone sm:text-[0.9375rem]">
            Give loose goods and your own items a barcode, then print stickers for a thermal roll or an A4 sheet.
          </p>
        </div>
        <PillButton
          variant="outline"
          size="md"
          className="sm:w-auto"
          icon={<ScanLine aria-hidden="true" />}
          onClick={onScan}
        >
          Scan to look up
        </PillButton>
      </motion.div>

      <div className="grid gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <motion.section variants={item} aria-labelledby="label-products-title" className={cn(CARD_CLASS, "min-w-0")}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="label-products-title" className="font-display text-xl font-extrabold tracking-tight">
              Products
            </h2>
            {selected.length > 0 ? (
              <button
                type="button"
                onClick={onClearSelection}
                className="pressable rounded-full text-sm font-semibold text-ember outline-none hover:text-ember-hover focus-visible:ring-4 focus-visible:ring-ember/30"
              >
                Clear {selected.length} selected
              </button>
            ) : null}
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <label htmlFor={SEARCH_INPUT_ID} className="sr-only">
              Search products
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone" aria-hidden="true" />
              <input
                id={SEARCH_INPUT_ID}
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search by name, SKU or barcode"
                className="h-11 w-full min-w-0 rounded-xl bg-sand pr-3.5 pl-10 font-body text-sm text-charcoal ring-1 ring-charcoal/5 outline-none placeholder:text-stone/80 focus-visible:ring-2 focus-visible:ring-ember sm:text-base"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label="Show" className="flex gap-1 rounded-full bg-sand p-1">
                <FilterChip active={filter === "all"} onClick={() => onFilterChange("all")}>
                  All items <span className="text-stone">{all.length}</span>
                </FilterChip>
                <FilterChip active={filter === "missing"} onClick={() => onFilterChange("missing")}>
                  Missing barcode <span className={cn(missingCount > 0 ? "text-ember" : "text-stone")}>{missingCount}</span>
                </FilterChip>
              </div>
              {unselectedVisible.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectProducts(unselectedVisible.map((product) => product.id))}
                  className="pressable rounded-full px-2 py-1 text-sm font-semibold text-charcoal outline-none hover:text-ember focus-visible:ring-4 focus-visible:ring-ember/30"
                >
                  Select all shown
                </button>
              )}
            </div>
          </div>

          <div className="mt-4">
            {loadError ? (
              <div className="flex flex-col gap-3">
                <NoticeBanner live title="Couldn't load your products">
                  {loadError}
                </NoticeBanner>
                <PillButton variant="outline" size="md" icon={<RotateCw aria-hidden="true" />} onClick={onRetry}>
                  Try again
                </PillButton>
              </div>
            ) : loading ? (
              <ul aria-label="Loading products" className="flex flex-col gap-2">
                {Array.from({ length: 6 }, (_, index) => (
                  <li key={index} className="h-16 animate-pulse rounded-2xl bg-sand motion-reduce:animate-none" />
                ))}
              </ul>
            ) : visible.length === 0 ? (
              <EmptyProducts filter={filter} searching={!!search.trim()} />
            ) : (
              <ul aria-label="Products" className="-mx-1 flex flex-col gap-1.5">
                {visible.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    copies={selection[product.id]}
                    onToggle={() => onToggleProduct(product.id)}
                    onCopiesChange={(copies) => onCopiesChange(product.id, copies)}
                    onGenerate={() => onGenerate([product.id])}
                  />
                ))}
              </ul>
            )}
          </div>
        </motion.section>

        <motion.div variants={item} className="flex min-w-0 flex-col gap-5 sm:gap-6">
          <section aria-labelledby="label-print-title" className={CARD_CLASS}>
            <h2 id="label-print-title" className="font-display text-xl font-extrabold tracking-tight">
              Print
            </h2>

            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-semibold">Layout</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {(Object.keys(LABEL_LAYOUTS) as TLabelLayoutId[]).map((id) => {
                  const option = LABEL_LAYOUTS[id];
                  const checked = id === layoutId;
                  return (
                    <label
                      key={id}
                      className={cn(
                        "pressable flex cursor-pointer items-start gap-3 rounded-2xl p-3.5 ring-1 has-focus-visible:ring-4 has-focus-visible:ring-ember/30",
                        checked ? "bg-ember-soft/60 ring-ember" : "bg-white ring-charcoal/10 hover:bg-sand",
                      )}
                    >
                      <input
                        type="radio"
                        name="label-layout"
                        value={id}
                        checked={checked}
                        onChange={() => onLayoutChange(id)}
                        className="sr-only"
                      />
                      <LayoutGlyph layoutId={id} active={checked} />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-sm font-semibold">{option.label}</span>
                        <span className="text-xs leading-relaxed text-stone">{option.detail}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {layoutId === "a4" && (
              <div className="mt-4 flex flex-col gap-1.5">
                <label htmlFor={START_POSITION_ID} className="text-sm font-semibold">
                  Start at label
                </label>
                <SelectInput
                  id={START_POSITION_ID}
                  value={startPosition}
                  onChange={(event) => onStartPositionChange(Number(event.target.value))}
                  aria-describedby={`${START_POSITION_ID}-hint`}
                >
                  {Array.from({ length: labelsPerPage(layout) }, (_, index) => (
                    <option key={index} value={index + 1}>
                      {index === 0 ? "1 (a fresh sheet)" : `${index + 1} (row ${Math.floor(index / layout.columns) + 1}, column ${(index % layout.columns) + 1})`}
                    </option>
                  ))}
                </SelectInput>
                <p id={`${START_POSITION_ID}-hint`} className="text-xs text-stone">
                  Skip the stickers already peeled off a part-used sheet.
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-sand px-4 py-3">
              <p className="text-sm" aria-live="polite">
                <span className="font-display text-lg font-extrabold">{total}</span>{" "}
                {total === 1 ? "label" : "labels"}
                {total > 0 && layoutId === "a4" && (
                  <span className="text-stone">
                    {" "}
                    · {pages.length} {pages.length === 1 ? "sheet" : "sheets"}
                  </span>
                )}
                {total > 0 && layoutId === "thermal" && <span className="text-stone"> on the roll</span>}
              </p>
              <span className="text-xs text-stone">{selected.length} {selected.length === 1 ? "item" : "items"}</span>
            </div>

            {selectedWithoutBarcode.length > 0 && (
              <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-ember-soft/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm leading-relaxed">
                  <span className="font-semibold">
                    {selectedWithoutBarcode.length} selected {selectedWithoutBarcode.length === 1 ? "item has" : "items have"} no barcode.
                  </span>{" "}
                  Generate {selectedWithoutBarcode.length === 1 ? "one" : "them"} before printing.
                </p>
                <PillButton
                  size="md"
                  variant="dark"
                  className="sm:w-auto"
                  icon={<WandSparkles aria-hidden="true" />}
                  onClick={() => onGenerate(selectedWithoutBarcode.map((product) => product.id))}
                >
                  Generate {selectedWithoutBarcode.length === 1 ? "barcode" : `${selectedWithoutBarcode.length} barcodes`}
                </PillButton>
              </div>
            )}

            <PillButton className="mt-4" icon={<Printer aria-hidden="true" />} disabled={!canPrint} onClick={onPrint}>
              {total > 0 ? `Print ${total} ${total === 1 ? "label" : "labels"}` : "Print labels"}
            </PillButton>
            <p className="mt-2.5 text-center text-xs leading-relaxed text-stone">
              {layoutId === "thermal"
                ? "In the print dialog pick your label printer, paper 50 × 25 mm, margins none, scale 100%."
                : "In the print dialog choose A4, margins none and scale 100% (not “Fit to page”)."}
            </p>
          </section>

          <section aria-labelledby="label-preview-title" className={CARD_CLASS}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="label-preview-title" className="font-display text-xl font-extrabold tracking-tight">
                Preview
              </h2>
              <span className="text-xs font-medium text-stone">
                {layout.labelWidthMm} × {layout.labelHeightMm} mm
              </span>
            </div>
            <div aria-label="Label preview" role="region" className="mt-4 rounded-2xl bg-sand p-3 sm:p-5">
              {pages.length > 0 ? (
                <LabelSheet
                  pages={pages}
                  layout={layout}
                  businessName={businessName}
                  previewPageLimit={PREVIEW_PAGES[layoutId]}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                  <span className="flex size-11 items-center justify-center rounded-full bg-white text-ember">
                    <Sticker className="size-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-semibold">Nothing to print yet</p>
                  <p className="max-w-xs text-xs leading-relaxed text-stone">
                    Tick the products you want stickers for and their labels appear here.
                  </p>
                </div>
              )}
            </div>
          </section>
        </motion.div>
      </div>
    </motion.div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "pressable inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold outline-none focus-visible:ring-4 focus-visible:ring-ember/30",
        active ? "bg-white text-charcoal shadow-[0_1px_2px_rgb(29_30_27/0.08)]" : "text-charcoal/75 hover:text-charcoal",
      )}
    >
      {children}
    </button>
  );
}

function ProductRow({
  product,
  copies,
  onToggle,
  onCopiesChange,
  onGenerate,
}: {
  product: ILabelProduct;
  /** Undefined when not selected. */
  copies: number | undefined;
  onToggle: () => void;
  onCopiesChange: (copies: number) => void;
  onGenerate: () => void;
}) {
  const selected = copies !== undefined;
  const checkboxId = `label-pick-${product.id}`;

  return (
    <li
      className={cn(
        "flex flex-col gap-2.5 rounded-2xl px-3 py-3 transition-colors sm:flex-row sm:items-center sm:gap-3",
        selected ? "bg-ember-soft/40" : "hover:bg-sand",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <input
          id={checkboxId}
          type="checkbox"
          checked={selected}
          onChange={onToggle}
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-ember"
        />
        <label htmlFor={checkboxId} className="flex min-w-0 flex-1 cursor-pointer flex-col gap-0.5">
          <span className="text-sm font-semibold text-charcoal sm:text-[0.9375rem]">{product.name}</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone">
            <span className="tabular-nums">{labelPrice(product.retail_price_minor, product.unit_of_measure)}</span>
            {product.barcode ? (
              <span className="font-mono text-charcoal/80">{product.barcode}</span>
            ) : (
              <span className="rounded-full bg-ember-soft px-2 py-0.5 font-semibold text-ember">No barcode</span>
            )}
          </span>
        </label>
      </div>

      <div className="flex items-center justify-end gap-2 pl-8 sm:pl-0">
        {!product.barcode && (
          <button
            type="button"
            onClick={onGenerate}
            aria-label={`Generate a barcode for ${product.name}`}
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-full bg-charcoal px-3.5 text-xs font-semibold text-white outline-none hover:bg-charcoal/90 focus-visible:ring-4 focus-visible:ring-charcoal/25"
          >
            <WandSparkles className="size-3.5" aria-hidden="true" />
            Generate
          </button>
        )}
        {selected && <CopiesStepper name={product.name} copies={copies} onChange={onCopiesChange} />}
      </div>
    </li>
  );
}

function CopiesStepper({ name, copies, onChange }: { name: string; copies: number; onChange: (copies: number) => void }) {
  const clamp = (value: number) => Math.min(Math.max(Math.trunc(value) || 1, 1), MAX_LABEL_COPIES);
  const stepClass =
    "pressable inline-flex size-9 items-center justify-center rounded-full text-charcoal outline-none hover:bg-sand focus-visible:ring-4 focus-visible:ring-ember/30 disabled:opacity-40";
  return (
    <div role="group" aria-label={`Copies of ${name}`} className="flex items-center rounded-full bg-white ring-1 ring-charcoal/10">
      <button type="button" aria-label="One fewer" className={stepClass} disabled={copies <= 1} onClick={() => onChange(clamp(copies - 1))}>
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_LABEL_COPIES}
        value={copies}
        aria-label={`Copies of ${name}`}
        onChange={(event) => onChange(clamp(Number(event.target.value)))}
        className="h-9 w-11 [appearance:textfield] bg-transparent text-center text-sm font-semibold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label="One more"
        className={stepClass}
        disabled={copies >= MAX_LABEL_COPIES}
        onClick={() => onChange(clamp(copies + 1))}
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** A tiny drawing of the paper: one sticker on a roll, or a grid on a sheet. */
function LayoutGlyph({ layoutId, active }: { layoutId: TLabelLayoutId; active: boolean }) {
  const tone = active ? "bg-ember" : "bg-charcoal/25";
  if (layoutId === "thermal") {
    return (
      <span aria-hidden="true" className="flex h-10 w-8 shrink-0 flex-col items-center justify-center gap-1 rounded-md bg-sand">
        <span className={cn("h-2.5 w-6 rounded-xs", tone)} />
        <span className="h-2.5 w-6 rounded-xs bg-charcoal/10" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="grid h-10 w-8 shrink-0 grid-cols-3 gap-0.5 rounded-md bg-sand p-1">
      {Array.from({ length: 12 }, (_, index) => (
        <span key={index} className={cn("rounded-[1px]", index < 9 ? tone : "bg-charcoal/10")} />
      ))}
    </span>
  );
}

function EmptyProducts({ filter, searching }: { filter: TLabelFilter; searching: boolean }) {
  const message = searching
    ? "No products match that search."
    : filter === "missing"
      ? "Every product has a barcode. Nice."
      : "No products yet. Add products and they show up here.";
  return <p className="rounded-2xl bg-sand px-4 py-8 text-center text-sm text-stone">{message}</p>;
}
