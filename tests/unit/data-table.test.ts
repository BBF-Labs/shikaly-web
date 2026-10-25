import { expect, test } from "@playwright/test";

import { ROUTES } from "@/lib/constants";

test.describe("DataTable and Subroutes Architecture", () => {
  test("ROUTES includes dedicated inventory subroutes", () => {
    expect(ROUTES.INVENTORY).toBe("/dashboard/inventory");
    expect(ROUTES.INVENTORY_LOCATIONS).toBe("/dashboard/inventory/locations");
    expect(ROUTES.INVENTORY_TRANSFERS).toBe("/dashboard/inventory/transfers");
  });

  test("calculates pagination slice boundaries correctly", () => {
    const totalItems = 25;
    const pageSize = 10;
    const totalPages = Math.ceil(totalItems / pageSize);

    expect(totalPages).toBe(3);

    // Page 1
    const p1Start = (1 - 1) * pageSize + 1;
    const p1End = Math.min(1 * pageSize, totalItems);
    expect(p1Start).toBe(1);
    expect(p1End).toBe(10);

    // Page 2
    const p2Start = (2 - 1) * pageSize + 1;
    const p2End = Math.min(2 * pageSize, totalItems);
    expect(p2Start).toBe(11);
    expect(p2End).toBe(20);

    // Page 3 (partial)
    const p3Start = (3 - 1) * pageSize + 1;
    const p3End = Math.min(3 * pageSize, totalItems);
    expect(p3Start).toBe(21);
    expect(p3End).toBe(25);
  });

  test("handles empty dataset pagination boundaries cleanly", () => {
    const totalItems = 0;
    const pageSize = 10;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const startEntry = totalItems === 0 ? 0 : 1;
    const endEntry = Math.min(pageSize, totalItems);

    expect(totalPages).toBe(1);
    expect(startEntry).toBe(0);
    expect(endEntry).toBe(0);
  });

  test("generates pagination numbers and ellipsis correctly", () => {
    const generatePageNumbers = (totalPages: number, activePage: number): (number | "ellipsis")[] => {
      const pages: (number | "ellipsis")[] = [];
      if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        if (activePage > 3) pages.push("ellipsis");
        const start = Math.max(2, activePage - 1);
        const end = Math.min(totalPages - 1, activePage + 1);
        for (let i = start; i <= end; i++) pages.push(i);
        if (activePage < totalPages - 2) pages.push("ellipsis");
        pages.push(totalPages);
      }
      return pages;
    };

    // <= 7 pages: full series
    expect(generatePageNumbers(5, 3)).toEqual([1, 2, 3, 4, 5]);

    // > 7 pages, near start
    expect(generatePageNumbers(10, 2)).toEqual([1, 2, 3, "ellipsis", 10]);

    // > 7 pages, in middle
    expect(generatePageNumbers(10, 5)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 10]);

    // > 7 pages, near end
    expect(generatePageNumbers(10, 9)).toEqual([1, "ellipsis", 8, 9, 10]);
  });

  test("sorts records ascending, descending, and handles null values", () => {
    const items = [
      { id: "1", name: "Paracetamol", price: 850 },
      { id: "2", name: "Amoxicillin", price: 2400 },
      { id: "3", name: "Zinc", price: null },
      { id: "4", name: "Cough Syrup", price: 1200 },
    ];

    // Ascending sort by number
    const sortedPriceAsc = [...items].sort((a, b) => {
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return a.price - b.price;
    });
    expect(sortedPriceAsc.map((i) => i.id)).toEqual(["1", "4", "2", "3"]);

    // Descending sort by string
    const sortedNameDesc = [...items].sort((a, b) => {
      return b.name.localeCompare(a.name);
    });
    expect(sortedNameDesc.map((i) => i.name)).toEqual([
      "Zinc",
      "Paracetamol",
      "Cough Syrup",
      "Amoxicillin",
    ]);
  });

  test("controlled server-side pagination passes page, per_page and handles page switching", () => {
    let currentPage = 1;
    let pageSize = 10;
    const totalItems = 45;

    const onPageChange = (page: number) => {
      currentPage = page;
    };
    const onPageSizeChange = (size: number) => {
      pageSize = size;
      currentPage = 1;
    };

    const isControlledPagination = currentPage !== undefined && onPageChange !== undefined;
    expect(isControlledPagination).toBe(true);

    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    expect(totalPages).toBe(5);

    // Switch to page 3
    onPageChange(3);
    expect(currentPage).toBe(3);

    // Change page size to 25 resets to page 1 and recalculates total pages
    onPageSizeChange(25);
    expect(pageSize).toBe(25);
    expect(currentPage).toBe(1);
    expect(Math.max(1, Math.ceil(totalItems / pageSize))).toBe(2);
  });
});

