"use client";

import { useEffect, useRef } from "react";

import { createScanBuffer, isScanTargetAllowed, type IScanBufferOptions } from "@/lib";

const SCANNER_ALLOW_ATTRIBUTE = "data-scanner";

export interface UseBarcodeScannerOptions extends IScanBufferOptions {
  /** Pause listening, e.g. while a dialog with its own inputs is open. */
  enabled?: boolean;
}

/**
 * Listens for a keyboard-wedge barcode scanner anywhere on the page and calls `onScan` with each
 * code. Ignores keys typed into form fields, except a field marked `data-scanner="allow"` (the
 * till's search box), where the scan's Enter is swallowed so it doesn't also submit a search.
 */
export function useBarcodeScanner(
  onScan: (code: string, source: { fromField: boolean }) => void,
  { enabled = true, maxGapMs, minLength }: UseBarcodeScannerOptions = {},
) {
  const onScanRef = useRef(onScan);
  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!enabled) return;
    const buffer = createScanBuffer({ maxGapMs, minLength });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const element = event.target instanceof HTMLElement ? event.target : null;
      const allowsScanner = element?.getAttribute(SCANNER_ALLOW_ATTRIBUTE) === "allow";
      const target = element
        ? { tagName: element.tagName, isContentEditable: element.isContentEditable, allowsScanner }
        : null;
      if (!isScanTargetAllowed(target)) {
        buffer.reset();
        return;
      }

      const result = buffer.push(event.key, event.timeStamp);
      if (result.kind === "scan") {
        event.preventDefault();
        event.stopPropagation();
        onScanRef.current(result.code, { fromField: allowsScanner });
      }
    };

    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, [enabled, maxGapMs, minLength]);
}
