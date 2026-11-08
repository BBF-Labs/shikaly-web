"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { cn } from "@/lib/utils";
import type { IEntityOption } from "./entity-combobox";
import { RestockDialog, type ILowStockItem } from "./restock-dialog";

export interface LowStockCardProps {
  items?: ILowStockItem[];
  suppliers?: IEntityOption[];
  onViewInventory?: () => void;
  className?: string;
}

const DEFAULT_LOW_STOCK_ITEMS: ILowStockItem[] = [];

export function LowStockCard({
  items: initialItems = DEFAULT_LOW_STOCK_ITEMS,
  suppliers,
  onViewInventory,
  className,
}: LowStockCardProps) {
  const { has } = useBusinessCapabilities();
  const [items, setItems] = useState<ILowStockItem[]>(initialItems);
  const [activeItem, setActiveItem] = useState<ILowStockItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setItems((prev) => {
      if (prev === initialItems) return prev;
      if (
        prev.length === initialItems.length &&
        prev.every(
          (item, idx) =>
            item.id === initialItems[idx]?.id &&
            item.onHand === initialItems[idx]?.onHand &&
            item.reorderAt === initialItems[idx]?.reorderAt,
        )
      ) {
        return prev;
      }
      return initialItems;
    });
  }, [initialItems]);

  const handleOpenRestock = (item: ILowStockItem) => {
    setActiveItem(item);
    setModalOpen(true);
  };

  const handleRestockSubmit = (itemId: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === itemId ? { ...it, requested: true } : it)),
    );
  };

  return (
    <>
      <section
        aria-labelledby="low-stock-title"
        className={cn(
          "flex min-h-[max(18rem,calc(100dvh-26rem))] flex-1 flex-col rounded-[1.25rem] bg-(--lp-surface) p-5 sm:p-6",
          className,
        )}
      >
        <div className="flex flex-row flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex items-center gap-3">
            <h3 id="low-stock-title" className="text-xl font-semibold tracking-tight">
              Low stock
            </h3>
            <span className="rounded-full bg-(--lp-ember) px-2.5 py-0.5 text-sm font-semibold text-(--lp-ember-ink)">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
          </div>

          {onViewInventory && (
            <Button
              type="button"
              variant="dark"
              onClick={onViewInventory}
              className="h-10 gap-2 px-4 text-sm"
            >
              <span>View inventory</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="overflow-y-auto overflow-x-auto flex-1 min-h-0 overscroll-contain">
            <Table fill={false}>
              <TableHeader>
                <TableRow>
                  <TableHead className="pr-3">Item</TableHead>
                  <TableHead className="px-3">SKU</TableHead>
                  <TableHead className="px-3">On hand</TableHead>
                  <TableHead className="px-3">Reorder at</TableHead>
                  <TableHead className="pl-3 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-12 text-center text-(--lp-muted)"
                    >
                      <div className="sticky left-0 mx-auto flex w-[min(20rem,calc(100vw-8rem))] flex-col items-center justify-center text-center whitespace-normal">
                        <div className="mb-4 grid size-16 shrink-0 place-items-center rounded-full bg-(--lp-mint) text-(--lp-mint-ink)">
                          <Package className="size-7" aria-hidden="true" />
                        </div>
                        <h4 className="text-xl font-semibold">
                          No low stock items
                        </h4>
                        <p className="mt-1 max-w-sm text-base text-(--lp-muted)">
                          All products in this branch are currently above their minimum reorder thresholds.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id} className="hover:bg-(--lp-surface) transition-colors">
                      <TableCell className="py-3 pr-3 font-medium text-foreground">
                        {item.name}
                        {item.isFefo && has("batch_expiry") && (
                          <Badge
                            variant="secondary"
                            className="ml-1.5 text-[0.625rem] font-semibold"
                          >
                            FEFO
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="py-3 px-3 font-mono text-xs text-(--lp-muted)">
                        {item.sku}
                      </TableCell>
                      <TableCell className="py-3 px-3 font-semibold text-destructive tabular-nums">
                        {item.onHand}
                      </TableCell>
                      <TableCell className="py-3 px-3 text-(--lp-muted) tabular-nums">
                        {item.reorderAt}
                      </TableCell>
                      <TableCell className="py-3 pl-3 text-right">
                        {item.requested ? (
                          <Badge
                            variant="success"
                            className="inline-flex items-center gap-1 text-xs font-semibold py-1 px-2.5"
                          >
                            <Check className="size-3.5" aria-hidden="true" />
                            Requested
                          </Badge>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenRestock(item)}
                            className="h-10 px-4 text-base font-medium"
                          >
                            Create restock request
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      <RestockDialog
        item={activeItem}
        open={modalOpen}
        onOpenChange={setModalOpen}
        suppliers={suppliers}
        onSubmit={handleRestockSubmit}
      />
    </>
  );
}

