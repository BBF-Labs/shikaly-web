import { expect, test } from "@playwright/test";

import { fetchAllPages, unwrapArray, unwrapPage } from "@/lib/unwrap-array";

test.describe("unwrapArray", () => {
  test("unwraps nested locations array from Laravel response envelope", () => {
    const res = {
      status: true,
      code: "LOCATIONS_RETRIEVED",
      message: "Stock locations retrieved successfully.",
      data: {
        locations: [
          { id: "loc-1", name: "Osu Branch", code: "LOC-OSU" },
          { id: "loc-2", name: "Central Warehouse", code: "LOC-WH" },
        ],
      },
    };
    expect(unwrapArray(res, "locations")).toEqual([
      { id: "loc-1", name: "Osu Branch", code: "LOC-OSU" },
      { id: "loc-2", name: "Central Warehouse", code: "LOC-WH" },
    ]);
    expect(unwrapArray(res)).toEqual([
      { id: "loc-1", name: "Osu Branch", code: "LOC-OSU" },
      { id: "loc-2", name: "Central Warehouse", code: "LOC-WH" },
    ]);
  });
});

test.describe("unwrapPage", () => {
  test("reads a Laravel paginator inside the API envelope", () => {
    const page = unwrapPage<{ id: string }>({
      status: true,
      data: { data: [{ id: "a" }, { id: "b" }], links: {}, meta: { total: 42, last_page: 21 } },
    });
    expect(page).toEqual({ items: [{ id: "a" }, { id: "b" }], total: 42, pageCount: 21 });
  });

  test("treats an unpaginated list as one page", () => {
    expect(unwrapPage({ data: [{ id: "a" }] })).toEqual({ items: [{ id: "a" }], total: 1, pageCount: 1 });
  });

  test("reads totals from a paginator object nested under data", () => {
    expect(
      unwrapPage({ data: { data: [{ id: "a" }], total: 24, last_page: 3 } }),
    ).toEqual({ items: [{ id: "a" }], total: 24, pageCount: 3 });
  });

  test("reads totals from a pagination object", () => {
    expect(
      unwrapPage({ data: [{ id: "a" }], pagination: { total: 12, last_page: 2 } }),
    ).toEqual({ items: [{ id: "a" }], total: 12, pageCount: 2 });
  });

  test("reads a paginated items payload from data wrapper", () => {
    expect(
      unwrapPage({
        code: "NOTIFICATIONS_RETRIEVED",
        data: { items: [{ id: "n1" }], last_page: 1, page: 1, per_page: 25, total: 1 },
      }),
    ).toEqual({ items: [{ id: "n1" }], total: 1, pageCount: 1 });
  });
});

test.describe("fetchAllPages", () => {
  test("requests every page and flattens the rows", async () => {
    const requested: number[] = [];
    const rows = await fetchAllPages(async (page) => {
      requested.push(page);
      return { items: [page * 10], total: 3, pageCount: 3 };
    });
    expect(requested).toEqual([1, 2, 3]);
    expect(rows).toEqual([10, 20, 30]);
  });
});
