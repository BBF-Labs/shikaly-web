"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { ILabelProduct } from "@/interface";
import { labelsPerPage, type ILabelLayout, type TLabelPage } from "@/lib";
import { cn } from "@/lib/utils";

import { LabelCard } from "./label-card";

/** The print-only root, a direct child of <body> so print CSS can hide everything else. */
const PRINT_ROOT_CLASS = "shk-label-print";
const PAGE_CLASS = "shk-label-page";

/**
 * Print CSS for one layout: an exact `@page` size with no margin, the rest of the app hidden, one
 * sheet (or one roll label) per printed page. Kept beside the markup it styles.
 */
function printCss(layout: ILabelLayout): string {
  return `
@media screen { .${PRINT_ROOT_CLASS} { display: none !important; } }
@media print {
  @page { size: ${layout.pageSize}; margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; min-height: 0 !important; height: auto !important; overflow: visible !important; }
  body > *:not(.${PRINT_ROOT_CLASS}) { display: none !important; }
  .${PRINT_ROOT_CLASS} { display: block !important; }
  .${PAGE_CLASS} { break-after: page; page-break-after: always; overflow: hidden; }
  .${PAGE_CLASS}:last-child { break-after: auto; page-break-after: auto; }
  .${PRINT_ROOT_CLASS} * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`;
}

interface SheetPageProps {
  page: TLabelPage<ILabelProduct>;
  layout: ILabelLayout;
  businessName: string;
  outlineSlots?: boolean;
}

/** One printed page at its true size in millimetres for @media print. */
function SheetPage({
  page,
  layout,
  businessName,
  outlineSlots = false,
}: SheetPageProps) {
  const slots = Array.from(
    { length: labelsPerPage(layout) },
    (_, index) => page[index] ?? null,
  );
  return (
    <div
      className={cn(PAGE_CLASS, "grid bg-white")}
      style={{
        width: `${layout.pageWidthMm}mm`,
        height: `${layout.pageHeightMm}mm`,
        padding: `${layout.marginTopMm}mm ${layout.marginLeftMm}mm`,
        gridTemplateColumns: `repeat(${layout.columns}, ${layout.labelWidthMm}mm)`,
        gridTemplateRows: `repeat(${layout.rows}, ${layout.labelHeightMm}mm)`,
      }}
    >
      {slots.map((product, index) =>
        product ? (
          <LabelCard
            key={index}
            businessName={businessName}
            title={product.name}
            priceMinor={product.retail_price_minor}
            unit={product.unit_of_measure}
            sku={product.sku}
            barcode={product.barcode}
            size={layout.id}
            forPrint
            className={cn(
              outlineSlots &&
                layout.columns > 1 &&
                "outline-dashed outline-[0.2mm] outline-offset-[-0.1mm] outline-black/15",
            )}
          />
        ) : (
          <div
            key={index}
            aria-hidden="true"
            className={cn(
              outlineSlots &&
                "outline-dashed outline-[0.2mm] outline-offset-[-0.1mm] outline-black/10",
            )}
          />
        ),
      )}
    </div>
  );
}

export interface LabelSheetProps {
  pages: TLabelPage<ILabelProduct>[];
  layout: ILabelLayout;
  businessName: string;
  /** Most pages drawn on screen; every page still prints. */
  previewPageLimit: number;
  className?: string;
}

/**
 * Merged label preview and print runner:
 * - On-screen: tactile dashed-border sticker cards matching the UI prototype reference.
 * - Thermal roll: responsive auto-fill sticker grid.
 * - A4 sheet: realistic 3×8 sheet card with empty slot placeholders and sheet pagination.
 * - In print: calibrated vector millimetre sheets via body portal.
 */
export function LabelSheet({
  pages,
  layout,
  businessName,
  previewPageLimit,
  className,
}: LabelSheetProps) {
  const hydrated = useIsHydrated();
  const [sheetIndex, setSheetIndex] = useState(0);

  const isRoll = layout.columns === 1 && layout.rows === 1;
  const safeSheetIndex = Math.min(sheetIndex, Math.max(0, pages.length - 1));
  const currentPage = pages[safeSheetIndex] ?? pages[0] ?? [];
  const shown = pages.slice(0, previewPageLimit);

  return (
    <>
      <div className={cn("min-w-0", className)}>
        {isRoll ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(80mm,1fr))] justify-items-center gap-3">
              {shown.map((page, index) => {
                const product = page[0];
                if (!product) return null;
                return (
                  <LabelCard
                    key={index}
                    businessName={businessName}
                    title={product.name}
                    priceMinor={product.retail_price_minor}
                    unit={product.unit_of_measure}
                    sku={product.sku}
                    barcode={product.barcode}
                    size="thermal"
                  />
                );
              })}
            </div>
            {pages.length > shown.length && (
              <p className="text-center text-xs text-stone">
                Showing first {shown.length} of {pages.length} labels on roll.
                All labels print.
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {pages.length > 1 && (
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-charcoal">
                  Sheet {safeSheetIndex + 1} of {pages.length}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={safeSheetIndex === 0}
                    onClick={() =>
                      setSheetIndex((prev) => Math.max(0, prev - 1))
                    }
                    aria-label="Previous sheet"
                  >
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={safeSheetIndex >= pages.length - 1}
                    onClick={() =>
                      setSheetIndex((prev) =>
                        Math.min(pages.length - 1, prev + 1),
                      )
                    }
                    aria-label="Next sheet"
                  >
                    <span>Next</span>
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}

            <div className="mx-auto w-full max-w-full overflow-x-auto rounded-[14px] border-[1.5px] border-border bg-white p-3.5 shadow-sm dark:border-border dark:bg-card sm:p-4">
              <div
                className="mx-auto grid w-fit gap-0"
                style={{
                  gridTemplateColumns: `repeat(${layout.columns}, ${layout.labelWidthMm}mm)`,
                }}
              >
                {Array.from({ length: labelsPerPage(layout) }, (_, index) => {
                  const product = currentPage[index] ?? null;
                  return product ? (
                    <LabelCard
                      key={index}
                      businessName={businessName}
                      title={product.name}
                      priceMinor={product.retail_price_minor}
                      unit={product.unit_of_measure}
                      sku={product.sku}
                      barcode={product.barcode}
                      size="a4"
                    />
                  ) : (
                    <div
                      key={index}
                      aria-hidden="true"
                      style={{
                        width: `${layout.labelWidthMm}mm`,
                        height: `${layout.labelHeightMm}mm`,
                      }}
                      className="flex flex-col items-center justify-center rounded-lg border border-dashed border-charcoal/15 bg-sand/30 p-2 text-center"
                    >
                      <span className="font-mono text-[10px] font-medium text-stone/50">
                        Slot {index + 1}
                      </span>
                      <span className="text-[9px] text-stone/40">Blank</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {hydrated &&
        createPortal(
          <div className={PRINT_ROOT_CLASS} aria-hidden="true">
            <style>{printCss(layout)}</style>
            {pages.map((page, index) => (
              <SheetPage
                key={index}
                page={page}
                layout={layout}
                businessName={businessName}
              />
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
