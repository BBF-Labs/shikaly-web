"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useIsHydrated } from "@/hooks/use-is-hydrated";
import type { TPaperWidthMm } from "@/interface";
import { cn } from "@/lib/utils";

import { THERMAL_DEFAULT_PAPER_WIDTH_MM } from "./thermal-styles";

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
  widthMm: number,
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
        ["width", `${widthMm}mm`],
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
      style.textContent = `@media print { @page { size: ${widthMm}mm ${heightMm}mm; margin: 0; } html, body { height: ${heightMm}mm !important; } }`;
    };
    const clear = () => document.getElementById(PAGE_STYLE_ID)?.remove();

    window.addEventListener("beforeprint", apply);
    window.addEventListener("afterprint", clear);
    return () => {
      window.removeEventListener("beforeprint", apply);
      window.removeEventListener("afterprint", clear);
      clear();
    };
  }, [rootClass, slipClass, widthMm, enabled]);
}

// Renders the slip off-screen and shows only it when printing. The page is the roll (80 or 58 mm,
// margin 0, the slip's own height); the slip keeps its printable width (72 or 48 mm) centred on it,
// so nothing falls past the head's right edge.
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
  useThermalPageHeight(
    rootClass,
    slipClass,
    paperWidthMm,
    hydrated && enabled,
  );

  if (!hydrated || !enabled) return null;

  const css = `
@media screen { .${rootClass} { display: none !important; } }
@media print {
  @page { margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #ffffff !important; min-height: 0 !important; height: auto !important; overflow: visible !important; width: ${paperWidthMm}mm !important; }
  body > *:not(.${rootClass}) { display: none !important; }
  .${rootClass} { display: block !important; width: ${paperWidthMm}mm !important; max-width: ${paperWidthMm}mm !important; margin: 0 auto !important; padding: 0 !important; background: #ffffff !important; }
  .${slipClass} { width: ${paperWidthMm}mm !important; box-sizing: border-box !important; margin: 0 auto !important; padding: 0 !important; background: #ffffff !important; break-inside: avoid; page-break-inside: avoid; }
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
