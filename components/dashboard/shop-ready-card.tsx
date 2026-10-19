import { Banknote, Boxes, Check, Package, PackagePlus, ShoppingCart, Smartphone, Store, type LucideIcon } from "lucide-react";

import { Eyebrow } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const UNLOCKED: { label: string; detail: string; icon: LucideIcon }[] = [
  { label: "Cash sales", detail: "Ring up and print receipts", icon: Banknote },
  { label: "MoMo (manual)", detail: "Confirm the payment, then close the sale", icon: Smartphone },
  { label: "Product catalogue", detail: "Prices, variants and barcodes", icon: Package },
  { label: "Inventory tracking", detail: "Stock levels per branch", icon: Boxes },
];

export interface ShopReadyCardProps {
  businessName: string;
  onStartSelling: () => void;
  onAddProduct: () => void;
  className?: string;
}

/** The forest hero: everything a new shop needs to trade is already switched on. */
export function ShopReadyCard({ businessName, onStartSelling, onAddProduct, className }: ShopReadyCardProps) {
  return (
    <section
      aria-labelledby="shop-ready-title"
      className={cn(
        "relative isolate overflow-hidden rounded-[1.75rem] bg-forest p-6 text-white sm:p-8 lg:rounded-[2rem]",
        className,
      )}
    >
      <Store aria-hidden="true" strokeWidth={1.25} className="pointer-events-none absolute -top-6 -right-6 -z-10 size-40 text-forest-raised sm:size-52" />

      <Eyebrow className="text-ember">Unlocked today</Eyebrow>
      <h2
        id="shop-ready-title"
        className="mt-3 font-display text-[1.75rem] leading-[1.08] font-extrabold tracking-tight text-balance sm:text-4xl"
      >
        Your shop is ready
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-forest-muted sm:text-base">
        {businessName} can sell from right now. No paperwork, no waiting for approval: take cash and
        MoMo, build your catalogue and keep count of your stock.
      </p>

      <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {UNLOCKED.map(({ label, detail, icon: Icon }) => (
          <li key={label} className="flex min-w-0 items-center gap-3 rounded-2xl bg-forest-raised px-3.5 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-semibold">{label}</span>
              <span className="truncate text-xs text-forest-muted">{detail}</span>
            </span>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-mint text-mint-ink">
              <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
              <span className="sr-only">Ready</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
        <Button size="default" className="sm:w-auto" icon={<ShoppingCart aria-hidden="true" />} onClick={onStartSelling}>
          Make your first sale
        </Button>
        <Button
          size="default"
          variant="soft"
          className="sm:w-auto"
          icon={<PackagePlus aria-hidden="true" />}
          onClick={onAddProduct}
        >
          Add a product
        </Button>
      </div>
    </section>
  );
}
