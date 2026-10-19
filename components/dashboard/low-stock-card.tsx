"use client";
 
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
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
      <section
        aria-labelledby="low-stock-title"
        className={cn(
          "flex flex-col rounded-[1.25rem] border border-stone/20 bg-white p-5 shadow-[0_1px_2px_rgb(29_30_27/0.04)]",
          className,
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <h3 id="low-stock-title" className="font-display text-lg font-bold text-charcoal">
              Low stock
            </h3>
            <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700">
              {items.length} items
            </span>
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-stone/15 text-[0.6875rem] font-bold tracking-wider text-stone uppercase">
                <th scope="col" className="pb-3 pr-3">Item</th>
                <th scope="col" className="pb-3 px-3">SKU</th>
                <th scope="col" className="pb-3 px-3">On hand</th>
                <th scope="col" className="pb-3 px-3">Reorder at</th>
                <th scope="col" className="pb-3 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone/10">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-xs text-stone italic">
                    No items currently running low on stock.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-sand/40">
                    <td className="py-3 pr-3 font-medium text-charcoal">
                      {item.name}
                      {item.isFefo && has("batch_expiry") && (
                        <span className="ml-1.5 inline-flex items-center rounded-md bg-sand px-1.5 py-0.5 text-[0.625rem] font-bold text-stone">
                          FEFO
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-stone">{item.sku}</td>
                    <td className="py-3 px-3 font-bold text-red-600 tabular-nums">{item.onHand}</td>
                    <td className="py-3 px-3 text-stone tabular-nums">{item.reorderAt}</td>
                    <td className="py-3 pl-3 text-right">
                      {item.requested ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-xs font-bold text-mint-ink">
                          <Check className="size-3.5" aria-hidden="true" />
                          Requested
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenRestock(item)}
                          className="rounded-lg border border-stone/30 bg-white px-2.5 py-1 text-xs font-bold text-charcoal hover:bg-sand"
                        >
                          Create restock request
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <RestockDialog
        item={activeItem}
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSubmit={handleRestockSubmit}
      />
    </>
  );
}
