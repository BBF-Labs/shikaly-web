import { expect, test } from "@playwright/test";

import { decidePosShiftGate, isTillGateOpen, readSoloModeSetting, queryKeys, type IPosShiftGateInput } from "@/lib";

const OPEN_SHIFT = { id: "shift-1", status: "open" as const, summary: null };

function input(overrides: Partial<IPosShiftGateInput> = {}): IPosShiftGateInput {
  return {
    settingsResolved: true,
    soloMode: false,
    shiftFetchedThisMount: true,
    shiftError: false,
    shift: OPEN_SHIFT,
    ...overrides,
  };
}

test.describe("POS shift gate decision", () => {
  test("opens the till only for a fresh open shift that has not been counted", () => {
    const gate = decidePosShiftGate(input());
    expect(gate).toEqual({ kind: "open", shiftId: "shift-1" });
    expect(isTillGateOpen(gate)).toBe(true);
  });

  test("never renders the till from a cached shift that has not been refetched on this mount", () => {
    const gate = decidePosShiftGate(input({ shiftFetchedThisMount: false }));
    expect(gate.kind).toBe("loading");
    expect(isTillGateOpen(gate)).toBe(false);
  });

  test("waits for settings before trusting solo mode", () => {
    expect(decidePosShiftGate(input({ settingsResolved: false, soloMode: true })).kind).toBe("loading");
    expect(decidePosShiftGate(input({ soloMode: true, shift: null, shiftFetchedThisMount: false })).kind).toBe("solo");
  });

  test("routes a counted-up shift away from the till", () => {
    const counted = { ...OPEN_SHIFT, summary: { counted_cash_minor: 1000 } } as never;
    expect(decidePosShiftGate(input({ shift: counted })).kind).toBe("counted");
  });

  test("treats a missing or closed shift as no shift", () => {
    expect(decidePosShiftGate(input({ shift: null })).kind).toBe("no-shift");
    expect(decidePosShiftGate(input({ shift: { ...OPEN_SHIFT, status: "closed" } })).kind).toBe("no-shift");
  });

  test("an error never opens the till, even with cached data", () => {
    expect(decidePosShiftGate(input({ shiftError: true })).kind).toBe("error");
  });
});

test.describe("solo mode setting", () => {
  test("is off unless the business setting says so", () => {
    expect(readSoloModeSetting(undefined)).toBe(false);
    expect(readSoloModeSetting({})).toBe(false);
    expect(readSoloModeSetting({ "pos.solo_mode": false })).toBe(false);
    expect(readSoloModeSetting({ "pos.solo_mode": true })).toBe(true);
    expect(readSoloModeSetting({ "pos.solo_mode": "true" })).toBe(true);
  });
});

test.describe("shared shift query key", () => {
  test("is keyed by device and sits under the shifts root", () => {
    expect(queryKeys.shifts.current("device-1")).toEqual(["shifts", "current", "device-1"]);
    expect(queryKeys.shifts.current()).toEqual(["shifts", "current", "any"]);
  });
});
