/**
 * Barcode maths for §21.7: check digits and validation for the retail symbologies a scanner reads
 * (EAN-13, UPC-A, EAN-8, UPC-E), in-store EAN-13 and Code-128 generation for goods that arrive
 * without a barcode, and the encoders that turn a value into vector bar geometry for a label.
 *
 * Pure functions only: no DOM, no React. Geometry is in "modules" (the narrowest bar width), so the
 * caller scales it to any print size without losing crispness.
 */

/** What a label's bars are drawn as. UPC-A is drawn as EAN-13 (identical bars, leading 0). */
export type TBarcodeSymbology = "ean13" | "code128";

/** What a scanner or camera reported the code as (the BarcodeDetector names, plus typed entry). */
export type TBarcodeFormat = "ean_13" | "ean_8" | "upc_a" | "upc_e" | "code_128" | "manual";

/** One dark bar, in modules from the left edge of the quiet zone. */
export interface IBarcodeBar {
  x: number;
  width: number;
  /** EAN guard bars run down into the digit band. */
  guard: boolean;
}

/** A human-readable character placed under the bars, in modules. */
export interface IBarcodeGlyph {
  text: string;
  /** The glyph's horizontal centre. */
  x: number;
}

/** Everything a renderer needs to draw a barcode as SVG rects. */
export interface IBarcodeGeometry {
  symbology: TBarcodeSymbology;
  /** The encoded value as a scanner will read it back. */
  value: string;
  /** Total width in modules, quiet zones included. */
  width: number;
  bars: IBarcodeBar[];
  /** EAN-13 digits in their standard grouping; one centred string for Code-128. */
  glyphs: IBarcodeGlyph[];
}

const DIGITS_ONLY = /^\d+$/;

// ---------------------------------------------------------------------------
// GS1 check digits and validation
// ---------------------------------------------------------------------------

/**
 * The GS1 mod-10 check digit for a run of digits (without its check digit). Weights alternate 3
 * and 1 starting from the rightmost digit, which makes one function serve EAN-13, UPC-A and EAN-8.
 */
export function gs1CheckDigit(payload: string): number {
  if (!DIGITS_ONLY.test(payload)) throw new Error(`Not a digit string: "${payload}"`);
  let sum = 0;
  for (let i = 0; i < payload.length; i += 1) {
    const digit = payload.charCodeAt(payload.length - 1 - i) - 48;
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return (10 - (sum % 10)) % 10;
}

/** The 13th digit of an EAN-13 from its first 12. */
export function ean13CheckDigit(first12: string): number {
  if (first12.length !== 12) throw new Error("EAN-13 check digit needs exactly 12 digits");
  return gs1CheckDigit(first12);
}

function hasValidGs1Check(code: string, length: number): boolean {
  if (code.length !== length || !DIGITS_ONLY.test(code)) return false;
  return gs1CheckDigit(code.slice(0, -1)) === Number(code[length - 1]);
}

/** 13 digits with a correct check digit. */
export function isValidEan13(code: string): boolean {
  return hasValidGs1Check(code, 13);
}

/** 12 digits with a correct check digit. */
export function isValidUpcA(code: string): boolean {
  return hasValidGs1Check(code, 12);
}

/** 8 digits with a correct check digit. */
export function isValidEan8(code: string): boolean {
  return hasValidGs1Check(code, 8);
}

/** A UPC-A is an EAN-13 with a leading 0 — same bars, same check digit. */
export function upcAToEan13(upc: string): string {
  if (!isValidUpcA(upc)) throw new Error(`Not a valid UPC-A: "${upc}"`);
  return `0${upc}`;
}

/**
 * Expands an 8-digit UPC-E (number system, 6 data digits, check) to its 12-digit UPC-A, or null
 * when it isn't one. The check digit is carried over; validate the result with `isValidUpcA`.
 */
export function upcEToUpcA(upcE: string): string | null {
  if (upcE.length !== 8 || !DIGITS_ONLY.test(upcE)) return null;
  const numberSystem = upcE[0];
  if (numberSystem !== "0" && numberSystem !== "1") return null;
  const [d1, d2, d3, d4, d5, d6] = upcE.slice(1, 7);
  const check = upcE[7];
  let body: string;
  if (d6 === "0" || d6 === "1" || d6 === "2") body = `${d1}${d2}${d6}0000${d3}${d4}${d5}`;
  else if (d6 === "3") body = `${d1}${d2}${d3}00000${d4}${d5}`;
  else if (d6 === "4") body = `${d1}${d2}${d3}${d4}00000${d5}`;
  else body = `${d1}${d2}${d3}${d4}${d5}0000${d6}`;
  return `${numberSystem}${body}${check}`;
}

/**
 * Whether a code the camera (or a person) produced is worth looking up: the retail formats must
 * carry a correct check digit, since a misread digit otherwise finds the wrong product. Code-128
 * carries its own checksum, verified by the decoder, so any printable value passes.
 */
export function isPlausibleBarcode(code: string, format: TBarcodeFormat): boolean {
  const value = code.trim();
  if (!value) return false;
  switch (format) {
    case "ean_13":
      return isValidEan13(value);
    case "upc_a":
      return isValidUpcA(value);
    case "ean_8":
      return isValidEan8(value);
    case "upc_e": {
      const upcA = upcEToUpcA(value);
      return upcA !== null && isValidUpcA(upcA);
    }
    case "code_128":
      return isCode128Encodable(value);
    case "manual":
      // Typed: a retail-length digit string must check out; anything else is a store code.
      if (DIGITS_ONLY.test(value) && value.length === 13) return isValidEan13(value);
      if (DIGITS_ONLY.test(value) && value.length === 12) return isValidUpcA(value);
      if (DIGITS_ONLY.test(value) && value.length === 8) return isValidEan8(value);
      return isCode128Encodable(value);
  }
}

// ---------------------------------------------------------------------------
// In-store code generation
// ---------------------------------------------------------------------------

/**
 * GS1 reserves EAN-13 prefixes 20–29 for restricted (in-store) circulation: codes that mean
 * something only inside one business. Many tills read 21–29 as variable-measure, price-embedded
 * codes, so 20 is the safe default for fixed items.
 */
export const IN_STORE_EAN = {
  MIN_PREFIX: 20,
  MAX_PREFIX: 29,
  DEFAULT_PREFIX: 20,
  /** Digits of the business key that follows the prefix. */
  KEY_DIGITS: 3,
  /** Digits of the per-business item sequence: prefix 2 + key 3 + sequence 7 + check 1 = 13. */
  SEQUENCE_DIGITS: 7,
} as const;

/** Internal Code-128 values: "S" + business key + sequence (an even digit run, so it packs as subset C). */
export const IN_STORE_CODE128 = {
  PREFIX: "S",
  SEQUENCE_DIGITS: 7,
} as const;

const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

/**
 * A stable 3-digit key for a business (FNV-1a of its id, mod 1000). Barcodes only need to be
 * unique inside one business, but keying them keeps two shops' stickers from colliding when
 * goods move between them.
 */
export function businessBarcodeKey(businessId: string): string {
  let hash = FNV_OFFSET;
  for (let i = 0; i < businessId.length; i += 1) {
    hash ^= businessId.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME) >>> 0;
  }
  return String(hash % 10 ** IN_STORE_EAN.KEY_DIGITS).padStart(IN_STORE_EAN.KEY_DIGITS, "0");
}

/** An in-store EAN-13 for one sequence number, with its check digit. */
export function inStoreEan13(
  sequence: number,
  { businessKey, prefix = IN_STORE_EAN.DEFAULT_PREFIX }: { businessKey: string; prefix?: number },
): string {
  if (!Number.isInteger(prefix) || prefix < IN_STORE_EAN.MIN_PREFIX || prefix > IN_STORE_EAN.MAX_PREFIX) {
    throw new Error(`In-store EAN-13 prefix must be ${IN_STORE_EAN.MIN_PREFIX}–${IN_STORE_EAN.MAX_PREFIX}`);
  }
  if (businessKey.length !== IN_STORE_EAN.KEY_DIGITS || !DIGITS_ONLY.test(businessKey)) {
    throw new Error("Business key must be 3 digits");
  }
  if (!Number.isInteger(sequence) || sequence < 1 || sequence >= 10 ** IN_STORE_EAN.SEQUENCE_DIGITS) {
    throw new Error("Sequence is out of range");
  }
  const first12 = `${prefix}${businessKey}${String(sequence).padStart(IN_STORE_EAN.SEQUENCE_DIGITS, "0")}`;
  return `${first12}${ean13CheckDigit(first12)}`;
}

/** An internal Code-128 value for one sequence number. */
export function inStoreCode128(sequence: number, { businessKey }: { businessKey: string }): string {
  if (!Number.isInteger(sequence) || sequence < 1 || sequence >= 10 ** IN_STORE_CODE128.SEQUENCE_DIGITS) {
    throw new Error("Sequence is out of range");
  }
  return `${IN_STORE_CODE128.PREFIX}${businessKey}${String(sequence).padStart(IN_STORE_CODE128.SEQUENCE_DIGITS, "0")}`;
}

/** The sequence number an in-store code of this business carries, or null if it isn't one. */
function inStoreSequence(
  code: string,
  symbology: TBarcodeSymbology,
  businessKey: string,
  prefix: number,
): number | null {
  if (symbology === "ean13") {
    if (!isValidEan13(code) || !code.startsWith(`${prefix}${businessKey}`)) return null;
    return Number(code.slice(5, 12));
  }
  const head = `${IN_STORE_CODE128.PREFIX}${businessKey}`;
  const tail = code.slice(head.length);
  if (!code.startsWith(head) || tail.length !== IN_STORE_CODE128.SEQUENCE_DIGITS || !DIGITS_ONLY.test(tail)) {
    return null;
  }
  return Number(tail);
}

/**
 * The next `count` unused in-store codes for a business: one past the highest sequence already in
 * use, skipping anything taken. `taken` is every barcode the business already has (and any the
 * backend just refused), so a code is never handed out twice.
 */
export function nextInStoreCodes({
  symbology,
  businessKey,
  taken,
  count = 1,
  prefix = IN_STORE_EAN.DEFAULT_PREFIX,
}: {
  symbology: TBarcodeSymbology;
  businessKey: string;
  taken: Iterable<string>;
  count?: number;
  prefix?: number;
}): string[] {
  const used = new Set(taken);
  let sequence = 0;
  for (const code of used) {
    const existing = inStoreSequence(code, symbology, businessKey, prefix);
    if (existing !== null && existing > sequence) sequence = existing;
  }
  const codes: string[] = [];
  while (codes.length < count) {
    sequence += 1;
    const code =
      symbology === "ean13"
        ? inStoreEan13(sequence, { businessKey, prefix })
        : inStoreCode128(sequence, { businessKey });
    if (!used.has(code)) {
      used.add(code);
      codes.push(code);
    }
  }
  return codes;
}

/**
 * How a stored barcode is drawn on a label: EAN-13 for a valid EAN-13 or UPC-A, Code-128 for
 * anything else printable (internal codes, EAN-8, SKUs), null when it can't be drawn at all.
 */
export function labelSymbologyFor(code: string): { symbology: TBarcodeSymbology; value: string } | null {
  if (isValidEan13(code)) return { symbology: "ean13", value: code };
  if (isValidUpcA(code)) return { symbology: "ean13", value: upcAToEan13(code) };
  if (isCode128Encodable(code)) return { symbology: "code128", value: code };
  return null;
}

// ---------------------------------------------------------------------------
// EAN-13 encoding
// ---------------------------------------------------------------------------

/** Left-hand odd-parity (L) patterns; R is their complement and G is R reversed. */
const EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const EAN_R = EAN_L.map((pattern) => pattern.replace(/./g, (bit) => (bit === "0" ? "1" : "0")));
const EAN_G = EAN_R.map((pattern) => pattern.split("").reverse().join(""));
/** The L/G parity of the six left digits, chosen by the (unprinted-as-bars) first digit. */
const EAN_PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];

const EAN_START = "101";
const EAN_CENTRE = "01010";
const EAN_END = "101";

/** GS1 quiet zones for EAN-13, in modules. */
export const EAN13_QUIET = { LEFT: 11, RIGHT: 7 } as const;
/** An EAN-13's bars: 3 + 6×7 + 5 + 6×7 + 3. */
export const EAN13_MODULES = 95;

/** The 95 modules of an EAN-13 as a "0"/"1" string, guards included. */
export function encodeEan13(code: string): string {
  if (!isValidEan13(code)) throw new Error(`Not a valid EAN-13: "${code}"`);
  const digits = code.split("").map(Number);
  const parity = EAN_PARITY[digits[0]];
  let left = "";
  for (let i = 0; i < 6; i += 1) {
    const digit = digits[i + 1];
    left += parity[i] === "L" ? EAN_L[digit] : EAN_G[digit];
  }
  const right = digits.slice(7).map((digit) => EAN_R[digit]).join("");
  return `${EAN_START}${left}${EAN_CENTRE}${right}${EAN_END}`;
}

function isEanGuardModule(index: number): boolean {
  return index < 3 || (index >= 45 && index < 50) || index >= 92;
}

/** Turns a module bit string into bars (runs of 1s), offset by the left quiet zone. */
function barsFromBits(bits: string, offset: number, isGuard: (index: number) => boolean): IBarcodeBar[] {
  const bars: IBarcodeBar[] = [];
  let i = 0;
  while (i < bits.length) {
    if (bits[i] !== "1") {
      i += 1;
      continue;
    }
    const start = i;
    while (i < bits.length && bits[i] === "1") i += 1;
    bars.push({ x: offset + start, width: i - start, guard: isGuard(start) });
  }
  return bars;
}

/** EAN-13 geometry: bars with guards, and the digits as 1 + 6 + 6 under their halves. */
export function ean13Geometry(code: string): IBarcodeGeometry {
  const bits = encodeEan13(code);
  const left = EAN13_QUIET.LEFT;
  const glyphs: IBarcodeGlyph[] = [{ text: code[0], x: left - 4 }];
  for (let i = 0; i < 6; i += 1) glyphs.push({ text: code[i + 1], x: left + 3 + i * 7 + 3.5 });
  for (let i = 0; i < 6; i += 1) glyphs.push({ text: code[i + 7], x: left + 50 + i * 7 + 3.5 });
  return {
    symbology: "ean13",
    value: code,
    width: EAN13_QUIET.LEFT + EAN13_MODULES + EAN13_QUIET.RIGHT,
    bars: barsFromBits(bits, left, isEanGuardModule),
    glyphs,
  };
}

// ---------------------------------------------------------------------------
// Code-128 encoding (subsets B and C)
// ---------------------------------------------------------------------------

/**
 * Bar/space widths of Code-128 symbols 0–105 (six elements, 11 modules each) and the stop
 * (index 106, seven elements, 13 modules). Bars and spaces alternate, starting with a bar.
 */
export const CODE128_PATTERNS = [
  "212222", "222122", "222221", "121223", "121322", "131222", "122213", "122312", "132212", "221213",
  "221312", "231212", "112232", "122132", "122231", "113222", "123122", "123221", "223211", "221132",
  "221231", "213212", "223112", "312131", "311222", "321122", "321221", "312212", "322112", "322211",
  "212123", "212321", "232121", "111323", "131123", "131321", "112313", "132113", "132311", "211313",
  "231113", "231311", "112133", "112331", "132131", "113123", "113321", "133121", "313121", "211331",
  "231131", "213113", "213311", "213131", "311123", "311321", "331121", "312113", "312311", "332111",
  "314111", "221411", "431111", "111224", "111422", "121124", "121421", "141122", "141221", "112214",
  "112412", "122114", "122411", "142112", "142211", "241211", "221114", "413111", "241112", "134111",
  "111242", "121142", "121241", "114212", "124112", "124211", "411212", "421112", "421211", "212141",
  "214121", "412121", "111143", "111341", "131141", "114113", "114311", "411113", "411311", "113141",
  "114131", "311141", "411131", "211412", "211214", "211232", "2331112",
] as const;

const CODE128 = {
  CODE_C: 99,
  CODE_B: 100,
  START_B: 104,
  START_C: 105,
  STOP: 106,
  CHECKSUM_MODULUS: 103,
  /** A digit run this long, mid-value, is worth switching to subset C for (GS1 guidance). */
  MIN_C_RUN_MIDDLE: 6,
  /** At the start or end of the value, four digits already pay for the switch. */
  MIN_C_RUN_EDGE: 4,
  /** Subset B covers printable ASCII, space (32) to tilde (126). */
  FIRST_PRINTABLE: 32,
  LAST_PRINTABLE: 126,
} as const;

/** GS1 quiet zone for Code-128: at least 10 modules each side. */
export const CODE128_QUIET = 10;

/** Printable ASCII only (subset B); control characters would need subset A, which labels never use. */
export function isCode128Encodable(value: string): boolean {
  if (!value) return false;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < CODE128.FIRST_PRINTABLE || code > CODE128.LAST_PRINTABLE) return false;
  }
  return true;
}

function digitRunAt(value: string, from: number): number {
  let end = from;
  while (end < value.length && value.charCodeAt(end) >= 48 && value.charCodeAt(end) <= 57) end += 1;
  return end - from;
}

/** The Code-128 check symbol: start value plus each data symbol times its position, mod 103. */
export function code128Checksum(symbols: readonly number[]): number {
  let sum = symbols[0] ?? 0;
  for (let i = 1; i < symbols.length; i += 1) sum += symbols[i] * i;
  return sum % CODE128.CHECKSUM_MODULUS;
}

/**
 * The symbol values for `value`: start, data (switching between B and C to pack digit runs in
 * pairs), checksum and stop.
 */
export function encodeCode128(value: string): number[] {
  if (!isCode128Encodable(value)) throw new Error("Code-128 labels take printable ASCII only");

  const symbols: number[] = [];
  const leadingRun = digitRunAt(value, 0);
  let subset: "B" | "C" =
    leadingRun === value.length && leadingRun % 2 === 0
      ? "C"
      : leadingRun >= CODE128.MIN_C_RUN_EDGE && leadingRun % 2 === 0
        ? "C"
        : "B";
  symbols.push(subset === "C" ? CODE128.START_C : CODE128.START_B);

  let i = 0;
  while (i < value.length) {
    const run = digitRunAt(value, i);
    if (subset === "C") {
      if (run >= 2) {
        symbols.push(Number(value.slice(i, i + 2)));
        i += 2;
        continue;
      }
      symbols.push(CODE128.CODE_B);
      subset = "B";
      continue;
    }
    const atEnd = i + run === value.length;
    const worthSwitching = run >= (atEnd ? CODE128.MIN_C_RUN_EDGE : CODE128.MIN_C_RUN_MIDDLE);
    if (worthSwitching && run % 2 === 0) {
      symbols.push(CODE128.CODE_C);
      subset = "C";
      continue;
    }
    if (worthSwitching) {
      // Odd run: the first digit goes in B so the rest pairs up in C.
      symbols.push(value.charCodeAt(i) - CODE128.FIRST_PRINTABLE);
      i += 1;
      symbols.push(CODE128.CODE_C);
      subset = "C";
      continue;
    }
    symbols.push(value.charCodeAt(i) - CODE128.FIRST_PRINTABLE);
    i += 1;
  }

  symbols.push(code128Checksum(symbols));
  symbols.push(CODE128.STOP);
  return symbols;
}

/** Element widths (bar, space, bar, …) for a list of Code-128 symbols. */
export function code128Widths(symbols: readonly number[]): number[] {
  return symbols.flatMap((symbol) => CODE128_PATTERNS[symbol].split("").map(Number));
}

/** Code-128 geometry: bars from the element widths, and the value centred underneath. */
export function code128Geometry(value: string): IBarcodeGeometry {
  const widths = code128Widths(encodeCode128(value));
  const bars: IBarcodeBar[] = [];
  let x = CODE128_QUIET;
  widths.forEach((width, index) => {
    if (index % 2 === 0) bars.push({ x, width, guard: false });
    x += width;
  });
  const total = x + CODE128_QUIET;
  return { symbology: "code128", value, width: total, bars, glyphs: [{ text: value, x: total / 2 }] };
}

/** Geometry for either symbology. */
export function barcodeGeometry(value: string, symbology: TBarcodeSymbology): IBarcodeGeometry {
  return symbology === "ean13" ? ean13Geometry(value) : code128Geometry(value);
}
