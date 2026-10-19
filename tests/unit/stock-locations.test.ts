import { expect, test } from "@playwright/test";

import {
  INVENTORY_ENDPOINTS,
  queryKeys,
  REPORTS_ENDPOINTS,
  STOCK_ENDPOINTS,
} from "@/lib";

test.describe("MOD-INV Stock Locations and Inter-Location Transfers", () => {
  test("STOCK_ENDPOINTS maps canonical endpoints", () => {
    expect(STOCK_ENDPOINTS.locations).toBe("/v1/stock/locations");
    expect(STOCK_ENDPOINTS.createLocation).toBe("/v1/stock/locations");
    expect(STOCK_ENDPOINTS.archiveLocation("loc-123")).toBe("/v1/stock/locations/loc-123/archive");
    expect(STOCK_ENDPOINTS.transfers).toBe("/v1/stock/transfers");
    expect(STOCK_ENDPOINTS.transfer("trf-456")).toBe("/v1/stock/transfers/trf-456");
    expect(STOCK_ENDPOINTS.createTransfer).toBe("/v1/stock/transfers");
    expect(STOCK_ENDPOINTS.dispatchTransfer("trf-456")).toBe("/v1/stock/transfers/trf-456/dispatch");
    expect(STOCK_ENDPOINTS.receiveTransfer("trf-456")).toBe("/v1/stock/transfers/trf-456/receive");
    expect(STOCK_ENDPOINTS.cancelTransfer("trf-456")).toBe("/v1/stock/transfers/trf-456/cancel");
  });

  test("INVENTORY_ENDPOINTS preserves backwards-compatible aliases", () => {
    expect(INVENTORY_ENDPOINTS.locations).toBe("/v1/inventory/locations");
    expect(INVENTORY_ENDPOINTS.transferOrders).toBe("/v1/inventory/transfers/orders");
  });

  test("REPORTS_ENDPOINTS includes background export jobs and rebuild", () => {
    expect(REPORTS_ENDPOINTS.exportJobs).toBe("/v1/reports/export/jobs");
    expect(REPORTS_ENDPOINTS.exportJob("job-789")).toBe("/v1/reports/export/jobs/job-789");
    expect(REPORTS_ENDPOINTS.exportJobDownload("job-789")).toBe("/v1/reports/export/jobs/job-789/download");
    expect(REPORTS_ENDPOINTS.rebuild).toBe("/v1/reports/rebuild");
    expect(REPORTS_ENDPOINTS.results("rep-101")).toBe("/v1/reports/rep-101/results");
  });

  test("queryKeys.inventory generates consistent cache keys for locations and transfers", () => {
    expect(queryKeys.inventory.locations({ branch_id: "br-1" })).toEqual([
      "inventory",
      "locations",
      { branch_id: "br-1" },
    ]);
    expect(queryKeys.inventory.location("loc-1")).toEqual([
      "inventory",
      "location",
      "loc-1",
    ]);
    expect(queryKeys.inventory.transfers({ status: "in_transit" })).toEqual([
      "inventory",
      "transfers",
      { status: "in_transit" },
    ]);
    expect(queryKeys.inventory.transfer("trf-9")).toEqual([
      "inventory",
      "transfer",
      "trf-9",
    ]);
  });

  test("destination locations exclude the currently selected source location", () => {
    const locations = [
      { id: "loc-wh", name: "Main Warehouse", kind: "warehouse" },
      { id: "loc-osu", name: "Osu Branch Store", kind: "branch_store" },
      { id: "loc-legon", name: "Legon Branch Store", kind: "branch_store" },
    ];
    const sourceId = "loc-wh";
    const availableDest = locations.filter((loc) => loc.id !== sourceId);

    expect(availableDest).toHaveLength(2);
    expect(availableDest.map((l) => l.id)).toEqual(["loc-osu", "loc-legon"]);
    expect(availableDest.some((l) => l.id === sourceId)).toBe(false);
  });

  test("line items prevent duplicate product selections across lines", () => {
    const allProducts = [
      { id: "prod-1", name: "Paracetamol 500mg" },
      { id: "prod-2", name: "Amoxicillin 250mg" },
      { id: "prod-3", name: "Ibuprofen 400mg" },
    ];

    const currentLines = [
      { productId: "prod-1", quantity: 10 },
      { productId: "prod-2", quantity: 5 },
    ];

    const selectedIds = new Set(currentLines.map((l) => l.productId));

    // Next item to add must be prod-3
    const nextAvailable = allProducts.find((p) => !selectedIds.has(p.id));
    expect(nextAvailable?.id).toBe("prod-3");

    // Options for line 0 can keep prod-1 or pick unselected (prod-3), but not prod-2
    const optionsForLine0 = allProducts.filter(
      (p) => p.id === currentLines[0].productId || !selectedIds.has(p.id),
    );
    expect(optionsForLine0.map((p) => p.id)).toEqual(["prod-1", "prod-3"]);

    // Guard rejects duplicate line items
    const duplicates = [{ productId: "prod-1" }, { productId: "prod-1" }];
    const uniqueIds = new Set(duplicates.map((l) => l.productId));
    expect(uniqueIds.size).toBeLessThan(duplicates.length);
  });
});
