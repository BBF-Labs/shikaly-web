"use client";

import { Building2, MessageSquareText, Minus, Monitor, Plus, Users, Warehouse } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { ISubscriptionAddon } from "@/interface";
import { formatMoney } from "@/lib";

const ICONS = { branches: Building2, devices: Monitor, locations: Warehouse, staff: Users } as const;
const NO_LIMIT_BLURB = "Automate orders and replies on WhatsApp.";
const BLURBS = {
  branches: "Open another retail branch on top of your plan.",
  devices: "Connect one more till or device.",
  locations: "Add a warehouse or stock room.",
  staff: "Add one more team member to your business.",
} as const;

function AddonCard({ addon, canManage, pending, onBuy }: { addon: ISubscriptionAddon; canManage: boolean; pending: boolean; onBuy: (quantity: number) => void }) {
  const [quantity, setQuantity] = useState(1);
  const Icon = addon.limit_key ? ICONS[addon.limit_key] : MessageSquareText;
  const until = addon.active_until ? new Date(addon.active_until).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null;

  return (
    <div className="flex w-[17rem] shrink-0 snap-start flex-col gap-4 rounded-[14px] border-[1.5px] border-border bg-white p-5 sm:w-80 dark:bg-card">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border-[1.5px] border-ink bg-sand shadow-[3px_3px_0_var(--ink)] dark:bg-muted">
          <Icon className="size-5 text-ember" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-bold">{addon.name}</p>
          <p className="text-xs text-stone">{addon.limit_key ? BLURBS[addon.limit_key] : NO_LIMIT_BLURB}</p>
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
      {!addon.purchasable ? (
        <p className="mt-auto rounded-[10px] bg-sand px-3 py-2 text-center text-xs font-bold text-stone dark:bg-muted">Coming soon</p>
      ) : canManage ? (
        <div className="mt-auto flex flex-col gap-3">
          <div className="flex w-full items-center justify-between gap-2 rounded-[12px] border-[1.5px] border-border p-1.5">
            <button type="button" aria-label="One fewer" disabled={quantity <= 1} onClick={() => setQuantity((value) => value - 1)} className="grid size-10 place-items-center rounded-[10px] border-[1.5px] border-border bg-white transition-all hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--ink)] active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-40 dark:bg-card">
              <Minus className="size-4" aria-hidden="true" />
            </button>
            <span className="flex-1 text-center font-display text-xl font-extrabold tabular-nums" aria-live="polite">{quantity}</span>
            <button type="button" aria-label="One more" disabled={quantity >= 10} onClick={() => setQuantity((value) => value + 1)} className="grid size-10 place-items-center rounded-[10px] border-[1.5px] border-border bg-white transition-all hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--ink)] active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-40 dark:bg-card">
              <Plus className="size-4" aria-hidden="true" />
            </button>
          </div>
          <Button type="button" variant="forest" pending={pending} onClick={() => onBuy(quantity)} className="w-full whitespace-normal">
            {addon.owned_quantity > 0 ? "Add" : "Buy"} · {formatMoney(addon.price_minor * quantity, addon.currency)}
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
      <div role="list" aria-label="Add-ons" className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3">
        {addons.map((addon) => (
          <AddonCard key={addon.code} addon={addon} canManage={canManage} pending={pending} onBuy={(quantity) => onBuy(addon.code, quantity)} />
        ))}
      </div>
    </section>
  );
}
