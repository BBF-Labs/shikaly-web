import { expect, test } from "@playwright/test";

import { LABEL_LAYOUTS, MAX_LABEL_COPIES, labelsPerPage, paginateLabels, totalLabels } from "@/lib/label-layout";

const { a4, thermal } = LABEL_LAYOUTS;

test.describe("label layouts", () => {
  test("a thermal roll is one 50 × 25 mm label per page", () => {
    expect(labelsPerPage(thermal)).toBe(1);
    expect(thermal.pageSize).toBe("50mm 25mm");
    expect([thermal.labelWidthMm, thermal.labelHeightMm]).toEqual([50, 25]);
  });

  test("an A4 sheet fits 3 × 8 labels of 70 × 37 mm, centred vertically", () => {
    expect(labelsPerPage(a4)).toBe(24);
    expect(a4.columns * a4.labelWidthMm + 2 * a4.marginLeftMm).toBe(210);
    expect(a4.rows * a4.labelHeightMm + 2 * a4.marginTopMm).toBe(297);
    expect(a4.marginTopMm).toBe(0.5);
    expect(a4.marginLeftMm).toBe(0);
  });
});

test.describe("paginateLabels", () => {
  test("fills A4 sheets in order and starts a new one after 24", () => {
    const pages = paginateLabels(
      [
        { item: "rice", copies: 20 },
        { item: "tomatoes", copies: 10 },
      ],
      a4,
    );
    expect(pages.map((page) => page.length)).toEqual([24, 6]);
    expect(pages[0].slice(18, 22)).toEqual(["rice", "rice", "tomatoes", "tomatoes"]);
  });

  test("puts each copy on its own page on a roll", () => {
    const pages = paginateLabels([{ item: "shirt", copies: 3 }], thermal);
    expect(pages).toEqual([["shirt"], ["shirt"], ["shirt"]]);
  });

  test("leaves the used slots of a part-used A4 sheet blank", () => {
    const pages = paginateLabels([{ item: "fabric", copies: 22 }], a4, 5);
    expect(pages[0].slice(0, 5)).toEqual([null, null, null, null, "fabric"]);
    expect(pages.map((page) => page.length)).toEqual([24, 2]);
  });

  test("ignores the start position on a roll and clamps it on a sheet", () => {
    expect(paginateLabels([{ item: "a", copies: 1 }], thermal, 9)).toEqual([["a"]]);
    expect(paginateLabels([{ item: "a", copies: 1 }], a4, 99)[0]).toHaveLength(24);
    expect(paginateLabels([{ item: "a", copies: 1 }], a4, -3)[0]).toEqual(["a"]);
  });

  test("returns no pages when there's nothing to print", () => {
    expect(paginateLabels([], a4, 5)).toEqual([]);
    expect(paginateLabels([{ item: "a", copies: 0 }], thermal)).toEqual([]);
  });

  test("counts and clamps copies", () => {
    const requests = [
      { item: "a", copies: 2.7 },
      { item: "b", copies: -1 },
      { item: "c", copies: MAX_LABEL_COPIES + 50 },
    ];
    expect(totalLabels(requests)).toBe(2 + MAX_LABEL_COPIES);
    expect(paginateLabels(requests, thermal)).toHaveLength(2 + MAX_LABEL_COPIES);
  });
});
