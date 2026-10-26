"use client";

import { Clock, ShoppingBasket, UserRound } from "lucide-react";

import { QrCode } from "@/components/display/qr-code";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib";

import { SellDialog } from "./sell-dialog";

export interface IWaitingEntry {
  key: string;
  kind: "session" | "held";
  title: string;
  detail: string;
  itemCount: number;
  totalMinor: number;
  currency: string;
  createdAt: string | null;
  badges: Array<{ label: string; tone: "warn" | "info" | "ok" }>;
  actionLabel: string;
  disabledReason: string | null;
  canDismiss: boolean;
}

export interface WaitingListDialogProps {
  open: boolean;
  entries: IWaitingEntry[];
  busyKey: string | null;
  shopUrl: string | null;
  onAct: (entry: IWaitingEntry) => void;
  onDismiss: (entry: IWaitingEntry) => void;
  onClose: () => void;
}

function waited(iso: string | null): string {
  if (!iso) return "";
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return minutes < 1 ? "just now" : `${minutes} min`;
}

const TONE: Record<"warn" | "info" | "ok", string> = {
  warn: "bg-alert-soft text-alert-ink",
  info: "bg-(--lp-surface) text-(--lp-ink)",
  ok: "bg-mint/30 text-(--lp-ink)",
};

/** Everyone waiting to be served: customers' carts and sales a colleague put on hold. */
export function WaitingListDialog({ open, entries, busyKey, shopUrl, onAct, onDismiss, onClose }: WaitingListDialogProps) {
  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title="Waiting"
      description="Customers and held sales waiting for someone to serve them. Pick one up when you are free."
      icon={<ShoppingBasket className="text-ember" aria-hidden="true" />}
      size="lg"
      footer={
        <Button type="button" variant="outline" onClick={onClose} className="h-12 rounded-[1rem]">
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        {entries.length === 0 ? (
          <p className="rounded-[1rem] border border-dashed border-border p-6 text-center text-sm text-(--lp-muted)">Nobody is waiting right now. New carts show up here by themselves.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {entries.map((entry) => (
              <li key={entry.key} className="flex flex-col gap-3 rounded-[1rem] border border-border bg-card p-4 dark:bg-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-display text-lg font-semibold">
                      <UserRound className="size-4 shrink-0 text-(--lp-muted)" aria-hidden="true" />
                      <span className="truncate">{entry.title}</span>
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-(--lp-muted)">
                      <Clock className="size-3.5" aria-hidden="true" />
                      {waited(entry.createdAt)}
                      {entry.detail ? ` · ${entry.detail}` : ""}
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-xl font-semibold tabular-nums">{formatMoney(entry.totalMinor, entry.currency)}</p>
                </div>
                <p className="text-sm text-(--lp-muted)">
                  {entry.itemCount} {entry.itemCount === 1 ? "item" : "items"}
                </p>
                {entry.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {entry.badges.map((badge) => (
                      <span key={badge.label} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${TONE[badge.tone]}`}>
                        {badge.label}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button type="button" variant="forest" disabled={busyKey !== null || entry.disabledReason !== null} title={entry.disabledReason ?? undefined} onClick={() => onAct(entry)} className="h-11 flex-1 rounded-[1rem]">
                    {entry.actionLabel}
                  </Button>
                  {entry.canDismiss && (
                    <Button type="button" variant="outline" disabled={busyKey !== null} onClick={() => onDismiss(entry)} className="h-11 rounded-[1rem]">
                      Dismiss
                    </Button>
                  )}
                </div>
                {entry.disabledReason && <p className="text-xs text-(--lp-muted)">{entry.disabledReason}</p>}
              </li>
            ))}
          </ul>
        )}

        {shopUrl && (
          <div className="flex flex-col items-center gap-3 rounded-[1rem] bg-(--lp-surface)/50 p-5 text-center dark:bg-muted/20">
            <QrCode value={shopUrl} label="Scan to open the shop" size={160} />
            <div>
              <p className="text-sm font-semibold">Let customers build their own cart</p>
              <p className="break-all text-xs text-(--lp-muted)">{shopUrl}</p>
            </div>
          </div>
        )}
      </div>
    </SellDialog>
  );
}
