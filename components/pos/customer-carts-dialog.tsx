"use client";

import { ShoppingBasket } from "lucide-react";

import { QrCode } from "@/components/display/qr-code";
import { Button } from "@/components/ui/button";
import type { ICustomerCart } from "@/interface";
import { formatMoney } from "@/lib";

import { SellDialog } from "./sell-dialog";

export interface CustomerCartsDialogProps {
  open: boolean;
  carts: ICustomerCart[];
  busy: boolean;
  shopUrl: string | null;
  onLoad: (cart: ICustomerCart) => void;
  onDismiss: (cart: ICustomerCart) => void;
  onClose: () => void;
}

function minutesAgo(iso: string | null): string {
  if (!iso) return "";
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return minutes < 1 ? "just now" : `${minutes} min ago`;
}

export function CustomerCartsDialog({ open, carts, busy, shopUrl, onLoad, onDismiss, onClose }: CustomerCartsDialogProps) {
  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title="Customer carts"
      description="Carts customers built on their phones. Load one to start the sale."
      icon={<ShoppingBasket className="text-ember" aria-hidden="true" />}
      size="lg"
      footer={
        <Button type="button" variant="outline" onClick={onClose} className="h-12 rounded-[12px]">
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        {carts.length === 0 ? (
          <p className="rounded-[12px] border-[1.5px] border-dashed border-border p-6 text-center text-sm text-stone">No customer carts right now. New ones show up here by themselves.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {carts.map((cart) => (
              <li key={cart.id} className="flex flex-col gap-3 rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-2xl font-extrabold tracking-wider">{cart.pickup_code}</p>
                  <p className="font-display text-xl font-extrabold tabular-nums">{formatMoney(cart.total_minor, cart.currency)}</p>
                </div>
                <p className="line-clamp-2 text-sm text-stone">
                  {cart.lines.map((line) => `${line.quantity}× ${line.name}`).join(", ")}
                </p>
                <p className="text-xs text-stone">
                  {minutesAgo(cart.created_at)}
                  {cart.customer_phone ? ` · ${cart.customer_phone}` : ""}
                  {cart.note ? ` · “${cart.note}”` : ""}
                </p>
                <div className="flex gap-2">
                  <Button type="button" variant="forest" disabled={busy} onClick={() => onLoad(cart)} className="h-11 flex-1 rounded-[12px]">
                    Load into sale
                  </Button>
                  <Button type="button" variant="outline" disabled={busy} onClick={() => onDismiss(cart)} className="h-11 rounded-[12px]">
                    Dismiss
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {shopUrl && (
          <div className="flex flex-col items-center gap-3 rounded-[12px] bg-sand/50 p-5 text-center dark:bg-muted/20">
            <QrCode value={shopUrl} label="Scan to open the shop" size={160} />
            <div>
              <p className="text-sm font-bold">Let customers build their own cart</p>
              <p className="break-all text-xs text-stone">{shopUrl}</p>
            </div>
          </div>
        )}
      </div>
    </SellDialog>
  );
}
