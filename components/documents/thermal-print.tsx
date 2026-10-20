"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { cn } from "@/lib/utils";

import { THERMAL_PAPER_WIDTH_MM } from "./thermal-styles";

const PX_PER_MM = 96 / 25.4;
const PAGE_STYLE_ID = "shk-thermal-page-size";

/** The roll as it looks on screen: 80 mm of white paper with the template's own page margins. */
export function ThermalPaper({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "mx-auto bg-white shadow-[0_12px_32px_rgb(29_30_27/0.12)] [mask-image:linear-gradient(to_bottom,black_calc(100%-8px),transparent)]",
        className,
      )}
      style={{
        width: `${THERMAL_PAPER_WIDTH_MM}mm`,
        maxWidth: "100%",
        padding: "2mm 3mm",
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

/** Renders the slip off-screen and shows only it when printing, at the roll width and the slip's own height. */
export function ThermalPrint({
  rootClass,
  slipClass,
  enabled = true,
  children,
}: {
  rootClass: string;
  slipClass: string;
  enabled?: boolean;
  children: ReactNode;
}) {
  const hydrated = useIsHydrated();
  useThermalPageHeight(
    rootClass,
    slipClass,
    THERMAL_PAPER_WIDTH_MM,
    hydrated && enabled,
  );

  if (!hydrated || !enabled) return null;

  const css = `
@media screen { .${rootClass} { display: none !important; } }
@media print {
  @page { margin: 0; }
  html, body { margin: 0 !important; padding: 0 !important; background: #ffffff !important; min-height: 0 !important; height: auto !important; overflow: visible !important; width: ${THERMAL_PAPER_WIDTH_MM}mm !important; }
  body > *:not(.${rootClass}) { display: none !important; }
  .${rootClass} { display: block !important; width: ${THERMAL_PAPER_WIDTH_MM}mm !important; max-width: ${THERMAL_PAPER_WIDTH_MM}mm !important; margin: 0 auto !important; padding: 0 !important; background: #ffffff !important; }
  .${slipClass} { width: ${THERMAL_PAPER_WIDTH_MM}mm !important; box-sizing: border-box !important; margin: 0 auto !important; padding: 2mm 3mm !important; background: #ffffff !important; break-inside: avoid; page-break-inside: avoid; }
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
