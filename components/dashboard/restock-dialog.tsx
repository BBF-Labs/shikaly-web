"use client";

import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { IEntityOption } from "./entity-combobox";
import { SupplierCombobox } from "./supplier-combobox";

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
  suppliers?: IEntityOption[];
  onSubmit: (itemId: string, quantity: number, supplier: IRestockSupplier | null, note: string) => void;
}

export interface IRestockSupplier {
  id?: string;
  name: string;
}

export function RestockDialog({
  item,
  open,
  onOpenChange,
  suppliers,
  onSubmit,
}: RestockDialogProps) {
  const [quantity, setQuantity] = useState<number>(item ? item.reorderAt * 2 : 20);
  const [supplier, setSupplier] = useState<string>("");
  const [supplierId, setSupplierId] = useState<string | undefined>(undefined);
  const [note, setNote] = useState<string>("");

  if (!item) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const supplierName = supplier.trim();
    onSubmit(item.id, quantity, supplierName ? { id: supplierId, name: supplierName } : null, note);
    toast.success(`Restock request sent for ${item.name}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-(--lp-ink,var(--ink))">
            Create restock request
          </DialogTitle>
          <DialogDescription className="text-sm text-(--lp-muted,var(--muted))">
            {item.name} · <b className="text-red-600 font-semibold">{item.onHand}</b> on hand (reorder at {item.reorderAt})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="restock-qty" className="block text-sm font-semibold text-(--lp-ink,var(--ink)) mb-1.5">
                Quantity
              </label>
              <Input
                id="restock-qty"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value) || 1)}
                required
              />
            </div>

            <div>
              <label htmlFor="restock-supplier" className="block text-sm font-semibold text-(--lp-ink,var(--ink)) mb-1.5">
                Supplier
              </label>
              <SupplierCombobox
                id="restock-supplier"
                size="default"
                value={supplier}
                suppliers={suppliers}
                onChange={(name, id) => {
                  setSupplier(name);
                  setSupplierId(id);
                }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="restock-note" className="block text-sm font-semibold text-(--lp-ink,var(--ink)) mb-1.5">
              Note (optional)
            </label>
            <Input
              id="restock-note"
              type="text"
              placeholder="e.g. Urgent morning delivery"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <DialogFooter className="gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="dark"
              size="sm"
            >
              Send request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

