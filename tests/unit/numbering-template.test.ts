import { expect, test } from "@playwright/test";

import {
  BARCODE_PRESETS,
  buildNumberingPieces,
  buildSimpleNumbering,
  cleanNumberingText,
  numberingPieceOptionsFor,
  parseNumberingPieces,
  parseSimpleNumbering,
} from "@/lib";

test.describe("simple numbering templates", () => {
  test("reads the seeded defaults", () => {
    expect(parseSimpleNumbering("{PREFIX}-{YYYY}-{SEQ:5}")).toEqual({ hasPrefix: true, branch: false, date: "year", digits: 5 });
    expect(parseSimpleNumbering("{PREFIX}-{YY}{MM}{DD}-{SEQ:3}")).toEqual({ hasPrefix: true, branch: false, date: "day", digits: 3 });
    expect(parseSimpleNumbering("{PREFIX}-{SEQ:4}")).toEqual({ hasPrefix: true, branch: false, date: "none", digits: 4 });
  });

  test("builds what it reads", () => {
    for (const template of ["{SEQ:6}", "{PREFIX}-{BRANCH}-{YYYY}{MM}-{SEQ:4}", "{BRANCH}-{SEQ:3}"]) {
      const options = parseSimpleNumbering(template);
      expect(options).not.toBeNull();
      expect(buildSimpleNumbering(options!)).toBe(template);
    }
  });

  test("a bare sequence uses four digits", () => {
    expect(parseSimpleNumbering("{PREFIX}-{SEQ}")?.digits).toBe(4);
  });

  test("anything else is left to the advanced box", () => {
    expect(parseSimpleNumbering("{NAME:4}-{OPT:3}-{RAND:4}")).toBeNull();
    expect(parseSimpleNumbering("INV/{YYYY}/{SEQ:5}")).toBeNull();
    expect(parseSimpleNumbering("{PREFIX}-{SEQ:9}")).toBeNull();
    expect(parseSimpleNumbering("{YYYY}-{PREFIX}-{SEQ:4}")).toBeNull();
  });

  test("a format splits into pieces and joins back unchanged", () => {
    const template = "INV/{YYYY}-{BRANCH}-{SEQ:5}";
    const pieces = parseNumberingPieces(template);
    expect(pieces).toEqual([
      { kind: "text", value: "INV/" },
      { kind: "token", name: "YYYY", size: null },
      { kind: "text", value: "-" },
      { kind: "token", name: "BRANCH", size: null },
      { kind: "text", value: "-" },
      { kind: "token", name: "SEQ", size: 5 },
    ]);
    expect(buildNumberingPieces(pieces)).toBe(template);
    expect(buildNumberingPieces(parseNumberingPieces("20{RAND:10}{CHECK}"))).toBe("20{RAND:10}{CHECK}");
  });

  test("typed text never carries braces or unsupported characters", () => {
    expect(buildNumberingPieces([{ kind: "text", value: "A{B}" }])).toBe("AB");
    expect(cleanNumberingText("inv {2}!", false)).toBe("INV2");
    expect(cleanNumberingText("20a-1", true)).toBe("201");
  });

  test("barcodes only offer digit-safe pieces", () => {
    expect(numberingPieceOptionsFor("barcode").map((option) => option.name)).toEqual(["SEQ", "RAND", "CHECK"]);
    expect(numberingPieceOptionsFor("invoice").some((option) => option.name === "NAME")).toBe(false);
    expect(numberingPieceOptionsFor("sku").some((option) => option.name === "NAME")).toBe(true);
  });

  test("barcode presets are valid lengths", () => {
    for (const preset of BARCODE_PRESETS) {
      const random = Number(/\{RAND:(\d+)\}/.exec(preset.template)?.[1]);
      const literal = preset.template.replace(/\{[^}]+\}/g, "").length;
      expect([8, 12, 13, 14]).toContain(literal + random + 1);
    }
  });
});
