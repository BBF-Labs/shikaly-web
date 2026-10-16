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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold text-ink">
            Create restock request
          </DialogTitle>
          <DialogDescription className="text-sm text-muted">
            {item.name} · <b className="text-red-600 font-bold">{item.onHand}</b> on hand (reorder at {item.reorderAt})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="restock-qty" className="block text-xs font-bold text-ink mb-1.5">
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
              <label htmlFor="restock-supplier" className="block text-xs font-bold text-ink mb-1.5">
                Supplier
              </label>
              <Select
                value={supplier}
                onValueChange={(val) => val && setSupplier(val as string)}
              >
                <SelectTrigger id="restock-supplier" size="default">
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  {SUPPLIERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label htmlFor="restock-note" className="block text-xs font-bold text-ink mb-1.5">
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

          <DialogFooter className="mt-4 gap-2 sm:justify-end">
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
              variant="forest"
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

