import type { IShift } from "@/interface";

export const DRAWER_SHIFTS_CAPABILITY = "drawer_shifts";

export type TPosShiftGate =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "no-shift" }
  | { kind: "counted" }
  | { kind: "open"; shiftId: string }
  | { kind: "no-shifts" };

export interface IPosShiftGateInput {
  capabilitiesResolved: boolean;
  shiftsEnabled: boolean;
  shiftFetchedThisMount: boolean;
  shiftError: boolean;
  shift: Pick<IShift, "id" | "status" | "summary"> | null | undefined;
}

export function decidePosShiftGate(input: IPosShiftGateInput): TPosShiftGate {
  if (!input.capabilitiesResolved) return { kind: "loading" };
  if (!input.shiftsEnabled) return { kind: "no-shifts" };
  if (input.shiftError) return { kind: "error" };
  if (!input.shiftFetchedThisMount) return { kind: "loading" };
  if (!input.shift || input.shift.status !== "open") return { kind: "no-shift" };
  if (input.shift.summary != null) return { kind: "counted" };
  return { kind: "open", shiftId: input.shift.id };
}

export function isTillGateOpen(gate: TPosShiftGate): boolean {
  return gate.kind === "open" || gate.kind === "no-shifts";
}
