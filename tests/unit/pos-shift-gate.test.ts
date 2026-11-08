import { expect, test } from "@playwright/test";

import { decidePosShiftGate, isTillGateOpen, queryKeys, type IPosShiftGateInput } from "@/lib";

const OPEN_SHIFT = { id: "shift-1", status: "open" as const, summary: null };

function input(overrides: Partial<IPosShiftGateInput> = {}): IPosShiftGateInput {
  return {
    capabilitiesResolved: true,
    shiftsEnabled: true,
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

  test("waits for capabilities before deciding either way", () => {
    expect(decidePosShiftGate(input({ capabilitiesResolved: false, shiftsEnabled: false })).kind).toBe("loading");
    expect(decidePosShiftGate(input({ capabilitiesResolved: false, shiftsEnabled: true })).kind).toBe("loading");
  });

  test("skips the shift gate when the business has no drawer shifts", () => {
    const gate = decidePosShiftGate(input({ shiftsEnabled: false, shift: null, shiftFetchedThisMount: false }));
    expect(gate.kind).toBe("no-shifts");
    expect(isTillGateOpen(gate)).toBe(true);
  });

  test("keeps the full gate when the business has drawer shifts", () => {
    expect(decidePosShiftGate(input({ shift: null, shiftFetchedThisMount: false })).kind).toBe("loading");
    expect(isTillGateOpen(decidePosShiftGate(input({ shift: null })))).toBe(false);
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

test.describe("shared shift query key", () => {
  test("an unreachable server falls back to the kept open shift, like being offline", () => {
    const gate = decidePosShiftGate(input({ shiftError: true, shiftUnreachable: true, shiftFetchedThisMount: false }));
    expect(gate).toEqual({ kind: "open", shiftId: "shift-1" });
  });

  test("an unreachable server with no kept shift is still an error", () => {
    expect(decidePosShiftGate(input({ shiftError: true, shiftUnreachable: true, shift: undefined })).kind).toBe("error");
  });

  test("is keyed by device and sits under the shifts root", () => {
    expect(queryKeys.shifts.current("device-1")).toEqual(["shifts", "current", "device-1"]);
    expect(queryKeys.shifts.current()).toEqual(["shifts", "current", "any"]);
  });
});
