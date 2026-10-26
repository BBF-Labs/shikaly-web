import { Barcode, PackagePlus, ShoppingCart, Truck, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type TQuickActionId = "new_sale" | "add_product" | "receive_stock" | "print_labels";

const ACTIONS: { id: TQuickActionId; label: string; detail: string; icon: LucideIcon; tone: string }[] = [
  { id: "new_sale", label: "New sale", detail: "Open the till", icon: ShoppingCart, tone: "bg-(--lp-ember) text-(--lp-ember-ink)" },
  { id: "add_product", label: "Add product", detail: "Name, price, barcode", icon: PackagePlus, tone: "bg-(--lp-mint) text-(--lp-mint-ink)" },
  { id: "receive_stock", label: "Receive stock", detail: "Log a supplier delivery", icon: Truck, tone: "bg-(--lp-green) text-(--lp-green-ink)" },
  { id: "print_labels", label: "Print barcode labels", detail: "For items without one", icon: Barcode, tone: "bg-(--lp-black) text-(--lp-black-ink)" },
];

export interface QuickActionsProps {
  onAction: (id: TQuickActionId) => void;
  className?: string;
}

/** The four everyday shortcuts, as cards. */
export function QuickActions({ onAction, className }: QuickActionsProps) {
  return (
    <section aria-labelledby="quick-actions-title" className={className}>
      <h2 id="quick-actions-title" className="text-xl font-semibold tracking-tight sm:text-2xl">
        Quick actions
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-2 xl:grid-cols-4">
        {ACTIONS.map(({ id, label, detail, icon: Icon, tone }) => (
          <li key={id} className="flex">
            <button
              type="button"
              onClick={() => onAction(id)}
              className={cn(
                "lp-btn flex min-h-28 w-full flex-col justify-between rounded-[1.25rem] p-5 text-left outline-none hover:brightness-105 focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
                tone,
              )}
            >
              <Icon className="size-6" aria-hidden="true" />
              <span className="flex flex-col">
                <span className="text-base font-semibold">{label}</span>
                <span className="text-sm opacity-80">{detail}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
