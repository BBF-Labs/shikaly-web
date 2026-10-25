"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { RestockDialog, type ILowStockItem } from "./restock-dialog";

export interface LowStockCardProps {
  items?: ILowStockItem[];
  onViewInventory?: () => void;
  className?: string;
}

const DEFAULT_LOW_STOCK_ITEMS: ILowStockItem[] = [];

export function LowStockCard({
  items: initialItems = DEFAULT_LOW_STOCK_ITEMS,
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
      <Card
        aria-labelledby="low-stock-title"
        className={cn(
          "flex flex-col flex-1 min-h-[max(18rem,calc(100dvh-26rem))]",
          className,
        )}
      >
        <CardHeader className="flex flex-row items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-2">
            <CardTitle id="low-stock-title" className="font-heading text-base font-bold">
              Low stock
            </CardTitle>
            <Badge variant="destructive" className="font-bold text-xs">
              {items.length} items
            </Badge>
          </div>

          {onViewInventory && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onViewInventory}
              className="gap-1.5"
            >
              <span>View inventory</span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </CardHeader>

        <CardContent className="flex-1 min-h-0 flex flex-col p-5 pt-0">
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
                      className="py-12 text-center text-stone dark:text-muted-foreground"
                    >
                      <div className="flex flex-col items-center justify-center text-center">
                        <div className="mb-3 grid size-14 shrink-0 aspect-square place-items-center rounded-[12px] bg-forest text-mint shadow-[3px_3px_0_var(--color-ember)] [&_svg]:size-6 [&_svg]:aspect-square [&_svg]:shrink-0">
                          <Package className="size-6 text-mint" aria-hidden="true" />
                        </div>
                        <h4 className="mt-1 mb-1 font-heading text-base font-bold tracking-tight text-foreground">
                          No low stock items
                        </h4>
                        <p className="max-w-sm text-xs text-muted-foreground">
                          All products in this branch are currently above their minimum reorder thresholds.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.id} className="hover:bg-muted/40 transition-colors">
                      <TableCell className="py-3 pr-3 font-medium text-foreground">
                        {item.name}
                        {item.isFefo && has("batch_expiry") && (
                          <Badge
                            variant="secondary"
                            className="ml-1.5 text-[0.625rem] font-bold"
                          >
                            FEFO
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="py-3 px-3 font-mono text-xs text-muted-foreground">
                        {item.sku}
                      </TableCell>
                      <TableCell className="py-3 px-3 font-bold text-destructive tabular-nums">
                        {item.onHand}
                      </TableCell>
                      <TableCell className="py-3 px-3 text-muted-foreground tabular-nums">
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
                            size="sm"
                            onClick={() => handleOpenRestock(item)}
                            className="text-xs h-7 px-2.5 font-medium"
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
        </CardContent>
      </Card>

      <RestockDialog
        item={activeItem}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSubmit={handleRestockSubmit}
      />
    </>
  );
}

