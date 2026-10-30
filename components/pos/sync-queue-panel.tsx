"use client";

import { CloudOff, CloudUpload, RotateCcw, Trash2, Wifi } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { IOutboxEntry, TOutboxStatus } from "@/interface";
import { outboxLabel } from "@/lib";
import { cn, formatDateTime } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface SyncQueuePanelProps {
  entries: IOutboxEntry[];
  online: boolean;
  syncing: boolean;
  lastSyncAt: string | null;
  canSync: boolean;
  onSyncNow: () => void;
  onRetry: (operationId: string) => void;
  onDiscard: (operationId: string) => void;
}

const STATUS_COPY: Record<TOutboxStatus, { label: string; variant: "muted" | "info" | "destructive" | "warning" }> = {
  pending: { label: "Waiting to sync", variant: "muted" },
  syncing: { label: "Syncing", variant: "info" },
  failed: { label: "Failed", variant: "destructive" },
  conflict: { label: "Conflict", variant: "warning" },
};

const GROUPS: { title: string; statuses: TOutboxStatus[] }[] = [
  { title: "Needs attention", statuses: ["conflict", "failed"] },
  { title: "Waiting to sync", statuses: ["syncing", "pending"] },
];

function itemCount(entry: IOutboxEntry): number | null {
  return entry.preview ? entry.preview.lines.reduce((sum, line) => sum + line.quantity, 0) : null;
}

function detailLine(entry: IOutboxEntry): string {
  const count = itemCount(entry);
  const parts = [count === null ? null : `${count} ${count === 1 ? "item" : "items"}`, `recorded ${formatDateTime(entry.queuedAt)}`];
  if (entry.attempts > 0) parts.push(`tried ${entry.attempts} ${entry.attempts === 1 ? "time" : "times"}`);
  return parts.filter(Boolean).join(" · ");
}

export function SyncQueuePanel({
  entries,
  online,
  syncing,
  lastSyncAt,
  canSync,
  onSyncNow,
  onRetry,
  onDiscard,
}: SyncQueuePanelProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const [reasonFor, setReasonFor] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState<IOutboxEntry | null>(null);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="text-balance text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em]">Sync</h1>
          <p className="flex flex-wrap items-center gap-2 text-sm text-(--lp-muted)" aria-live="polite">
            <Badge variant={online ? "success" : "warning"}>
              {online ? <Wifi className="size-3.5" aria-hidden="true" /> : <CloudOff className="size-3.5" aria-hidden="true" />}
              {online ? "Online" : "Offline"}
            </Badge>
            <span>{lastSyncAt ? `Last synced ${formatDateTime(lastSyncAt)}` : "Not synced yet on this till"}</span>
          </p>
          {!canSync && entries.length > 0 && (
            <p className="mt-1 text-sm text-(--lp-muted)">This browser has to be paired as a till before anything can sync.</p>
          )}
        </div>
        <Button
          type="button"
          variant="dark"
          size="sm"
          onClick={onSyncNow}
          disabled={!online || !canSync || syncing || entries.length === 0}
          pending={syncing}
          icon={<CloudUpload aria-hidden="true" />}
        >
          {online ? "Sync now" : "Offline"}
        </Button>
      </header>

      {entries.length === 0 ? (
        <div className="rounded-[16px] bg-(--lp-surface) p-8 text-center text-sm text-(--lp-muted)">
          Nothing is waiting. Everything rung up on this till has reached the server.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {GROUPS.map(({ title, statuses }) => {
            const group = entries.filter((entry) => statuses.includes(entry.status));
            if (group.length === 0) return null;
            return (
              <div key={title} className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold tracking-wide text-(--lp-muted) uppercase">
                  {title} ({group.length})
                </h2>
            <ul className="flex flex-col gap-3">
              {group.map((entry) => {
                const copy = STATUS_COPY[entry.status];
                const canRetry = entry.status === "failed" || entry.status === "conflict";
                const showReason = reasonFor === entry.operationId && entry.lastError;
                return (
                  <li
                    key={entry.operationId}
                    className={cn(
                      "flex flex-col gap-3 rounded-[16px] bg-(--lp-surface) p-4 transition-transform .5",
                      entry.status === "failed" && "ring-2 ring-alert-ink",
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold text-(--lp-ink)">{outboxLabel(entry)}</p>
                      <Badge variant={copy.variant}>{copy.label}</Badge>
                      {entry.amountMinor !== null && (
                        <p className="ml-auto text-base font-semibold tabular-nums text-(--lp-ink)">
                          {formatPrice(entry.amountMinor)}
                        </p>
                      )}
                    </div>
                    <p className="text-sm text-(--lp-muted)">
                      {detailLine(entry)}
                    </p>
                    {showReason && (
                      <p role="note" className="rounded-full bg-(--lp-surface) p-3 text-sm text-(--lp-ink)">
                        {entry.lastError}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {entry.lastError && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setReasonFor(showReason ? null : entry.operationId)}
                        >
                          {showReason ? "Hide reason" : "View reason"}
                        </Button>
                      )}
                      {canRetry && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={!online || !canSync}
                          onClick={() => onRetry(entry.operationId)}
                          icon={<RotateCcw aria-hidden="true" />}
                        >
                          Retry
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={entry.status === "syncing"}
                        onClick={() => setDiscarding(entry)}
                        icon={<Trash2 aria-hidden="true" />}
                      >
                        Discard
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!discarding}
        onOpenChange={(open) => {
          if (!open) setDiscarding(null);
        }}
        title={`Discard ${discarding ? outboxLabel(discarding) : "this item"}?`}
        description={
          discarding
            ? `${outboxLabel(discarding)}${discarding.amountMinor !== null ? ` (${formatPrice(discarding.amountMinor)})` : ""} was never recorded on the server. Discarding removes it for good; any cash involved must be reconciled by hand.`
            : undefined
        }
        confirmLabel="Discard"
        variant="destructive"
        onConfirm={() => {
          if (discarding) onDiscard(discarding.operationId);
          setDiscarding(null);
        }}
      />
    </section>
  );
}
