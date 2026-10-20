import type { IShift } from "@/interface";

export const POS_SOLO_MODE_SETTING_KEY = "pos.solo_mode";

export type TPosShiftGate =
  | { kind: "loading" }
  | { kind: "error" }
  | { kind: "no-shift" }
  | { kind: "counted" }
  | { kind: "open"; shiftId: string }
  | { kind: "solo" };

export interface IPosShiftGateInput {
  settingsResolved: boolean;
  soloMode: boolean;
  shiftFetchedThisMount: boolean;
  shiftError: boolean;
  shift: Pick<IShift, "id" | "status" | "summary"> | null | undefined;
}

export function readSoloModeSetting(settings: Record<string, unknown> | null | undefined): boolean {
  const value = settings?.[POS_SOLO_MODE_SETTING_KEY];
  return value === true || value === 1 || value === "true" || value === "1";
}

export function decidePosShiftGate(input: IPosShiftGateInput): TPosShiftGate {
  if (!input.settingsResolved) return { kind: "loading" };
  if (input.soloMode) return { kind: "solo" };
  if (input.shiftError) return { kind: "error" };
  if (!input.shiftFetchedThisMount) return { kind: "loading" };
  if (!input.shift || input.shift.status !== "open") return { kind: "no-shift" };
  if (input.shift.summary != null) return { kind: "counted" };
  return { kind: "open", shiftId: input.shift.id };
}

export function isTillGateOpen(gate: TPosShiftGate): boolean {
  return gate.kind === "open" || gate.kind === "solo";
}
