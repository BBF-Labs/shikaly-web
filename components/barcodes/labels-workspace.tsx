"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Barcode,
  Minus,
  Plus,
  Printer,
  RotateCw,
  ScanLine,
  Search,
  Sticker,
} from "lucide-react";
import { useMemo } from "react";

import { Eyebrow, NoticeBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { OptionCard } from "@/components/ui/option-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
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
import { useBusinessCurrency } from "@/hooks/use-business-currency";

/** Which products the picker lists. */
export type TLabelFilter = "all" | "missing";

/** Pages drawn in the on-screen preview (every page still prints). */
const PREVIEW_PAGES: Record<TLabelLayoutId, number> = { thermal: 24, a4: 3 };
const SEARCH_INPUT_ID = "label-product-search";
const START_POSITION_ID = "label-start-position";

const CARD_CLASS =
  "rounded-[10px] border border-charcoal/10 bg-white p-4 sm:p-6 dark:bg-card dark:border-border";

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
  return [
    product.name,
    product.sku,
    product.barcode,
    product.category_name,
  ].some((field) => field?.toLowerCase().includes(needle));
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
    return all.filter(
      (product) =>
        (filter === "missing" ? !product.barcode : true) &&
        matchesSearch(product, needle),
    );
  }, [all, filter, search]);

  const selected = useMemo(
    () => all.filter((product) => selection[product.id] !== undefined),
    [all, selection],
  );
  const selectedWithoutBarcode = selected.filter((product) => !product.barcode);
  const requests = useMemo(
    () =>
      selected.map((product) => ({
        item: product,
        copies: selection[product.id] ?? 0,
      })),
    [selected, selection],
  );
  const pages = useMemo(
    () => paginateLabels(requests, layout, startPosition),
    [requests, layout, startPosition],
  );
  const total = totalLabels(requests);
  const canPrint = total > 0 && selectedWithoutBarcode.length === 0;
  const unselectedVisible = visible.filter(
    (product) => selection[product.id] === undefined,
  );

  return (
    <motion.div
      variants={reduceMotion ? undefined : STAGGER_CONTAINER}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      className="flex flex-col gap-5 sm:gap-6"
    >
      <motion.div
        variants={item}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="flex flex-col gap-1">
          <Eyebrow className="text-ember">Stock</Eyebrow>
          <h1 className="font-display text-[1.75rem] leading-tight font-extrabold tracking-tight sm:text-4xl">
            Barcode labels
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-stone sm:text-[0.9375rem]">
            Generate barcodes and print stickers for thermal rolls or A4 sheets.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="sm:w-auto"
          onClick={onScan}
        >
          <ScanLine className="size-4" aria-hidden="true" />
          <span>Scan barcode</span>
        </Button>
      </motion.div>

      <div className="grid gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <motion.section
          variants={item}
          aria-labelledby="label-products-title"
          className={cn(CARD_CLASS, "min-w-0")}
        >
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="label-products-title"
              className="font-display text-xl font-extrabold tracking-tight"
            >
              Products
            </h2>
            {selected.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClearSelection}
                className="h-7 text-xs font-semibold text-ember hover:text-ember-hover"
              >
                Clear ({selected.length})
              </Button>
            ) : null}
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <label htmlFor={SEARCH_INPUT_ID} className="sr-only">
              Search products
            </label>
            <Input
              id={SEARCH_INPUT_ID}
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search name, SKU, or barcode…"
              leftIcon={<Search className="size-4" />}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Show"
                className="flex items-center gap-1 rounded-[8px] border-[1.5px] border-border bg-white p-1 dark:border-border dark:bg-card"
              >
                <FilterChip
                  active={filter === "all"}
                  onClick={() => onFilterChange("all")}
                >
                  All <span className="opacity-70">({all.length})</span>
                </FilterChip>
                <FilterChip
                  active={filter === "missing"}
                  onClick={() => onFilterChange("missing")}
                >
                  Missing{" "}
                  <span
                    className={cn(
                      missingCount > 0 ? "font-bold text-ember" : "opacity-70",
                    )}
                  >
                    ({missingCount})
                  </span>
                </FilterChip>
              </div>
              {unselectedVisible.length > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    onSelectProducts(
                      unselectedVisible.map((product) => product.id),
                    )
                  }
                  className="h-7 text-xs font-semibold text-foreground hover:text-ember"
                >
                  Select all
                </Button>
              )}
            </div>
          </div>

          <div className="mt-4">
            {loadError ? (
              <div className="flex flex-col gap-3">
                <NoticeBanner live title="Couldn't load your products">
                  {loadError}
                </NoticeBanner>
                <Button variant="outline" size="sm" onClick={onRetry}>
                  <RotateCw className="size-3.5" aria-hidden="true" />
                  <span>Try again</span>
                </Button>
              </div>
            ) : loading ? (
              <div
                aria-label="Loading products"
                className="flex flex-col gap-2"
              >
                {Array.from({ length: 6 }, (_, index) => (
                  <Skeleton
                    key={index}
                    className="h-16 w-full rounded-[10px] border-[1.5px] border-border/40"
                  />
                ))}
              </div>
            ) : visible.length === 0 ? (
              <EmptyProducts filter={filter} searching={!!search.trim()} />
            ) : (
              <ul aria-label="Products" className="flex flex-col gap-2">
                {visible.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    copies={selection[product.id]}
                    onToggle={() => onToggleProduct(product.id)}
                    onCopiesChange={(copies) =>
                      onCopiesChange(product.id, copies)
                    }
                    onGenerate={() => onGenerate([product.id])}
                  />
                ))}
              </ul>
            )}
          </div>
        </motion.section>

        <motion.div
          variants={item}
          className="flex min-w-0 flex-col gap-5 sm:gap-6"
        >
          <section
            aria-labelledby="label-settings-title"
            className={CARD_CLASS}
          >
            <h2
              id="label-settings-title"
              className="font-display text-xl font-extrabold tracking-tight"
            >
              Label settings
            </h2>

            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-semibold text-foreground">
                Format
              </legend>
              <div
                role="radiogroup"
                aria-label="Label layout format"
                className="grid gap-2.5 sm:grid-cols-2"
              >
                {(Object.keys(LABEL_LAYOUTS) as TLabelLayoutId[]).map((id) => {
                  const option = LABEL_LAYOUTS[id];
                  const checked = id === layoutId;
                  return (
                    <OptionCard
                      key={id}
                      selected={checked}
                      onClick={() => onLayoutChange(id)}
                      icon={<LayoutGlyph layoutId={id} active={checked} />}
                      title={option.label}
                      description={option.detail}
                      className="rounded-[10px]"
                    />
                  );
                })}
              </div>
            </fieldset>

            {layoutId === "a4" && (
              <div className="mt-4 flex flex-col gap-1.5">
                <label
                  htmlFor={START_POSITION_ID}
                  className="text-sm font-semibold"
                >
                  Start position
                </label>
                <Select
                  value={String(startPosition)}
                  onValueChange={(val) =>
                    val && onStartPositionChange(Number(val))
                  }
                >
                  <SelectTrigger
                    id={START_POSITION_ID}
                    aria-describedby={`${START_POSITION_ID}-hint`}
                  >
                    <SelectValue placeholder="Start position" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from(
                      { length: labelsPerPage(layout) },
                      (_, index) => (
                        <SelectItem key={index} value={String(index + 1)}>
                          {index === 0
                            ? "Slot 1 (fresh sheet)"
                            : `Slot ${index + 1} (row ${Math.floor(index / layout.columns) + 1}, col ${(index % layout.columns) + 1})`}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
                <p
                  id={`${START_POSITION_ID}-hint`}
                  className="text-xs text-stone"
                >
                  Skip used stickers on partial sheets.
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between gap-3 rounded-[8px] border-[1.5px] border-border bg-stone-50 px-4 py-3 dark:border-border dark:bg-muted/30">
              <p className="text-sm text-foreground" aria-live="polite">
                <span className="font-display text-lg font-extrabold">
                  {total}
                </span>{" "}
                {total === 1 ? "label" : "labels"}
                {total > 0 && layoutId === "a4" && (
                  <span className="text-stone dark:text-muted-foreground">
                    {" "}
                    · {pages.length} {pages.length === 1 ? "sheet" : "sheets"}
                  </span>
                )}
                {total > 0 && layoutId === "thermal" && (
                  <span className="text-stone dark:text-muted-foreground">
                    {" "}
                    · Roll
                  </span>
                )}
              </p>
              <span className="text-xs text-stone dark:text-muted-foreground">
                {selected.length} {selected.length === 1 ? "item" : "items"}
              </span>
            </div>

            {selectedWithoutBarcode.length > 0 && (
              <div className="mt-3 flex flex-col gap-3 rounded-[8px] border-[1.5px] border-ember/30 bg-ember-soft/40 p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-ember-soft/10">
                <p className="text-sm leading-relaxed text-charcoal dark:text-foreground">
                  <span className="font-semibold">
                    {selectedWithoutBarcode.length} selected{" "}
                    {selectedWithoutBarcode.length === 1
                      ? "item has"
                      : "items have"}{" "}
                    no barcode.
                  </span>
                </p>
                <Button
                  size="sm"
                  variant="forest"
                  className="sm:w-auto shrink-0"
                  onClick={() =>
                    onGenerate(
                      selectedWithoutBarcode.map((product) => product.id),
                    )
                  }
                >
                  <Barcode className="size-3.5" aria-hidden="true" />
                  <span>
                    Generate{" "}
                    {selectedWithoutBarcode.length === 1
                      ? "barcode"
                      : "barcodes"}
                  </span>
                </Button>
              </div>
            )}

            <Button
              className="mt-4 w-full"
              variant="forest"
              size="default"
              disabled={!canPrint}
              onClick={onPrint}
            >
              <Printer className="size-4" aria-hidden="true" />
              <span>
                {total > 0
                  ? `Print ${total} ${total === 1 ? "label" : "labels"}`
                  : "Print labels"}
              </span>
            </Button>
            <p className="mt-2.5 text-center text-xs leading-relaxed text-stone dark:text-muted-foreground">
              {layoutId === "thermal"
                ? "Setup: Paper 50×25mm, margins none, scale 100%."
                : "Setup: A4 size, margins none, scale 100%."}
            </p>
          </section>

          <section aria-labelledby="label-preview-title" className={CARD_CLASS}>
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="label-preview-title"
                className="font-display text-xl font-extrabold tracking-tight"
              >
                Preview
              </h2>
              <span className="text-xs font-medium text-stone dark:text-muted-foreground">
                {layoutId === "thermal"
                  ? "Continuous roll · 50×25mm"
                  : "A4 · 3×8 grid (24 per sheet)"}
              </span>
            </div>
            <div
              aria-label="Label preview"
              role="region"
              className="mt-4 max-h-[260px] overflow-y-auto overflow-x-hidden rounded-[10px] border border-charcoal/10 bg-stone-50/50 p-3 sm:p-4 dark:border-border dark:bg-muted/20"
            >
              {pages.length > 0 ? (
                <LabelSheet
                  pages={pages}
                  layout={layout}
                  businessName={businessName}
                  previewPageLimit={PREVIEW_PAGES[layoutId]}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                  <div className="mb-1 grid size-14 shrink-0 aspect-square place-items-center rounded-[8px] bg-forest text-mint shadow-[3px_3px_0_var(--color-ember)] [&_svg]:size-6 [&_svg]:aspect-square [&_svg]:shrink-0">
                    <Sticker className="size-6 text-mint" aria-hidden="true" />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-charcoal dark:text-foreground">
                    Nothing to preview yet
                  </p>
                  <p className="max-w-xs text-xs leading-relaxed text-stone dark:text-muted-foreground">
                    Select products on the left to preview print-ready labels
                    here.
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
    <Button
      type="button"
      variant={active ? "forest" : "ghost"}
      size="sm"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "h-7 rounded-[8px] px-3 text-xs font-semibold transition-all duration-150",
        active
          ? "border-[1.5px] border-forest shadow-none"
          : "text-stone hover:text-charcoal",
      )}
    >
      {children}
    </Button>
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
  const { format: formatPrice } = useBusinessCurrency();
  const selected = copies !== undefined;
  const checkboxId = `label-pick-${product.id}`;
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      layout="position"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className={cn(
        "group flex flex-col gap-2.5 rounded-[10px] border-[1.5px] p-3 transition-all duration-150 sm:flex-row sm:items-center sm:gap-3",
        selected
          ? "border-forest bg-forest/[0.04] shadow-[3px_3px_0_#072415] dark:border-mint dark:bg-mint/10 dark:shadow-[3px_3px_0_var(--color-mint)]"
          : "border-border bg-white hover:border-ink hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:shadow-none dark:bg-card dark:border-border dark:hover:border-foreground dark:hover:shadow-[3px_3px_0_var(--foreground)]",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Checkbox
          id={checkboxId}
          checked={selected}
          onChange={onToggle}
          className="mt-0.5 transition-transform duration-100 group-hover:scale-105 active:scale-95"
        />
        <label
          htmlFor={checkboxId}
          className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1"
        >
          <span className="text-sm font-semibold text-charcoal transition-colors group-hover:text-forest dark:text-foreground dark:group-hover:text-mint sm:text-[0.9375rem]">
            {product.name}
          </span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone">
            <span className="font-mono font-medium tabular-nums text-charcoal dark:text-foreground/90">
              {labelPrice(
                product.retail_price_minor,
                product.unit_of_measure,
                formatPrice,
              )}
            </span>
            {product.barcode ? (
              <span className="font-mono text-stone dark:text-muted-foreground">
                {product.barcode}
              </span>
            ) : (
              <span className="text-xs font-semibold text-ember">
                No barcode
              </span>
            )}
          </span>
        </label>
      </div>

      <div className="flex items-center justify-end gap-2 pl-7 sm:pl-0">
        {!product.barcode && (
          <Button
            type="button"
            variant="forest"
            size="xs"
            onClick={onGenerate}
            aria-label={`Generate a barcode for ${product.name}`}
            className="h-7 rounded-[8px] border-[1.5px] px-2 text-xs font-semibold shadow-2xs transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Barcode className="size-3.5 mr-1" aria-hidden="true" />
            <span>Generate</span>
          </Button>
        )}
        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.12 }}
            >
              <CopiesStepper
                name={product.name}
                copies={copies}
                onChange={onCopiesChange}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

function CopiesStepper({
  name,
  copies,
  onChange,
}: {
  name: string;
  copies: number;
  onChange: (copies: number) => void;
}) {
  const clamp = (value: number) =>
    Math.min(Math.max(Math.trunc(value) || 1, 1), MAX_LABEL_COPIES);
  return (
    <div
      role="group"
      aria-label={`Copies of ${name}`}
      className="flex items-center gap-1 rounded-[10px] bg-sand p-1"
    >
      <Button
        type="button"
        variant="outline"
        size="icon-xs"
        aria-label="One fewer"
        disabled={copies <= 1}
        onClick={() => onChange(clamp(copies - 1))}
      >
        <Minus className="size-3.5" aria-hidden="true" />
      </Button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_LABEL_COPIES}
        value={copies}
        aria-label={`Copies of ${name}`}
        onChange={(event) => onChange(clamp(Number(event.target.value)))}
        className="h-7 w-9 [appearance:textfield] bg-transparent text-center font-display text-sm font-bold tabular-nums text-charcoal outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="outline"
        size="icon-xs"
        aria-label="One more"
        disabled={copies >= MAX_LABEL_COPIES}
        onClick={() => onChange(clamp(copies + 1))}
      >
        <Plus className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}

/**
 * Format layout icon:
 * Both thermal roll and A4 sheet use matching rich theme color for sticker boxes,
 * providing clear visual affordance.
 */
function LayoutGlyph({
  layoutId,
  active,
}: {
  layoutId: TLabelLayoutId;
  active: boolean;
}) {
  if (layoutId === "thermal") {
    return (
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 flex-col items-center justify-center gap-1"
      >
        <span
          className={cn(
            "h-2.5 w-5 rounded-[2px] transition-colors shadow-2xs",
            active ? "bg-ember" : "bg-charcoal/40 dark:bg-muted-foreground/40",
          )}
        />
        <span
          className={cn(
            "h-2.5 w-5 rounded-[2px] transition-colors",
            active
              ? "bg-charcoal/15 dark:bg-muted-foreground/20"
              : "bg-charcoal/10 dark:bg-muted-foreground/10",
          )}
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-7 shrink-0 items-center justify-center"
    >
      <span className="grid grid-cols-3 gap-0.5 p-0.5">
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className={cn(
              "size-1.5 rounded-[1px] transition-colors shadow-2xs",
              active
                ? index < 9
                  ? "bg-ember"
                  : "bg-ember/35"
                : "bg-charcoal/25 dark:bg-muted-foreground/25",
            )}
          />
        ))}
      </span>
    </span>
  );
}

function EmptyProducts({
  filter,
  searching,
}: {
  filter: TLabelFilter;
  searching: boolean;
}) {
  const message = searching
    ? "No products match that search."
    : filter === "missing"
      ? "Every product has a barcode."
      : "No products yet. Add products to get started.";
  return (
    <p className="rounded-[10px] border-[1.5px] border-dashed border-border bg-stone-50/50 px-4 py-8 text-center text-sm text-stone dark:border-border dark:bg-muted/20 dark:text-muted-foreground">
      {message}
    </p>
  );
}
