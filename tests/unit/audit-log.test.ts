import { expect, test } from "@playwright/test";

import {
  AUDIT_ALL_CATEGORIES,
  AUDIT_PAGE_SIZE,
  auditActorName,
  auditEntrySummary,
  auditTargetLabel,
  buildAuditDiff,
  buildAuditFilterParams,
  unwrapPage,
} from "@/lib";
import type { IAuditEntry } from "@/interface";

const baseEntry: IAuditEntry = {
  id: "e1",
  business_id: null,
  seq: 4,
  actor_user_id: "11111111-1111-1111-1111-111111111111",
  actor_role: "cashier",
  device_id: null,
  branch_id: null,
  action: "pos.order_voided",
  target_type: "order",
  target_id: null,
  before: null,
  after: null,
  reason: null,
  offline: false,
  prev_hash: null,
  hash: "abc",
  server_time: "2026-10-17T03:00:00Z",
  device_time: null,
};

test.describe("audit log helpers", () => {
  test("filter params omit the all-categories value and empty dates", () => {
    expect(buildAuditFilterParams({ category: AUDIT_ALL_CATEGORIES, page: 1 })).toEqual({
      per_page: AUDIT_PAGE_SIZE,
      page: 1,
    });
    expect(
      buildAuditFilterParams({
        category: "sales",
        range: { from: "2026-10-01", to: "2026-10-15" },
        page: 3,
      }),
    ).toEqual({ per_page: AUDIT_PAGE_SIZE, page: 3, category: "sales", from_date: "2026-10-01", to_date: "2026-10-15" });
  });

  test("falls back gracefully when the backend sends no readable fields", () => {
    expect(auditEntrySummary(baseEntry)).toBe("Pos order voided");
    expect(auditActorName(baseEntry)).toBe("Staff member");
    expect(auditTargetLabel(baseEntry)).toBe("Order");
    const rich = { ...baseEntry, summary: "Sale voided by Ama", actor_name: "Ama", target_label: "#SH-0481" };
    expect(auditEntrySummary(rich)).toBe("Sale voided by Ama");
    expect(auditActorName(rich)).toBe("Ama");
    expect(auditTargetLabel(rich)).toBe("#SH-0481");
  });

  test("diff keeps only changed, human-readable rows and hides ids", () => {
    const rows = buildAuditDiff(
      { price_minor: 1000, name: "Tea", category_id: "x", same: 1 },
      { price_minor: 1200, name: "Tea", category_id: "y", same: 1, owner: "22222222-2222-2222-2222-222222222222" },
    );
    expect(rows).toEqual([{ key: "price_minor", label: "Price minor", before: "1000", after: "1200" }]);
  });

  test("unwrapPage keeps the paginator meta", () => {
    const page = unwrapPage({ data: [baseEntry], meta: { current_page: 1, per_page: 25, total: 60, last_page: 3 } });
    expect(page.total).toBe(60);
    expect(page.pageCount).toBe(3);
    expect(page.items).toHaveLength(1);
  });
});
