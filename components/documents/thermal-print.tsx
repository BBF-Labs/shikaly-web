"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { TPaperWidthMm } from "@/interface";
import { cn } from "@/lib/utils";

import { thermalPrintableWidthMm, THERMAL_DEFAULT_PAPER_WIDTH_MM } from "./thermal-styles";

const PX_PER_MM = 96 / 25.4;
const PAGE_STYLE_ID = "shk-thermal-page-size";

// The roll as it looks on screen: the paper's full width, the slip centred on its printable width.
export function ThermalPaper({
  children,
  className,
  id,
  paperWidthMm = THERMAL_DEFAULT_PAPER_WIDTH_MM,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  paperWidthMm?: TPaperWidthMm;
}) {
  return (
    <div
      id={id}
      className={cn(
        "mx-auto bg-card  [mask-image:linear-gradient(to_bottom,black_calc(100%-8px),transparent)]",
        className,
      )}
      style={{
        width: `${paperWidthMm}mm`,
        maxWidth: "100%",
        padding: "2mm 0",
      }}
    >
      {children}
    </div>
  );
}

/** Sizes the printed page to the slip itself so a thermal roll is not fed a full-height page. */
function useThermalPageHeight(
  rootClass: string,
  slipClass: string,
  printWidthMm: number,
  enabled: boolean,
): void {
  useEffect(() => {
    if (!enabled) return;

    const apply = () => {
      const slip = document.querySelector<HTMLElement>(`.${slipClass}`);
      const root = document.querySelector<HTMLElement>(`.${rootClass}`);
      if (!slip || !root) return;
      const previous = root.getAttribute("style");
      // The screen stylesheet hides the root with !important, so the measuring styles must be important too.
      for (const [property, value] of [
        ["display", "block"],
        ["visibility", "hidden"],
        ["position", "absolute"],
        ["left", "-9999px"],
        ["width", `${printWidthMm}mm`],
      ]) {
        root.style.setProperty(property, value, "important");
      }
      const heightMm =
        Math.ceil(slip.getBoundingClientRect().height / PX_PER_MM) + 2;
      if (previous === null) root.removeAttribute("style");
      else root.setAttribute("style", previous);
      const style =
        document.getElementById(PAGE_STYLE_ID) ??
        document.head.appendChild(document.createElement("style"));
      style.id = PAGE_STYLE_ID;
      style.textContent = `@media print { @page { size: ${printWidthMm}mm ${heightMm}mm; margin: 0; } html, body { display: block !important; height: ${heightMm}mm !important; min-height: 0 !important; } }`;
    };
    const clear = () => document.getElementById(PAGE_STYLE_ID)?.remove();

    window.addEventListener("beforeprint", apply);
    window.addEventListener("afterprint", clear);
    return () => {
      window.removeEventListener("beforeprint", apply);
      window.removeEventListener("afterprint", clear);
      clear();
    };
  }, [rootClass, slipClass, printWidthMm, enabled]);
}

// Renders the slip off-screen and prints only its head-width content (72 mm or 48 mm) at its own
// height, matching the printable paper size selected in the browser dialog.
export function ThermalPrint({
  rootClass,
  slipClass,
  enabled = true,
  paperWidthMm = THERMAL_DEFAULT_PAPER_WIDTH_MM,
  children,
}: {
  rootClass: string;
  slipClass: string;
  enabled?: boolean;
  paperWidthMm?: TPaperWidthMm;
  children: ReactNode;
}) {
  const hydrated = useIsHydrated();
  const printWidthMm = thermalPrintableWidthMm(paperWidthMm);
  useThermalPageHeight(
    rootClass,
    slipClass,
    printWidthMm,
    hydrated && enabled,
  );

  if (!hydrated || !enabled) return null;

  const css = `
@media screen { .${rootClass} { display: none !important; } }
@media print {
  @page { margin: 0; }
  html, body { display: block !important; margin: 0 !important; padding: 0 !important; background: #ffffff !important; min-height: 0 !important; height: auto !important; overflow: visible !important; width: ${printWidthMm}mm !important; }
  body > *:not(.${rootClass}) { display: none !important; }
  .${rootClass} { display: block !important; position: static !important; width: ${printWidthMm}mm !important; max-width: ${printWidthMm}mm !important; margin: 0 auto !important; padding: 0 !important; background: #ffffff !important; }
  .${slipClass} { width: ${printWidthMm}mm !important; box-sizing: border-box !important; margin: 0 auto !important; padding: 0 !important; background: #ffffff !important; break-inside: avoid; page-break-inside: avoid; }
  .${slipClass} .shk-thermal { transform: scale(${printWidthMm / paperWidthMm}); transform-origin: top center; }
  .${rootClass} * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}`;

  return createPortal(
    <div className={rootClass} aria-hidden="true">
      <style>{css}</style>
      <div className={slipClass}>{children}</div>
    </div>,
    document.body,
  );
}
