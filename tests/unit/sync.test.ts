import { expect, test } from "@playwright/test";

import {
  SYNC_ENDPOINTS,
  queryKeys,
} from "@/lib";
import type { ISyncBatchRequest, ISyncManifest } from "@/interface";

test.describe("MOD-SYN offline sync protocol and contracts", () => {
  test("SYNC_ENDPOINTS defines all specification endpoints", () => {
    expect(SYNC_ENDPOINTS.manifest).toBe("/v1/sync/manifest");
    expect(SYNC_ENDPOINTS.deltas).toBe("/v1/sync/deltas");
    expect(SYNC_ENDPOINTS.operations).toBe("/v1/sync/operations");
    expect(SYNC_ENDPOINTS.status).toBe("/v1/sync/status");
    expect(SYNC_ENDPOINTS.devices).toBe("/v1/sync/devices");
    expect(SYNC_ENDPOINTS.device("dev-123")).toBe("/v1/sync/devices/dev-123");
    expect(SYNC_ENDPOINTS.revokeDevice("dev-123")).toBe("/v1/sync/devices/dev-123/revoke");
  });

  test("queryKeys.sync formats cache keys consistently", () => {
    expect(queryKeys.sync.all).toEqual(["sync"]);
    expect(queryKeys.sync.manifest("dev-1")).toEqual(["sync", "manifest", "dev-1"]);
    expect(queryKeys.sync.manifest()).toEqual(["sync", "manifest", "current"]);
    expect(queryKeys.sync.deltas("checkpoint-abc")).toEqual(["sync", "deltas", "checkpoint-abc"]);
    expect(queryKeys.sync.deltas()).toEqual(["sync", "deltas", "latest"]);
    expect(queryKeys.sync.status()).toEqual(["sync", "status"]);
  });

  test("ISyncBatchRequest shapes correctly construct operations payload", () => {
    const payload: ISyncBatchRequest = {
      device_id: "00000000-0000-0000-0000-000000000001",
      business_id: "00000000-0000-0000-0000-000000000002",
      app_version: "1.0.0",
      operations: [
        {
          operation_id: "00000000-0000-0000-0000-000000000003",
          type: "sale",
          payload: {
            receipt_number: "REC-0001",
            total_minor: 5000,
          },
        },
      ],
    };

    expect(payload.device_id).toBe("00000000-0000-0000-0000-000000000001");
    expect(payload.operations).toHaveLength(1);
    expect(payload.operations[0].type).toBe("sale");
  });

  test("ISyncManifest validates required bootstrap properties", () => {
    const manifest: ISyncManifest = {
      device_id: "dev-uuid",
      branch_id: "branch-uuid",
      mode: "cloud",
      checkpoint: "2026-10-16T12:00:00Z",
      manifest_version: 1,
      server_time: "2026-10-16T12:00:00Z",
    };

    expect(manifest.manifest_version).toBe(1);
    expect(manifest.checkpoint).toBe("2026-10-16T12:00:00Z");
  });
});
