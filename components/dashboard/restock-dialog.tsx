"use client";

import { useState } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ILowStockItem {
  id: string;
  name: string;
  sku: string;
  onHand: number;
  reorderAt: number;
  isFefo: boolean;
  requested?: boolean;
}

export interface RestockDialogProps {
  item: ILowStockItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (itemId: string, quantity: number, supplier: string, note: string) => void;
}

const SUPPLIERS = [
  "Ernest Chemists Ltd",
  "Tobinco Pharmaceuticals",
  "Kinapharma Ghana",
  "Unichem Ghana",
];

export function RestockDialog({
  item,
  open,
  onOpenChange,
  onSubmit,
}: RestockDialogProps) {
  const [quantity, setQuantity] = useState<number>(item ? item.reorderAt * 2 : 20);
  const [supplier, setSupplier] = useState<string>(SUPPLIERS[0]);
  const [note, setNote] = useState<string>("");

  if (!item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(item.id, quantity, supplier, note);
    toast.success(`Restock request sent for ${item.name}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md border-2 border-charcoal bg-white shadow-[6px_6px_0_var(--color-charcoal,#10251b)] rounded-[1.25rem]">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-charcoal">
            Create restock request
          </DialogTitle>
          <DialogDescription className="text-sm text-stone">
            {item.name} · <b className="text-red-600 font-bold">{item.onHand}</b> on hand (reorder at {item.reorderAt})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="restock-qty" className="block text-xs font-bold text-charcoal mb-1.5">
                Quantity
              </label>
              <input
                id="restock-qty"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                className="w-full rounded-xl border-1.5 border-stone/30 bg-white px-3 py-2 text-sm text-charcoal outline-none transition focus:border-charcoal focus:shadow-[2px_2px_0_var(--color-charcoal,#10251b)]"
                required
              />
            </div>

            <div>
              <label htmlFor="restock-supplier" className="block text-xs font-bold text-charcoal mb-1.5">
                Supplier
              </label>
              <select
                id="restock-supplier"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                className="w-full rounded-xl border-1.5 border-stone/30 bg-white px-3 py-2 text-sm text-charcoal outline-none transition focus:border-charcoal focus:shadow-[2px_2px_0_var(--color-charcoal,#10251b)]"
              >
                {SUPPLIERS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="restock-note" className="block text-xs font-bold text-charcoal mb-1.5">
              Note (optional)
            </label>
            <input
              id="restock-note"
              type="text"
              placeholder="e.g. Urgent morning delivery"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border-1.5 border-stone/30 bg-white px-3 py-2 text-sm text-charcoal outline-none transition focus:border-charcoal focus:shadow-[2px_2px_0_var(--color-charcoal,#10251b)]"
            />
          </div>

          <DialogFooter className="mt-4 gap-2 sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-xl border border-stone/30 px-4 py-2 text-sm font-semibold text-charcoal hover:bg-sand"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl border-1.5 border-charcoal bg-forest px-4 py-2 text-sm font-bold text-white shadow-[2px_2px_0_var(--color-charcoal,#10251b)] hover:translate-x-[-1px] hover:translate-y-[-1px]"
            >
              Send request
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
