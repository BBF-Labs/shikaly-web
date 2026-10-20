import type {
  IDeviceSyncState,
  IOfflineSaleEntry,
  IPosCheckoutRequest,
  IPosQueuedSale,
  IPosSale,
  IShift,
  ISyncOperationPayload,
  ISyncOperationResult,
  ISyncStatus,
  TOfflineSaleStatus,
} from "@/interface";

import { getItem, removeItem, setItem } from "./local-storage";
import { toCheckoutPayload } from "./pos-checkout-payload";
import { STORAGE_KEYS } from "./storage-keys";

export const OFFLINE_SYNC_INTERVAL_MS = 30_000;

export const CLOSED_SHIFT_REASON =
  "The shift this sale was rung up on has been closed. Ask a manager to review it before it is retried.";

const CONFLICT_PATTERN = /stock|negative|insufficient|shift|closed|price|expired|batch/i;

type TLegacyOrEntry = Partial<IOfflineSaleEntry> & Partial<IPosQueuedSale>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStatus(value: unknown): value is TOfflineSaleStatus {
  return value === "pending" || value === "syncing" || value === "failed" || value === "conflict";
}

export function normalizeQueue(raw: unknown): IOfflineSaleEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: IOfflineSaleEntry[] = [];
  for (const item of raw as unknown[]) {
    if (!isRecord(item)) continue;
    const candidate = item as TLegacyOrEntry;
    const operationId = candidate.operationId ?? candidate.idempotencyKey;
    if (!operationId || !candidate.request || !candidate.preview) continue;
    entries.push({
      operationId,
      request: candidate.request,
      preview: candidate.preview,
      status: isStatus(candidate.status) ? candidate.status : "pending",
      attempts: typeof candidate.attempts === "number" ? candidate.attempts : 0,
      lastError: candidate.lastError ?? null,
      shiftId: candidate.shiftId ?? candidate.request.shift_id ?? null,
      queuedAt: candidate.queuedAt ?? candidate.request.offline_recorded_at ?? candidate.preview.created_at ?? "",
      lastAttemptAt: candidate.lastAttemptAt ?? null,
    });
  }
  return entries;
}

export function createOfflineEntry({
  operationId,
  request,
  preview,
  queuedAt,
}: {
  operationId: string;
  request: IPosCheckoutRequest;
  preview: IPosSale;
  queuedAt: string;
}): IOfflineSaleEntry {
  return {
    operationId,
    request: { ...request, offline_recorded_at: queuedAt },
    preview,
    status: "pending",
    attempts: 0,
    lastError: null,
    shiftId: request.shift_id ?? null,
    queuedAt,
    lastAttemptAt: null,
  };
}

export function readOfflineQueue(): IOfflineSaleEntry[] {
  return normalizeQueue(getItem<unknown>(STORAGE_KEYS.POS_OFFLINE_QUEUE));
}

export function writeOfflineQueue(entries: IOfflineSaleEntry[]): void {
  if (entries.length === 0) {
    removeItem(STORAGE_KEYS.POS_OFFLINE_QUEUE);
    return;
  }
  setItem(STORAGE_KEYS.POS_OFFLINE_QUEUE, entries);
}

export function replaceEntry(
  entries: IOfflineSaleEntry[],
  operationId: string,
  change: (entry: IOfflineSaleEntry) => IOfflineSaleEntry | null,
): IOfflineSaleEntry[] {
  return entries.flatMap((entry) => {
    if (entry.operationId !== operationId) return [entry];
    const next = change(entry);
    return next ? [next] : [];
  });
}

export function toSyncOperation(entry: IOfflineSaleEntry): ISyncOperationPayload {
  return {
    operation_id: entry.operationId,
    type: "sale",
    payload: {
      ...toCheckoutPayload(entry.request, entry.operationId),
      receipt_number: entry.preview.receipt_number,
      total_minor: entry.preview.total_minor,
      total_amount: entry.preview.total_minor,
    },
  };
}

export function markSyncing(entry: IOfflineSaleEntry, at: string): IOfflineSaleEntry {
  return { ...entry, status: "syncing", attempts: entry.attempts + 1, lastAttemptAt: at };
}

export function markPending(entry: IOfflineSaleEntry, reason: string | null): IOfflineSaleEntry {
  return { ...entry, status: "pending", lastError: reason };
}

export function markFailed(entry: IOfflineSaleEntry, reason: string): IOfflineSaleEntry {
  return { ...entry, status: classifyRejection(reason), lastError: reason };
}

export function markConflict(entry: IOfflineSaleEntry, reason: string): IOfflineSaleEntry {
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
  const message = detail?.message;
  if (typeof message === "string" && message !== "") return message;
  const code = detail?.error_code;
  return typeof code === "string" && code !== "" ? code : null;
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

export function applyResolution(entry: IOfflineSaleEntry, resolution: TOfflineResolution): IOfflineSaleEntry | null {
  if (resolution.kind === "accepted") return null;
  if (resolution.kind === "rejected") return markFailed(entry, resolution.reason);
  return markPending(entry, "The server did not confirm this sale. It will be tried again.");
}

export function retryEntry(entry: IOfflineSaleEntry, newOperationId: string): IOfflineSaleEntry {
  return { ...entry, operationId: newOperationId, status: "pending", lastError: null };
}

export function findClosedShiftConflict(
  entry: Pick<IOfflineSaleEntry, "shiftId">,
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

export function countByStatus(entries: readonly IOfflineSaleEntry[]) {
  return {
    pending: entries.filter((entry) => entry.status === "pending" || entry.status === "syncing").length,
    failed: entries.filter((entry) => entry.status === "failed").length,
    conflict: entries.filter((entry) => entry.status === "conflict").length,
    total: entries.length,
  };
}

export function syncableEntries(entries: readonly IOfflineSaleEntry[]): IOfflineSaleEntry[] {
  return entries.filter((entry) => entry.status === "pending");
}

export function recoverInterrupted(entries: readonly IOfflineSaleEntry[]): IOfflineSaleEntry[] {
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
