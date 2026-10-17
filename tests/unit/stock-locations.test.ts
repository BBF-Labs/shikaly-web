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
});
