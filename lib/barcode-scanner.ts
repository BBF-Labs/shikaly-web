/**
 * Telling a USB/Bluetooth barcode scanner apart from a person typing. A scanner is a "keyboard
 * wedge": it types the code as keystrokes, much faster than anyone types, and ends with Enter. The
 * parser below is pure (timestamps are passed in) so it can be unit-tested without a DOM;
 * `hooks/use-barcode-scanner.ts` feeds it real key events.
 */

/** Scanners send a key every few milliseconds; people rarely type faster than one per ~60ms. */
const DEFAULT_MAX_GAP_MS = 40;
/** The shortest code a till scans (EAN-8 is 8; internal SKUs can be shorter). */
const DEFAULT_MIN_LENGTH = 4;
/** Longer than any GS1 code; a burst this long is a stuck key, not a scan. */
const MAX_CODE_LENGTH = 48;

export interface IScanBufferOptions {
  maxGapMs?: number;
  minLength?: number;
}

export type TScanKeyResult =
  /** Not part of a scan (or the burst was too slow or short): let the key through. */
  | { kind: "ignored" }
  /** Buffered as a possible scan. */
  | { kind: "buffered" }
  /** Enter closed a fast-enough burst: `code` is the scanned barcode. */
  | { kind: "scan"; code: string };

export interface IScanBuffer {
  /** Feeds one key (`KeyboardEvent.key`) pressed at `at` milliseconds. */
  push: (key: string, at: number) => TScanKeyResult;
  reset: () => void;
}

/** A printable single character a scanner would type (digits, letters, `-`, `.`, `/`, …). */
function isScannerCharacter(key: string): boolean {
  return key.length === 1 && key >= " " && key <= "~" && key !== " ";
}

/** Buffers keystrokes and recognizes a scan: at least `minLength` characters, each within `maxGapMs` of the last, then Enter. */
export function createScanBuffer({
  maxGapMs = DEFAULT_MAX_GAP_MS,
  minLength = DEFAULT_MIN_LENGTH,
}: IScanBufferOptions = {}): IScanBuffer {
  let chars = "";
  let lastAt = Number.NEGATIVE_INFINITY;

  const reset = () => {
    chars = "";
    lastAt = Number.NEGATIVE_INFINITY;
  };

  return {
    reset,
    push: (key, at) => {
      const gap = at - lastAt;

      if (key === "Enter") {
        const code = chars;
        const fastEnough = gap <= maxGapMs;
        reset();
        return code.length >= minLength && fastEnough ? { kind: "scan", code } : { kind: "ignored" };
      }

      if (!isScannerCharacter(key)) {
        reset();
        return { kind: "ignored" };
      }

      // A slow key starts a new burst rather than continuing the old one.
      if (gap > maxGapMs || chars.length >= MAX_CODE_LENGTH) chars = "";
      chars += key;
      lastAt = at;
      return { kind: "buffered" };
    },
  };
}

/** What the scanner listener needs to know about the focused element. */
export interface IScanTarget {
  tagName?: string;
  isContentEditable?: boolean;
  /** `data-scanner="allow"`: a field (the till's search box) that scans may be typed into. */
  allowsScanner?: boolean;
}

/** Scans are ignored while someone types in a form field, except fields that opt in (the search box). */
export function isScanTargetAllowed(target: IScanTarget | null): boolean {
  if (!target) return true;
  if (target.allowsScanner) return true;
  if (target.isContentEditable) return false;
  const tag = (target.tagName ?? "").toUpperCase();
  return tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT";
}
