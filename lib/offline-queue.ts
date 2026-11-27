import type {
  IDeviceSyncState,
  IOutboxEntry,
  IPosCheckoutRequest,
  IPosSale,
  IShift,
  ISyncOperationResult,
  ISyncPushRequest,
  ISyncStatus,
  TOutboxKind,
  TOutboxStatus,
} from "@/interface";

import { API_ERROR_CODES } from "./constants";
import { toCheckoutPayload } from "./pos-checkout-payload";
import { isLocalShiftId } from "./till-bootstrap";

export const OFFLINE_SYNC_INTERVAL_MS = 30_000;

export const CASHIER_INVALID_REASON = "The cashier on this sale can no longer sell at this branch.";

export const OFFLINE_NOT_ALLOWED_REASON =
  "This was done by a cashier who signed in offline, and only sales are allowed that way. Redo it after signing in online.";

export const CLOSED_SHIFT_REASON =
  "The shift this sale was rung up on has been closed. Ask a manager to review it before it is retried.";

const CONFLICT_PATTERN = /stock|negative|insufficient|shift|closed|price|expired|batch/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStatus(value: unknown): value is TOutboxStatus {
  return value === "pending" || value === "syncing" || value === "failed" || value === "conflict";
}

const KINDS: readonly TOutboxKind[] = ["sale", "shift_open", "shift_close", "refund", "cash_movement", "product_create"];

function isKind(value: unknown): value is TOutboxKind {
  return KINDS.includes(value as TOutboxKind);
}

export function normalizeQueue(raw: unknown): IOutboxEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: IOutboxEntry[] = [];
  for (const item of raw as unknown[]) {
    if (!isRecord(item)) continue;
    const candidate = item as Partial<IOutboxEntry>;
    if (!candidate.operationId) continue;
    const kind = isKind(candidate.kind) ? candidate.kind : "sale";
    if (kind === "sale" && (!candidate.request || !candidate.preview)) continue;
    if (kind !== "sale" && !candidate.payload) continue;
    entries.push({
      operationId: candidate.operationId,
      kind,
      request: candidate.request ?? null,
      preview: candidate.preview ?? null,
      payload: candidate.payload ?? null,
      status: isStatus(candidate.status) ? candidate.status : "pending",
      attempts: typeof candidate.attempts === "number" ? candidate.attempts : 0,
      lastError: candidate.lastError ?? null,
      shiftId: candidate.shiftId ?? candidate.request?.shift_id ?? null,
      queuedAt: candidate.queuedAt ?? candidate.request?.offline_recorded_at ?? candidate.preview?.created_at ?? "",
      lastAttemptAt: candidate.lastAttemptAt ?? null,
      amountMinor: candidate.amountMinor ?? candidate.preview?.total_minor ?? null,
      reference: candidate.reference ?? candidate.preview?.receipt_number ?? null,
      dependsOn: candidate.dependsOn ?? null,
      ...(Array.isArray(candidate.waitsFor) && candidate.waitsFor.length > 0 ? { waitsFor: candidate.waitsFor } : {}),
      cashierUserId: candidate.cashierUserId ?? null,
      offlineSession: candidate.offlineSession === true,
    });
  }
  return entries;
}

export function createOfflineEntry({
  operationId,
  request,
  preview,
  queuedAt,
  cashierUserId,
  offlineSession = false,
  dependsOn = null,
  waitsFor = [],
}: {
  operationId: string;
  request: IPosCheckoutRequest;
  preview: IPosSale;
  queuedAt: string;
  cashierUserId: string | null;
  offlineSession?: boolean;
  dependsOn?: string | null;
  waitsFor?: string[];
}): IOutboxEntry {
  return {
    operationId,
    kind: "sale",
    request: { ...request, offline_recorded_at: queuedAt },
    preview,
    payload: null,
    status: "pending",
    attempts: 0,
    lastError: null,
    shiftId: request.shift_id ?? null,
    queuedAt,
    lastAttemptAt: null,
    amountMinor: preview.total_minor,
    reference: preview.receipt_number,
    dependsOn,
    ...(waitsFor.length > 0 ? { waitsFor } : {}),
    cashierUserId,
    offlineSession,
  };
}

export function createOutboxEntry({
  operationId,
  kind,
  payload,
  queuedAt,
  cashierUserId,
  offlineSession = false,
  amountMinor = null,
  reference = null,
  shiftId = null,
  dependsOn = null,
}: {
  operationId: string;
  kind: Exclude<TOutboxKind, "sale">;
  payload: Record<string, unknown>;
  queuedAt: string;
  cashierUserId: string | null;
  offlineSession?: boolean;
  amountMinor?: number | null;
  reference?: string | null;
  shiftId?: string | null;
  dependsOn?: string | null;
}): IOutboxEntry {
  return {
    operationId,
    kind,
    request: null,
    preview: null,
    payload,
    status: "pending",
    attempts: 0,
    lastError: null,
    shiftId,
    queuedAt,
    lastAttemptAt: null,
    amountMinor,
    reference,
    dependsOn,
    cashierUserId,
    offlineSession,
  };
}

const KIND_LABELS: Record<TOutboxKind, string> = {
  sale: "Sale",
  shift_open: "Shift opened",
  shift_close: "Shift closed",
  refund: "Refund",
  cash_movement: "Cash in/out",
  product_create: "Product added",
};

export function outboxLabel(entry: Pick<IOutboxEntry, "kind" | "reference">): string {
  const base = KIND_LABELS[entry.kind];
  if (!entry.reference) return base;
  if (entry.kind === "refund") return `${base} for #${entry.reference}`;
  if (entry.kind === "cash_movement") return entry.reference;
  if (entry.kind === "product_create") return `${base}: ${entry.reference}`;
  return `${base} #${entry.reference}`;
}

export function replaceEntry(
  entries: IOutboxEntry[],
  operationId: string,
  change: (entry: IOutboxEntry) => IOutboxEntry | null,
): IOutboxEntry[] {
  return entries.flatMap((entry) => {
    if (entry.operationId !== operationId) return [entry];
    const next = change(entry);
    return next ? [next] : [];
  });
}

const SYNC_TYPES: Record<TOutboxKind, string> = {
  sale: "sale",
  shift_open: "shift_open",
  shift_close: "shift_close",
  refund: "return",
  cash_movement: "cash_movement",
  product_create: "product_create",
};

function withoutLocalShift<T extends Record<string, unknown>>(payload: T): T {
  return isLocalShiftId(payload.shift_id as string | null | undefined) ? { ...payload, shift_id: null } : payload;
}

// The cashier, shift and time were captured when the entry was queued; flushing only copies them out.
function attribution(entry: IOutboxEntry) {
  return {
    cashier_user_id: entry.cashierUserId,
    recorded_at: entry.queuedAt,
    ...(entry.offlineSession ? { offline_session: true } : {}),
  };
}

export function toSyncOperation(entry: IOutboxEntry): ISyncPushRequest["operations"][number] {
  const base = { operation_id: entry.operationId, type: SYNC_TYPES[entry.kind], depends_on: entry.dependsOn ?? null };
  if (entry.kind === "sale" && entry.request && entry.preview) {
    return {
      ...base,
      payload: withoutLocalShift({
        ...toCheckoutPayload(entry.request, entry.operationId),
        receipt_number: entry.preview.receipt_number,
        total_minor: entry.preview.total_minor,
        total_amount: entry.preview.total_minor,
        ...attribution(entry),
      }),
    };
  }
  if (entry.kind === "product_create") return { ...base, payload: { ...(entry.payload ?? {}), ...attribution(entry) } };
  return { ...base, payload: withoutLocalShift({ shift_id: entry.shiftId, ...(entry.payload ?? {}), ...attribution(entry) }) };
}

// The outbox flushes on the till's device token; the cashier's bearer rides along only while one is signed in.
export function outboxAuthorization({
  accessToken,
  isAuthenticated,
  locked,
}: {
  accessToken: string | null;
  isAuthenticated: boolean;
  locked: boolean;
}): string | null {
  return accessToken && isAuthenticated && !locked ? `Bearer ${accessToken}` : null;
}

export function canFlushOutbox({ online, deviceToken }: { online: boolean; deviceToken: string | null | undefined }): boolean {
  return online && !!deviceToken;
}

export function markSyncing(entry: IOutboxEntry, at: string): IOutboxEntry {
  return { ...entry, status: "syncing", attempts: entry.attempts + 1, lastAttemptAt: at };
}

export function markPending(entry: IOutboxEntry, reason: string | null): IOutboxEntry {
  return { ...entry, status: "pending", lastError: reason };
}

export function markFailed(entry: IOutboxEntry, reason: string): IOutboxEntry {
  return { ...entry, status: classifyRejection(reason), lastError: reason };
}

export function markConflict(entry: IOutboxEntry, reason: string): IOutboxEntry {
  return { ...entry, status: "conflict", lastError: reason };
}

export function classifyRejection(reason: string): "failed" | "conflict" {
  return CONFLICT_PATTERN.test(reason) ? "conflict" : "failed";
}

export type TOfflineResolution =
  | { kind: "accepted" }
  | { kind: "rejected"; reason: string }
  | { kind: "unknown" };

function detailMessage(detail: ISyncOperationResult["detail"]): string | null {
  if (detail?.error_code === API_ERROR_CODES.SYNC_CASHIER_INVALID) return CASHIER_INVALID_REASON;
  if (detail?.error_code === API_ERROR_CODES.SYNC_OFFLINE_NOT_ALLOWED) return OFFLINE_NOT_ALLOWED_REASON;
  return detail?.message || detail?.error_code || null;
}

export function resolveOperationResult(
  results: readonly ISyncOperationResult[] | undefined,
  operationId: string,
): TOfflineResolution {
  const match = results?.find((result) => result.operation_id === operationId);
  if (!match) return { kind: "unknown" };
  if (match.result === "applied") return { kind: "accepted" };
  if (match.result === "duplicate") {
    // The server keeps a rejection forever, so replaying a rejected id answers "duplicate" with its error.
    const error = detailMessage(match.detail);
    return match.detail?.error_code ? { kind: "rejected", reason: error ?? "This sale was rejected earlier." } : { kind: "accepted" };
  }
  return { kind: "rejected", reason: detailMessage(match.detail) ?? "The server rejected this sale." };
}

export function applyResolution(entry: IOutboxEntry, resolution: TOfflineResolution): IOutboxEntry | null {
  if (resolution.kind === "accepted") return null;
  if (resolution.kind === "rejected") return markFailed(entry, resolution.reason);
  return markPending(entry, "The server did not confirm this sale. It will be tried again.");
}

export function retryEntry(entry: IOutboxEntry, newOperationId: string): IOutboxEntry {
  return { ...entry, operationId: newOperationId, status: "pending", lastError: null };
}

export function retryInQueue(entries: readonly IOutboxEntry[], operationId: string, newOperationId: string): IOutboxEntry[] {
  return entries.map((entry) => {
    if (entry.operationId === operationId) return retryEntry(entry, newOperationId);
    if (entry.dependsOn === operationId) return { ...entry, dependsOn: newOperationId };
    return entry;
  });
}

export function discardFromQueue(entries: readonly IOutboxEntry[], operationId: string): IOutboxEntry[] {
  return entries
    .filter((entry) => entry.operationId !== operationId)
    .map((entry) => (entry.dependsOn === operationId ? { ...entry, dependsOn: null } : entry));
}

export function findClosedShiftConflict(
  entry: Pick<IOutboxEntry, "shiftId">,
  shifts: readonly Pick<IShift, "id" | "status" | "closed_at">[],
): string | null {
  if (!entry.shiftId) return null;
  const shift = shifts.find((candidate) => candidate.id === entry.shiftId);
  if (!shift) return null;
  return shift.status === "closed" || shift.closed_at ? CLOSED_SHIFT_REASON : null;
}

export type TOfflineRequestFailure = "retry-later" | "reject-sale";

export function classifyRequestFailure(status: number | undefined): TOfflineRequestFailure {
  if (status === undefined) return "retry-later";
  if (status >= 500 || status === 401 || status === 403 || status === 408 || status === 429) return "retry-later";
  return "reject-sale";
}

export function countByStatus(entries: readonly IOutboxEntry[]) {
  return {
    pending: entries.filter((entry) => entry.status === "pending" || entry.status === "syncing").length,
    failed: entries.filter((entry) => entry.status === "failed").length,
    conflict: entries.filter((entry) => entry.status === "conflict").length,
    total: entries.length,
  };
}

export function syncableEntries(entries: readonly IOutboxEntry[]): IOutboxEntry[] {
  return entries.filter((entry) => entry.status === "pending");
}

export function blockedByDependency(entry: IOutboxEntry, entries: readonly IOutboxEntry[]): boolean {
  const waits = [entry.dependsOn, ...(entry.waitsFor ?? [])].filter((id): id is string => !!id);
  return waits.length > 0 && entries.some((other) => waits.includes(other.operationId));
}

export function recoverInterrupted(entries: readonly IOutboxEntry[]): IOutboxEntry[] {
  return entries.map((entry) => (entry.status === "syncing" ? markPending(entry, entry.lastError) : entry));
}

export function toDeviceSyncStates(
  devices: readonly ISyncStatus[],
  formatWhen: (value: string) => string,
): IDeviceSyncState[] {
  return devices.map((device) => {
    if (device.revoked) return { id: device.device_id, name: device.name, status: "offline", detail: "Unpaired" };
    if (device.lease_expired) {
      return { id: device.device_id, name: device.name, status: "offline", detail: "Needs to reconnect" };
    }
    if (device.pending_conflicts_count > 0) {
      const count = device.pending_conflicts_count;
      return {
        id: device.device_id,
        name: device.name,
        status: "queued",
        detail: `${count} ${count === 1 ? "conflict" : "conflicts"} to review`,
      };
    }
    if (!device.online) {
      return {
        id: device.device_id,
        name: device.name,
        status: "offline",
        detail: device.last_sync_at ? `Last seen ${formatWhen(device.last_sync_at)}` : "Never synced",
      };
    }
    return {
      id: device.device_id,
      name: device.name,
      status: "synced",
      detail: device.last_sync_at ? `Synced ${formatWhen(device.last_sync_at)}` : "Never synced",
    };
  });
}

export function latestSyncTime(...values: (string | null | undefined)[]): string | null {
  const times = values.filter((value): value is string => !!value && !Number.isNaN(Date.parse(value)));
  if (times.length === 0) return null;
  return times.reduce((latest, value) => (Date.parse(value) > Date.parse(latest) ? value : latest));
}
