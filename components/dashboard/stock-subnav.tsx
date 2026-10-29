import { ArrowLeftRight, Boxes, MapPin, Tag, Truck } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/lib";
import { cn } from "@/lib/utils";

const LINKS = [
  { id: "catalogue", label: "Products", href: ROUTES.INVENTORY, icon: Boxes },
  { id: "locations", label: "Locations", href: ROUTES.INVENTORY_LOCATIONS, icon: MapPin },
  { id: "transfers", label: "Transfers", href: ROUTES.INVENTORY_TRANSFERS, icon: ArrowLeftRight },
  { id: "suppliers", label: "Suppliers", href: ROUTES.INVENTORY_SUPPLIERS, icon: Truck },
  { id: "labels", label: "Barcode labels", href: ROUTES.LABELS, icon: Tag },
] as const;

export interface StockSubnavProps {
  active: (typeof LINKS)[number]["id"];
}

export function StockSubnav({ active }: StockSubnavProps) {
  return (
    <nav aria-label="Stock" className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
      {LINKS.map(({ id, label, href, icon: Icon }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === active ? "page" : undefined}
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium outline-none transition-[background-color,transform] duration-150 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30",
            id === active ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
