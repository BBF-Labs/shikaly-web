"use client";

import { Check, MonitorSmartphone, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IDisplayScreen } from "@/interface";

import { SellDialog } from "./sell-dialog";

export interface CustomerScreenDialogProps {
  open: boolean;
  code: string | null;
  paired: boolean;
  online: boolean;
  pendingLabel: string | null;
  screens: IDisplayScreen[];
  canRemember: boolean;
  busy: boolean;
  error: string | null;
  displayUrl: string;
  onOpenHere: () => void;
  onConnect: (screenId: string) => void;
  onDecide: (allow: boolean) => void;
  onRemember: (name: string) => void;
  onForget: (screenId: string) => void;
  onDisconnect: () => void;
  /** What customers may do on their own screen this shift; null while it loads or without a shift. */
  selfCheckout?: { effective: boolean; businessDefault: boolean; overridden: boolean } | null;
  onSelfCheckout?: (next: boolean | null) => void;
  onClose: () => void;
}

export function CustomerScreenDialog(props: CustomerScreenDialogProps) {
  const { open, code, paired, online, pendingLabel, screens, canRemember, busy, error, displayUrl, selfCheckout, onSelfCheckout } = props;
  const [name, setName] = useState("");

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && props.onClose()}
      title="Customer screen"
      description="Show customers their items, tax and total on a second screen."
      icon={<MonitorSmartphone className="text-ember" aria-hidden="true" />}
      size="md"
      // Opening the screen on this device puts another window on top; clicking back onto the till
      // lands on the backdrop and would dismiss this dialog before Done can be reached.
      disablePointerDismissal
      footer={
        <>
          {paired && (
            <Button type="button" variant="outline" onClick={props.onDisconnect} disabled={busy} className="h-12 rounded-[1rem]">
              Disconnect
            </Button>
          )}
          <Button type="button" variant="forest" onClick={props.onClose} className="h-12 rounded-[1rem]">
            Done
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {selfCheckout && selfCheckout.businessDefault && onSelfCheckout && (
          <div className="flex flex-col gap-2 rounded-[1rem] border border-border bg-card p-4 dark:bg-card">
            <label className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="block text-sm font-semibold">Customers can pay on their screen</span>
                <span className="block text-xs text-(--lp-muted)">When nobody is serving their cart, customers can check out with card, MoMo or split payments. Cash is always paid at the till.</span>
              </span>
              <input type="checkbox" role="switch" checked={selfCheckout.effective} disabled={busy} onChange={(event) => onSelfCheckout(event.target.checked ? null : false)} className="size-5 shrink-0 accent-[var(--forest)]" />
            </label>
            <p className="text-xs text-(--lp-muted)">{selfCheckout.overridden ? "Turned off for this shift only." : "The store allows it. You can turn it off for this shift."}</p>
          </div>
        )}
        {pendingLabel && (
          <div className="flex flex-col gap-3 rounded-[1rem] border border-ember bg-ember-soft/40 p-4">
            <p className="text-sm font-semibold">Allow this screen?</p>
            <p className="text-xs text-(--lp-muted)">{pendingLabel} wants to show your sales. It replaces the screen that is connected now.</p>
            <div className="flex gap-2">
              <Button type="button" variant="forest" disabled={busy} onClick={() => props.onDecide(true)} className="h-11 flex-1 rounded-[1rem]">
                Allow
              </Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => props.onDecide(false)} className="h-11 flex-1 rounded-[1rem]">
                Don&apos;t allow
              </Button>
            </div>
          </div>
        )}

        {paired ? (
          <p className="flex items-center gap-2 rounded-[1rem] border border-border bg-card p-4 text-sm font-semibold dark:bg-card">
            <span className={online ? "size-2.5 rounded-full bg-(--lp-ink)" : "size-2.5 rounded-full bg-stone"} aria-hidden="true" />
            {online ? "Customer screen connected" : "Customer screen paired, waiting for it to come online"}
          </p>
        ) : (
          <>
            {screens.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold">Your screens</p>
                <ul className="flex flex-col gap-2">
                  {screens.map((screen) => (
                    <li key={screen.id} className="flex items-center justify-between gap-3 rounded-[1rem] border border-border bg-card p-3 dark:bg-card">
                      <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                        <span className={screen.online ? "size-2.5 shrink-0 rounded-full bg-(--lp-ink)" : "size-2.5 shrink-0 rounded-full bg-stone"} aria-hidden="true" />
                        <span className="truncate">{screen.name}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <Button type="button" variant="forest" disabled={busy || !screen.online} onClick={() => props.onConnect(screen.id)} className="h-10 rounded-full">
                          Connect
                        </Button>
                        {canRemember && (
                          <button type="button" aria-label={`Forget ${screen.name}`} onClick={() => props.onForget(screen.id)} className="grid size-9 place-items-center rounded-full text-(--lp-muted) hover:text-ember">
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button type="button" variant="outline" onClick={props.onOpenHere} disabled={!code} className="h-12 rounded-[1rem]">
              Open on this device
            </Button>

            <div className="flex flex-col items-center gap-2 rounded-[1rem] border border-border bg-(--lp-surface) p-5 text-center dark:bg-muted/20">
              <p className="text-sm text-(--lp-muted)">Or type this code on another screen</p>
              <p className="font-mono text-4xl font-semibold tracking-[0.3em] tabular-nums">{code ?? "······"}</p>
              <p className="text-xs text-(--lp-muted)">Open {displayUrl}. The code stays the same until you end your shift.</p>
            </div>
          </>
        )}

        {paired && canRemember && (
          <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (name.trim()) {
                props.onRemember(name.trim());
                setName("");
              }
            }}
          >
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name to remember this screen" aria-label="Name to remember this screen" className="h-11 min-w-0 flex-1 rounded-[1rem]" />
            <Button type="submit" variant="outline" disabled={busy || !name.trim()} className="h-11 shrink-0 rounded-[1rem]">
              <Check className="size-4" aria-hidden="true" />
              Remember
            </Button>
          </form>
        )}

        {error && (
          <p role="alert" className="text-sm font-semibold text-alert-ink">
            {error}
          </p>
        )}
      </div>
    </SellDialog>
  );
}
