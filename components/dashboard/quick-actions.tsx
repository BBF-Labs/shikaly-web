import { Barcode, PackagePlus, ShoppingCart, Truck, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type TQuickActionId = "new_sale" | "add_product" | "receive_stock" | "print_labels";

const ACTIONS: { id: TQuickActionId; label: string; detail: string; icon: LucideIcon; tone: string }[] = [
  { id: "new_sale", label: "New sale", detail: "Open the till", icon: ShoppingCart, tone: "bg-ember text-white" },
  { id: "add_product", label: "Add product", detail: "Name, price, barcode", icon: PackagePlus, tone: "bg-mint text-mint-ink" },
  { id: "receive_stock", label: "Receive stock", detail: "Log a supplier delivery", icon: Truck, tone: "bg-ember-soft text-ember" },
  { id: "print_labels", label: "Print barcode labels", detail: "For items without one", icon: Barcode, tone: "bg-sand text-charcoal" },
];

export interface QuickActionsProps {
  onAction: (id: TQuickActionId) => void;
  className?: string;
}

/** The four everyday shortcuts, as cards. */
export function QuickActions({ onAction, className }: QuickActionsProps) {
  return (
    <section aria-labelledby="quick-actions-title" className={className}>
      <h2 id="quick-actions-title" className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">
        Quick actions
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {ACTIONS.map(({ id, label, detail, icon: Icon, tone }) => (
          <li key={id} className="flex">
            <button
              type="button"
              onClick={() => onAction(id)}
              className="pressable flex w-full flex-col items-start gap-3 rounded-[1.5rem] bg-white p-4 text-left shadow-[0_1px_2px_rgb(29_30_27/0.04)] outline-none hover:shadow-[0_6px_20px_rgb(29_30_27/0.08)] focus-visible:ring-4 focus-visible:ring-ember/25 sm:p-5"
            >
              <span className={cn("flex size-10 items-center justify-center rounded-full", tone)}>
                <Icon className="size-[1.125rem]" aria-hidden="true" />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-charcoal sm:text-[0.9375rem]">{label}</span>
                <span className="text-xs text-stone">{detail}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
