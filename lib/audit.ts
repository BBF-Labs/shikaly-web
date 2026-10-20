import type { DateRangeValue } from "@/components/ui/date-picker";
import type { IAuditDiffRow, IAuditEntry, IAuditLogsFilter } from "@/interface";

export const AUDIT_PAGE_SIZE = 25;
export const AUDIT_ALL_CATEGORIES = "all";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface IAuditFilterState {
  category: string;
  range?: DateRangeValue;
  page: number;
}

export function buildAuditFilterParams(state: IAuditFilterState): IAuditLogsFilter {
  const params: IAuditLogsFilter = { per_page: AUDIT_PAGE_SIZE, page: Math.max(1, state.page) };
  if (state.category && state.category !== AUDIT_ALL_CATEGORIES) params.category = state.category;
  if (state.range?.from) params.from_date = state.range.from;
  if (state.range?.to) params.to_date = state.range.to;
  return params;
}

export function humanizeAuditKey(value: string): string {
  const words = value.replace(/[._-]+/g, " ").trim();
  if (!words) return "";
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function isIdLike(value: unknown): boolean {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function auditEntrySummary(entry: IAuditEntry): string {
  return entry.summary?.trim() || entry.action_label?.trim() || humanizeAuditKey(entry.action);
}

export function auditActorName(entry: IAuditEntry): string {
  if (entry.actor_name?.trim()) return entry.actor_name.trim();
  if (entry.actor_role === "system") return "Shikaly";
  return "Staff member";
}

export function auditActorRole(entry: IAuditEntry): string {
  return entry.actor_role ? humanizeAuditKey(entry.actor_role) : "";
}

export function auditTargetLabel(entry: IAuditEntry): string {
  if (entry.target_label?.trim()) return entry.target_label.trim();
  return entry.target_type ? humanizeAuditKey(entry.target_type) : "—";
}

function formatAuditValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (isIdLike(value)) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function isHiddenKey(key: string): boolean {
  return key === "id" || key.endsWith("_id") || key.endsWith("_hash");
}

export function buildAuditDiff(
  before: Record<string, unknown> | null | undefined,
  after: Record<string, unknown> | null | undefined,
): IAuditDiffRow[] {
  const keys = Array.from(new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})]));
  return keys
    .filter((key) => !isHiddenKey(key))
    .map((key) => ({
      key,
      label: humanizeAuditKey(key),
      before: formatAuditValue(before?.[key]),
      after: formatAuditValue(after?.[key]),
    }))
    .filter((row) => row.before !== row.after);
}
