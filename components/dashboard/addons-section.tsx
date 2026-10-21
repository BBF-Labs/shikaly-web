"use client";

import { Building2, Minus, Monitor, Plus, Warehouse } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { ISubscriptionAddon } from "@/interface";
import { formatMoney } from "@/lib";

const ICONS = { branches: Building2, devices: Monitor, locations: Warehouse } as const;
const BLURBS = {
  branches: "Open another retail branch on top of your plan.",
  devices: "Connect one more till or device.",
  locations: "Add a warehouse or stock room.",
} as const;

function AddonCard({ addon, canManage, pending, onBuy }: { addon: ISubscriptionAddon; canManage: boolean; pending: boolean; onBuy: (quantity: number) => void }) {
  const [quantity, setQuantity] = useState(1);
  const Icon = ICONS[addon.limit_key];
  const until = addon.active_until ? new Date(addon.active_until).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null;

  return (
    <div className="flex flex-col gap-4 rounded-[14px] border-[1.5px] border-border bg-white p-5 dark:bg-card">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[1.5px] border-ink bg-sand shadow-[3px_3px_0_var(--ink)] dark:bg-muted">
          <Icon className="size-5 text-ember" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-bold">{addon.name}</p>
          <p className="text-xs text-stone">{BLURBS[addon.limit_key]}</p>
        </div>
      </div>
      <p className="font-display text-2xl font-extrabold tabular-nums">
        {formatMoney(addon.price_minor, addon.currency)}
        <span className="text-sm font-semibold text-stone"> / month each</span>
      </p>
      {addon.owned_quantity > 0 && (
        <p className="rounded-[10px] bg-mint px-3 py-1.5 text-xs font-bold text-mint-ink">
          You have {addon.owned_quantity}
          {until ? ` · active until ${until}` : ""}
        </p>
      )}
      {canManage ? (
        <div className="mt-auto flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border-[1.5px] border-border p-1">
            <button type="button" aria-label="One fewer" disabled={quantity <= 1} onClick={() => setQuantity((value) => value - 1)} className="grid size-8 place-items-center rounded-full hover:bg-sand disabled:opacity-40">
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="min-w-6 text-center text-sm font-extrabold tabular-nums">{quantity}</span>
            <button type="button" aria-label="One more" disabled={quantity >= 10} onClick={() => setQuantity((value) => value + 1)} className="grid size-8 place-items-center rounded-full hover:bg-sand disabled:opacity-40">
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
          <Button type="button" variant="forest" pending={pending} onClick={() => onBuy(quantity)} className="flex-1">
            {addon.owned_quantity > 0 ? "Add more" : "Buy"} · {formatMoney(addon.price_minor * quantity, addon.currency)}
          </Button>
        </div>
      ) : (
        <p className="mt-auto text-xs text-stone">Only people who manage billing can buy add-ons.</p>
      )}
    </div>
  );
}

export function AddonsSection({ addons, canManage, pending, onBuy }: { addons: ISubscriptionAddon[]; canManage: boolean; pending: boolean; onBuy: (code: string, quantity: number) => void }) {
  if (addons.length === 0) return null;

  return (
    <section id="addons">
      <div className="mb-6">
        <h3 className="font-heading text-xl font-extrabold text-charcoal dark:text-foreground">Add-ons</h3>
        <p className="mt-0.5 text-xs text-stone dark:text-muted-foreground">Need more than your plan includes? Add extra branches, devices or warehouses for a month at a time.</p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {addons.map((addon) => (
          <AddonCard key={addon.code} addon={addon} canManage={canManage} pending={pending} onBuy={(quantity) => onBuy(addon.code, quantity)} />
        ))}
      </div>
    </section>
  );
}
