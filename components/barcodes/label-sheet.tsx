"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { ILabelProduct } from "@/interface";
import { labelsPerPage, type ILabelLayout, type TLabelPage } from "@/lib";
import { cn } from "@/lib/utils";

import { LabelCard } from "./label-card";

/** CSS pixels per millimetre (96 dpi), to scale a millimetre-sized sheet into the preview. */
const PX_PER_MM = 96 / 25.4;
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
  /** On screen, show where each sticker's edge is. */
  outlineSlots?: boolean;
}

/** One printed page at its true size: a grid of label slots in millimetres. */
function SheetPage({ page, layout, businessName, outlineSlots = false }: SheetPageProps) {
  const slots = Array.from({ length: labelsPerPage(layout) }, (_, index) => page[index] ?? null);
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
            barcode={product.barcode}
            size={layout.id}
            className={cn(outlineSlots && layout.columns > 1 && "outline-dashed outline-[0.2mm] outline-offset-[-0.1mm] outline-black/15")}
          />
        ) : (
          <div
            key={index}
            aria-hidden="true"
            className={cn(outlineSlots && "outline-dashed outline-[0.2mm] outline-offset-[-0.1mm] outline-black/10")}
          />
        ),
      )}
    </div>
  );
}

/** Scales a millimetre-sized page down (or up) to the width it's given, keeping its proportions. */
function ScaledPage({ layout, children }: { layout: ILabelLayout; children: React.ReactNode }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const pageWidthPx = layout.pageWidthMm * PX_PER_MM;
  const pageHeightPx = layout.pageHeightMm * PX_PER_MM;

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const scale = frameWidth > 0 ? frameWidth / pageWidthPx : 0;

  return (
    <div ref={frameRef} className="relative w-full overflow-hidden" style={{ height: pageHeightPx * scale }}>
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `scale(${scale})`, width: pageWidthPx, height: pageHeightPx }}
      >
        {children}
      </div>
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
 * The labels laid out for printing. On screen: each sheet (or roll label) scaled to fit, with the
 * sticker edges dashed. In print: a body-level copy at exact millimetre sizes under an `@page`
 * rule for the chosen layout, so `window.print()` yields true 50 × 25 mm or A4 output.
 */
export function LabelSheet({ pages, layout, businessName, previewPageLimit, className }: LabelSheetProps) {
  const hydrated = useIsHydrated();
  const shown = pages.slice(0, previewPageLimit);
  const isRoll = layout.columns === 1 && layout.rows === 1;

  return (
    <>
      <div
        className={cn(
          "grid gap-4",
          isRoll ? "grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] gap-3" : "mx-auto w-full max-w-xl",
          className,
        )}
      >
        {shown.map((page, index) => (
          <figure key={index} className="flex flex-col gap-1.5">
            <div
              className={cn(
                "overflow-hidden bg-white shadow-[0_1px_2px_rgb(29_30_27/0.06),0_8px_24px_rgb(29_30_27/0.08)] ring-1 ring-charcoal/5",
                isRoll ? "rounded-lg" : "rounded-sm",
              )}
            >
              <ScaledPage layout={layout}>
                <SheetPage page={page} layout={layout} businessName={businessName} outlineSlots />
              </ScaledPage>
            </div>
            {!isRoll && (
              <figcaption className="text-center text-xs font-medium text-stone">
                Sheet {index + 1} of {pages.length}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      {pages.length > shown.length && (
        <p className="mt-3 text-center text-xs text-stone">
          Showing the first {shown.length} of {pages.length} {isRoll ? "labels" : "sheets"}. All of them print.
        </p>
      )}

      {hydrated &&
        createPortal(
          <div className={PRINT_ROOT_CLASS} aria-hidden="true">
            <style>{printCss(layout)}</style>
            {pages.map((page, index) => (
              <SheetPage key={index} page={page} layout={layout} businessName={businessName} />
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
