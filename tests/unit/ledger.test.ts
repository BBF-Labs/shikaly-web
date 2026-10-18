import { expect, test } from "@playwright/test";

import { LEDGER_ENDPOINTS, queryKeys, ROUTES } from "@/lib";

test.describe("MOD-LED General Ledger and Double-Entry Accounting", () => {
  test("LEDGER_ENDPOINTS maps canonical endpoints", () => {
    expect(LEDGER_ENDPOINTS.accounts).toBe("/v1/ledger/accounts");
    expect(LEDGER_ENDPOINTS.entries).toBe("/v1/ledger/entries");
    expect(LEDGER_ENDPOINTS.journals).toBe("/v1/ledger/journals");
    expect(LEDGER_ENDPOINTS.trialBalance).toBe("/v1/ledger/trial-balance");
    expect(LEDGER_ENDPOINTS.closePeriod).toBe("/v1/ledger/periods/close");
  });

  test("queryKeys.ledger generates consistent cache keys", () => {
    expect(queryKeys.ledger.all).toEqual(["ledger"]);
    expect(queryKeys.ledger.accounts("GHS")).toEqual(["ledger", "accounts", "GHS"]);
    expect(queryKeys.ledger.accounts()).toEqual(["ledger", "accounts", "default"]);
    expect(queryKeys.ledger.entries({ source_type: "manual_journal" })).toEqual([
      "ledger",
      "entries",
      { source_type: "manual_journal" },
    ]);
    expect(queryKeys.ledger.trialBalance({ as_of_date: "2026-10-18" })).toEqual([
      "ledger",
      "trial-balance",
      { as_of_date: "2026-10-18" },
    ]);
  });

  test("ROUTES.LEDGER is registered under dashboard routes", () => {
    expect(ROUTES.LEDGER).toBe("/dashboard/ledger");
  });
});
