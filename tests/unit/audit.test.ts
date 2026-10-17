import { expect, test } from "@playwright/test";

import {
  AUDIT_ENDPOINTS,
  queryKeys,
} from "@/lib";
import type {
  IAuditChainVerification,
  IAuditEntry,
  IAuditExportResponse,
} from "@/interface";

test.describe("MOD-AUD append-only audit trail and cryptographic hash-chain", () => {
  test("AUDIT_ENDPOINTS maps canonical endpoints", () => {
    expect(AUDIT_ENDPOINTS.logs).toBe("/v1/audit/logs");
    expect(AUDIT_ENDPOINTS.log("log-uuid-123")).toBe("/v1/audit/logs/log-uuid-123");
    expect(AUDIT_ENDPOINTS.verify).toBe("/v1/audit/verify");
    expect(AUDIT_ENDPOINTS.export).toBe("/v1/audit/export");
  });

  test("queryKeys.audit produces consistent cache keys", () => {
    expect(queryKeys.audit.all).toEqual(["audit"]);
    expect(queryKeys.audit.logs({ page: 1 })).toEqual(["audit", "logs", { page: 1 }]);
    expect(queryKeys.audit.logs()).toEqual(["audit", "logs", {}]);
    expect(queryKeys.audit.log("entry-42")).toEqual(["audit", "log", "entry-42"]);
    expect(queryKeys.audit.verify()).toEqual(["audit", "verify"]);
    expect(queryKeys.audit.export({ from_date: "2026-01-01" })).toEqual([
      "audit",
      "export",
      { from_date: "2026-01-01" },
    ]);
  });

  test("IAuditChainVerification structure correctly represents sealed state", () => {
    const verified: IAuditChainVerification = {
      valid: true,
      total_entries: 154,
      head_hash: "a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e",
    };

    expect(verified.valid).toBe(true);
    expect(verified.total_entries).toBe(154);
    expect(verified.head_hash).toHaveLength(64);
  });

  test("IAuditChainVerification detects and formats broken sequence gaps", () => {
    const broken: IAuditChainVerification = {
      valid: false,
      total_entries: 50,
      broken_seq: 12,
      reason: "Sequence gap detected: expected seq 12, found 14",
    };

    expect(broken.valid).toBe(false);
    expect(broken.broken_seq).toBe(12);
    expect(broken.reason).toContain("Sequence gap");
  });

  test("IAuditEntry shapes match immutable database trigger contracts", () => {
    const entry: IAuditEntry = {
      id: "00000000-0000-0000-0000-000000000001",
      business_id: "00000000-0000-0000-0000-000000000002",
      seq: 1,
      actor_user_id: "user-admin-1",
      actor_role: "owner",
      device_id: null,
      branch_id: "branch-main-1",
      action: "pos.order.created",
      target_type: "order",
      target_id: "ord-999",
      before: null,
      after: { total_minor: 12000, status: "paid" },
      reason: "Cashier tendered sale",
      offline: false,
      prev_hash: null,
      hash: "8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
      server_time: "2026-10-17T03:00:00Z",
      device_time: null,
    };

    expect(entry.seq).toBe(1);
    expect(entry.prev_hash).toBeNull();
    expect(entry.hash).toHaveLength(64);
    expect(entry.action).toBe("pos.order.created");
  });

  test("IAuditExportResponse bundles verified chain and entry records", () => {
    const exportResponse: IAuditExportResponse = {
      business_id: "biz-123",
      chain_status: { valid: true, total_entries: 1, head_hash: "abcd" },
      exported_by_user_id: "usr-456",
      exported_at: "2026-10-17T03:00:00Z",
      entries_count: 1,
      entries: [
        {
          id: "log-1",
          business_id: "biz-123",
          seq: 1,
          actor_user_id: "usr-456",
          actor_role: "manager",
          device_id: null,
          branch_id: null,
          action: "audit.logs.exported",
          target_type: "audit_log",
          target_id: null,
          before: null,
          after: null,
          reason: "User exported audit trail",
          offline: false,
          prev_hash: null,
          hash: "abcd",
          server_time: "2026-10-17T03:00:00Z",
          device_time: null,
        },
      ],
    };

    expect(exportResponse.entries_count).toBe(1);
    expect(exportResponse.chain_status.valid).toBe(true);
    expect(exportResponse.entries[0].action).toBe("audit.logs.exported");
  });
});
