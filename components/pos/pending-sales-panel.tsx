"use client";

import { CloudUpload, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { IOfflineSaleEntry, TOfflineSaleStatus } from "@/interface";
import { cn, formatDateTime } from "@/lib/utils";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

export interface PendingSalesPanelProps {
  entries: IOfflineSaleEntry[];
  online: boolean;
  syncing: boolean;
  onSyncNow: () => void;
  onRetry: (operationId: string) => void;
  onDiscard: (operationId: string) => void;
}

const STATUS_COPY: Record<TOfflineSaleStatus, { label: string; variant: "muted" | "info" | "destructive" | "warning" }> = {
  pending: { label: "Waiting to sync", variant: "muted" },
  syncing: { label: "Syncing", variant: "info" },
  failed: { label: "Failed", variant: "destructive" },
  conflict: { label: "Conflict", variant: "warning" },
};

function itemCount(entry: IOfflineSaleEntry): number {
  return entry.preview.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function PendingSalesPanel({ entries, online, syncing, onSyncNow, onRetry, onDiscard }: PendingSalesPanelProps) {
  const { format: formatPrice } = useBusinessCurrency();
  const [reasonFor, setReasonFor] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState<IOfflineSaleEntry | null>(null);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">Pending sales</h1>
          <p className="text-sm text-stone">
            Sales rung up while this till was offline. Each one is sent once; a failed or conflicting sale waits here for you.
          </p>
        </div>
        <Button
          type="button"
          variant="forest"
          size="sm"
          onClick={onSyncNow}
          disabled={!online || syncing || entries.length === 0}
          pending={syncing}
          icon={<CloudUpload aria-hidden="true" />}
        >
          {online ? "Sync now" : "Offline"}
        </Button>
      </header>

      {entries.length === 0 ? (
        <div className="rounded-[16px] border-[1.5px] border-border bg-white p-8 text-center text-sm text-stone shadow-[3px_3px_0_var(--ink)]">
          Nothing is waiting. Every sale on this till has reached the server.
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => {
            const copy = STATUS_COPY[entry.status];
            const canRetry = entry.status === "failed" || entry.status === "conflict";
            const showReason = reasonFor === entry.operationId && entry.lastError;
            return (
              <li
                key={entry.operationId}
                className={cn(
                  "flex flex-col gap-3 rounded-[16px] border-[1.5px] border-border bg-white p-4 shadow-[3px_3px_0_var(--ink)] transition-transform hover:-translate-y-0.5",
                  entry.status === "failed" && "border-alert-ink",
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-base font-extrabold text-ink">{entry.preview.receipt_number}</p>
                  <Badge variant={copy.variant}>{copy.label}</Badge>
                  <p className="ml-auto font-display text-base font-extrabold tabular-nums text-ink">
                    {formatPrice(entry.preview.total_minor)}
                  </p>
                </div>
                <p className="text-xs text-stone">
                  {itemCount(entry)} {itemCount(entry) === 1 ? "item" : "items"} · rung up {formatDateTime(entry.queuedAt)}
                  {entry.attempts > 0 ? ` · tried ${entry.attempts} ${entry.attempts === 1 ? "time" : "times"}` : ""}
                </p>
                {showReason && (
                  <p role="note" className="rounded-[10px] bg-sand p-3 text-sm text-charcoal">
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
                      disabled={!online}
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
      )}

      <ConfirmDialog
        open={!!discarding}
        onOpenChange={(open) => {
          if (!open) setDiscarding(null);
        }}
        title="Discard this sale?"
        description={
          discarding
            ? `${discarding.preview.receipt_number} (${formatPrice(discarding.preview.total_minor)}) was never recorded on the server. Discarding removes it for good, and the cash taken must be reconciled by hand.`
            : undefined
        }
        confirmLabel="Discard sale"
        variant="destructive"
        onConfirm={() => {
          if (discarding) onDiscard(discarding.operationId);
          setDiscarding(null);
        }}
      />
    </section>
  );
}
