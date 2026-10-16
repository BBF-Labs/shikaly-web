import { expect, test } from "@playwright/test";

import {
  CODE128_PATTERNS,
  CODE128_QUIET,
  EAN13_MODULES,
  EAN13_QUIET,
  barcodeGeometry,
  businessBarcodeKey,
  code128Checksum,
  code128Geometry,
  code128Widths,
  ean13CheckDigit,
  ean13Geometry,
  encodeCode128,
  encodeEan13,
  gs1CheckDigit,
  inStoreCode128,
  inStoreEan13,
  isCode128Encodable,
  isPlausibleBarcode,
  isValidEan13,
  isValidEan8,
  isValidUpcA,
  labelSymbologyFor,
  nextInStoreCodes,
  upcAToEan13,
  upcEToUpcA,
} from "@/lib/barcodes";

// --- Reference decoders: read the encoders' output back the way a scanner would. ---------------

const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
const invert = (bits: string) => bits.replace(/./g, (bit) => (bit === "0" ? "1" : "0"));
const reverse = (bits: string) => bits.split("").reverse().join("");

function decodeEan13(bits: string): string {
  expect(bits).toHaveLength(95);
  const left: string[] = [];
  let parity = "";
  for (let i = 0; i < 6; i += 1) {
    const chunk = bits.slice(3 + i * 7, 10 + i * 7);
    const asL = L.indexOf(chunk);
    const asG = L.indexOf(reverse(invert(chunk)));
    expect(asL >= 0 || asG >= 0).toBe(true);
    left.push(String(asL >= 0 ? asL : asG));
    parity += asL >= 0 ? "L" : "G";
  }
  const right: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const chunk = bits.slice(50 + i * 7, 57 + i * 7);
    right.push(String(L.indexOf(invert(chunk))));
  }
  return `${PARITY.indexOf(parity)}${left.join("")}${right.join("")}`;
}

function decodeCode128(widths: number[]): string {
  const symbols: number[] = [];
  for (let i = 0; i < widths.length - 7; i += 6) {
    symbols.push(CODE128_PATTERNS.indexOf(widths.slice(i, i + 6).join("") as (typeof CODE128_PATTERNS)[number]));
  }
  expect(widths.slice(-7).join("")).toBe("2331112");
  const check = symbols.pop()!;
  expect(code128Checksum(symbols)).toBe(check);
  let subset = symbols[0] === 105 ? "C" : "B";
  let text = "";
  for (const symbol of symbols.slice(1)) {
    if (symbol === 99) subset = "C";
    else if (symbol === 100) subset = "B";
    else if (subset === "C") text += String(symbol).padStart(2, "0");
    else text += String.fromCharCode(symbol + 32);
  }
  return text;
}

// -----------------------------------------------------------------------------------------------

test.describe("GS1 check digits", () => {
  test("computes the EAN-13 check digit for known codes", () => {
    expect(ean13CheckDigit("400638133393")).toBe(1);
    expect(ean13CheckDigit("590123412345")).toBe(7);
    expect(ean13CheckDigit("978030640615")).toBe(7);
    expect(ean13CheckDigit("000000000000")).toBe(0);
  });

  test("uses the same weighting for UPC-A and EAN-8 payloads", () => {
    expect(gs1CheckDigit("03600029145")).toBe(2);
    expect(gs1CheckDigit("9638507")).toBe(4);
  });

  test("rejects a payload that isn't 12 digits, or isn't digits", () => {
    expect(() => ean13CheckDigit("40063813339")).toThrow();
    expect(() => gs1CheckDigit("12a4")).toThrow();
  });

  test("validates EAN-13, UPC-A and EAN-8 by length and check digit", () => {
    expect(isValidEan13("4006381333931")).toBe(true);
    expect(isValidEan13("4006381333932")).toBe(false);
    expect(isValidEan13("400638133393")).toBe(false);
    expect(isValidEan13("400638133393a")).toBe(false);
    expect(isValidUpcA("036000291452")).toBe(true);
    expect(isValidUpcA("036000291453")).toBe(false);
    expect(isValidEan8("96385074")).toBe(true);
    expect(isValidEan8("96385075")).toBe(false);
  });

  test("turns a UPC-A into the EAN-13 a till reads it as", () => {
    expect(upcAToEan13("036000291452")).toBe("0036000291452");
    expect(isValidEan13(upcAToEan13("036000291452"))).toBe(true);
    expect(() => upcAToEan13("036000291453")).toThrow();
  });

  test("expands each UPC-E zero-suppression case to its UPC-A", () => {
    expect(upcEToUpcA("01234565")).toBe("012345000065");
    expect(upcEToUpcA("04252614")).toBe("042100005264");
    expect(upcEToUpcA("01234531")).toBe("012300000451");
    expect(upcEToUpcA("01234547")).toBe("012340000057");
    expect(isValidUpcA(upcEToUpcA("01234565")!)).toBe(true);
    expect(upcEToUpcA("21234565")).toBeNull();
    expect(upcEToUpcA("0123456")).toBeNull();
  });
});

test.describe("isPlausibleBarcode", () => {
  test("only passes retail codes whose check digit is right", () => {
    expect(isPlausibleBarcode("4006381333931", "ean_13")).toBe(true);
    expect(isPlausibleBarcode("4006381333937", "ean_13")).toBe(false);
    expect(isPlausibleBarcode("036000291452", "upc_a")).toBe(true);
    expect(isPlausibleBarcode("96385074", "ean_8")).toBe(true);
    expect(isPlausibleBarcode("01234565", "upc_e")).toBe(true);
    expect(isPlausibleBarcode("01234566", "upc_e")).toBe(false);
  });

  test("passes any printable Code-128, and typed codes by their shape", () => {
    expect(isPlausibleBarcode("S4170000012", "code_128")).toBe(true);
    expect(isPlausibleBarcode("ab\u0007", "code_128")).toBe(false);
    expect(isPlausibleBarcode(" 4006381333931 ", "manual")).toBe(true);
    expect(isPlausibleBarcode("4006381333932", "manual")).toBe(false);
    expect(isPlausibleBarcode("TOM-KG-01", "manual")).toBe(true);
    expect(isPlausibleBarcode("   ", "manual")).toBe(false);
  });
});

test.describe("EAN-13 encoding", () => {
  test("lays out guards, all-L left half and right half for a 0-led code", () => {
    const bits = encodeEan13("0000000000000");
    expect(bits).toBe(`101${"0001101".repeat(6)}01010${"1110010".repeat(6)}101`);
  });

  test("picks the left-half parity from the first digit", () => {
    // 5 → LGGLLG: "9" in L, then "0" in G.
    const bits = encodeEan13("5901234123457");
    expect(bits.slice(3, 10)).toBe("0001011");
    expect(bits.slice(10, 17)).toBe("0100111");
  });

  test("decodes back to the same digits", () => {
    for (const code of ["4006381333931", "5901234123457", "9780306406157", "204170000001", "603400012345"]) {
      const full = code.length === 13 ? code : `${code}${ean13CheckDigit(code)}`;
      expect(decodeEan13(encodeEan13(full))).toBe(full);
    }
  });

  test("refuses a code with a wrong check digit", () => {
    expect(() => encodeEan13("4006381333930")).toThrow();
  });

  test("geometry: quiet zones, extended guards, and digits grouped 1 + 6 + 6", () => {
    const geometry = ean13Geometry("4006381333931");
    expect(geometry.width).toBe(EAN13_QUIET.LEFT + EAN13_MODULES + EAN13_QUIET.RIGHT);
    expect(geometry.bars[0]).toEqual({ x: EAN13_QUIET.LEFT, width: 1, guard: true });
    expect(geometry.bars.filter((bar) => bar.guard)).toHaveLength(6);
    const darkModules = geometry.bars.reduce((sum, bar) => sum + bar.width, 0);
    expect(darkModules).toBe(encodeEan13("4006381333931").replace(/0/g, "").length);
    expect(geometry.glyphs.map((glyph) => glyph.text).join("")).toBe("4006381333931");
    expect(geometry.glyphs[0].x).toBeLessThan(EAN13_QUIET.LEFT);
    expect(geometry.glyphs[1].x).toBe(EAN13_QUIET.LEFT + 3 + 3.5);
    expect(geometry.glyphs[7].x).toBe(EAN13_QUIET.LEFT + 50 + 3.5);
  });
});

test.describe("Code-128 encoding", () => {
  test("has 107 distinct patterns: 11 modules each, 13 for the stop", () => {
    expect(CODE128_PATTERNS).toHaveLength(107);
    expect(new Set(CODE128_PATTERNS).size).toBe(107);
    const total = (pattern: string) => pattern.split("").reduce((sum, width) => sum + Number(width), 0);
    CODE128_PATTERNS.slice(0, 106).forEach((pattern) => expect(total(pattern)).toBe(11));
    expect(total(CODE128_PATTERNS[106])).toBe(13);
  });

  test("encodes mixed text in subset B with the weighted mod-103 checksum", () => {
    // 104 + 48·1 + 42·2 + 42·3 + 17·4 + 18·5 + 19·6 + 35·7 = 879; 879 mod 103 = 55.
    expect(encodeCode128("PJJ123C")).toEqual([104, 48, 42, 42, 17, 18, 19, 35, 55, 106]);
  });

  test("packs an even all-digit value in subset C", () => {
    // 105 + 12·1 + 34·2 + 56·3 = 353; 353 mod 103 = 44.
    expect(encodeCode128("123456")).toEqual([105, 12, 34, 56, 44, 106]);
  });

  test("switches to C for a trailing digit run (our internal store codes)", () => {
    // 104 + 51·1 + 99·2 + 41·3 + 70·4 + 0·5 + 0·6 + 12·7 = 840; 840 mod 103 = 16.
    expect(encodeCode128("S4170000012")).toEqual([104, 51, 99, 41, 70, 0, 0, 12, 16, 106]);
  });

  test("puts an odd run's first digit in B so the rest pairs up", () => {
    // 104 + 17·1 + 99·2 + 23·3 + 45·4 = 568; 568 mod 103 = 53.
    expect(encodeCode128("12345")).toEqual([104, 17, 99, 23, 45, 53, 106]);
  });

  test("switches into C for a long run mid-value and back to B after it", () => {
    const symbols = encodeCode128("AB1234567890CD");
    expect(symbols.slice(0, -2)).toEqual([104, 33, 34, 99, 12, 34, 56, 78, 90, 100, 35, 36]);
  });

  test("keeps a short digit run in B", () => {
    expect(encodeCode128("AB12CD").slice(1, -2)).toEqual([33, 34, 17, 18, 35, 36]);
  });

  test("decodes back to the same text for a spread of values", () => {
    for (const value of ["PJJ123C", "123456", "12345", "S4170000012", "AB1234567890CD", "x", "Ankara 6yd #3", "~ !", "0042"]) {
      expect(decodeCode128(code128Widths(encodeCode128(value)))).toBe(value);
    }
  });

  test("accepts printable ASCII only", () => {
    expect(isCode128Encodable("Hello World ~")).toBe(true);
    expect(isCode128Encodable("")).toBe(false);
    expect(isCode128Encodable("tab\there")).toBe(false);
    expect(isCode128Encodable("Gh₵")).toBe(false);
    expect(() => encodeCode128("Gh₵")).toThrow();
  });

  test("geometry: quiet zones on both sides and bars from every other element", () => {
    const geometry = code128Geometry("123456");
    // 5 symbols × 11 + stop 13 = 68 modules, plus two 10-module quiet zones.
    expect(geometry.width).toBe(68 + 2 * CODE128_QUIET);
    expect(geometry.bars[0]).toEqual({ x: CODE128_QUIET, width: 2, guard: false });
    expect(geometry.bars).toHaveLength(3 * 5 + 4);
    const last = geometry.bars[geometry.bars.length - 1];
    expect(last.x + last.width).toBe(geometry.width - CODE128_QUIET);
    expect(geometry.glyphs).toEqual([{ text: "123456", x: geometry.width / 2 }]);
  });

  test("barcodeGeometry dispatches on symbology", () => {
    expect(barcodeGeometry("4006381333931", "ean13").symbology).toBe("ean13");
    expect(barcodeGeometry("4006381333931", "code128").symbology).toBe("code128");
  });
});

test.describe("in-store codes", () => {
  test("keys a business with a stable 3-digit number", () => {
    const key = businessBarcodeKey("9b2f6a1e-1c1d-4b7e-9a51-5f4b8c9d0e11");
    expect(key).toMatch(/^\d{3}$/);
    expect(businessBarcodeKey("9b2f6a1e-1c1d-4b7e-9a51-5f4b8c9d0e11")).toBe(key);
    expect(businessBarcodeKey("another-business")).not.toBe(key);
  });

  test("builds an in-store EAN-13 in the GS1 20–29 range with a valid check digit", () => {
    const code = inStoreEan13(1, { businessKey: "417" });
    expect(code).toBe(`204170000001${ean13CheckDigit("204170000001")}`);
    expect(isValidEan13(code)).toBe(true);
    expect(inStoreEan13(42, { businessKey: "417", prefix: 29 }).startsWith("29417")).toBe(true);
  });

  test("refuses prefixes outside 20–29, bad keys and out-of-range sequences", () => {
    expect(() => inStoreEan13(1, { businessKey: "417", prefix: 19 })).toThrow();
    expect(() => inStoreEan13(1, { businessKey: "417", prefix: 30 })).toThrow();
    expect(() => inStoreEan13(1, { businessKey: "41" })).toThrow();
    expect(() => inStoreEan13(0, { businessKey: "417" })).toThrow();
    expect(() => inStoreEan13(10_000_000, { businessKey: "417" })).toThrow();
  });

  test("builds an internal Code-128 value", () => {
    expect(inStoreCode128(12, { businessKey: "417" })).toBe("S4170000012");
  });

  test("continues one past the highest sequence already used, skipping taken codes", () => {
    const taken = [
      inStoreEan13(1, { businessKey: "417" }),
      inStoreEan13(7, { businessKey: "417" }),
      inStoreEan13(99, { businessKey: "518" }), // another business: ignored
      "4006381333931", // a manufacturer code: ignored
      "S4170000003",
    ];
    expect(nextInStoreCodes({ symbology: "ean13", businessKey: "417", taken })).toEqual([
      inStoreEan13(8, { businessKey: "417" }),
    ]);
    expect(nextInStoreCodes({ symbology: "code128", businessKey: "417", taken, count: 2 })).toEqual([
      "S4170000004",
      "S4170000005",
    ]);
  });

  test("hands out unique codes when asked for several at once", () => {
    const codes = nextInStoreCodes({ symbology: "ean13", businessKey: "001", taken: [], count: 25 });
    expect(new Set(codes).size).toBe(25);
    codes.forEach((code) => expect(isValidEan13(code)).toBe(true));
    expect(codes[0]).toBe(inStoreEan13(1, { businessKey: "001" }));
  });

  test("respects a non-default prefix when scanning what's taken", () => {
    const taken = [inStoreEan13(5, { businessKey: "417", prefix: 25 })];
    expect(nextInStoreCodes({ symbology: "ean13", businessKey: "417", taken, prefix: 25 })).toEqual([
      inStoreEan13(6, { businessKey: "417", prefix: 25 }),
    ]);
    expect(nextInStoreCodes({ symbology: "ean13", businessKey: "417", taken })).toEqual([
      inStoreEan13(1, { businessKey: "417" }),
    ]);
  });
});

test.describe("labelSymbologyFor", () => {
  test("draws EAN-13 and UPC-A as EAN-13, anything else printable as Code-128", () => {
    expect(labelSymbologyFor("4006381333931")).toEqual({ symbology: "ean13", value: "4006381333931" });
    expect(labelSymbologyFor("036000291452")).toEqual({ symbology: "ean13", value: "0036000291452" });
    expect(labelSymbologyFor("96385074")).toEqual({ symbology: "code128", value: "96385074" });
    expect(labelSymbologyFor("4006381333932")).toEqual({ symbology: "code128", value: "4006381333932" });
    expect(labelSymbologyFor("Gh₵")).toBeNull();
  });
});
