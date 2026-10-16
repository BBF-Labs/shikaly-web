"use client";

import {
  CheckCircle2,
  Layers,
  Package,
  Plus,
  Printer,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import type { TMembershipRole } from "@/interface";
import { ROUTES } from "@/lib";
import { cn, formatGHS } from "@/lib/utils";

export type TInventoryTab = "items" | "batches" | "count";

export interface IInventoryItem {
  id: string;
  name: string;
  barcode: string;
  priceMinor: number;
  onHand: number;
  minThreshold: number;
  category?: string;
}

export interface IBatchRecord {
  id: string;
  itemName: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  status: "expired" | "expiring_soon" | "sell_first";
}

export interface IStockCountRow {
  id: string;
  itemName: string;
  systemCount: number;
  counted: number;
}

export interface InventoryViewProps {
  role?: TMembershipRole;
  initialTab?: TInventoryTab;
  onAddProduct?: () => void;
  onReceiveStock?: () => void;
  onAdjustStock?: () => void;
  onSubmitCount?: (counts: { id: string; counted: number; variance: number }[]) => void;
}

const DEFAULT_ITEMS: IInventoryItem[] = [
  { id: "1", name: "Paracetamol 500mg (100s)", barcode: "6034000123457", priceMinor: 850, onHand: 6, minThreshold: 24, category: "Pain relief" },
  { id: "2", name: "Panadol Extra", barcode: "5012345678900", priceMinor: 1950, onHand: 48, minThreshold: 20, category: "Pain relief" },
  { id: "3", name: "Amoxicillin 250mg caps", barcode: "6034000987654", priceMinor: 2400, onHand: 3, minThreshold: 20, category: "Antibiotics" },
  { id: "4", name: "Vitamin C 1000mg", barcode: "8901234567893", priceMinor: 3500, onHand: 9, minThreshold: 15, category: "Supplements" },
  { id: "5", name: "ORS sachets", barcode: "2000000000121", priceMinor: 350, onHand: 4, minThreshold: 12, category: "First Aid" },
  { id: "6", name: "Hand sanitizer 250ml", barcode: "6034000555123", priceMinor: 1800, onHand: 36, minThreshold: 10, category: "Personal Care" },
  { id: "7", name: "Nivea Body Lotion 400ml", barcode: "4005808123456", priceMinor: 6200, onHand: 2, minThreshold: 6, category: "Skincare" },
];

const DEFAULT_BATCHES: IBatchRecord[] = [
  { id: "b1", itemName: "Cough syrup 100ml", batchNumber: "B221", expiryDate: "02 Oct 2026", quantity: 4, status: "expired" },
  { id: "b2", itemName: "Cough syrup 100ml", batchNumber: "B240", expiryDate: "18 Jan 2027", quantity: 22, status: "sell_first" },
  { id: "b3", itemName: "Amoxicillin 250mg", batchNumber: "AX09", expiryDate: "30 Nov 2026", quantity: 3, status: "expiring_soon" },
  { id: "b4", itemName: "Paracetamol 500mg", batchNumber: "P771", expiryDate: "04 Jun 2028", quantity: 6, status: "sell_first" },
];

const INITIAL_STOCKTAKE: IStockCountRow[] = [
  { id: "c1", itemName: "Paracetamol 500mg (100s)", systemCount: 6, counted: 6 },
  { id: "c2", itemName: "Panadol Extra", systemCount: 48, counted: 48 },
  { id: "c3", itemName: "Amoxicillin 250mg caps", systemCount: 3, counted: 3 },
  { id: "c4", itemName: "Vitamin C 1000mg", systemCount: 9, counted: 9 },
];

export function InventoryView({
  role = "owner",
  initialTab = "items",
  onSubmitCount,
}: InventoryViewProps) {
  const [activeTab, setActiveTab] = useState<TInventoryTab>(initialTab);
  const [items] = useState<IInventoryItem[]>(DEFAULT_ITEMS);
  const [batches] = useState<IBatchRecord[]>(DEFAULT_BATCHES);
  const [stockCounts, setStockCounts] = useState<IStockCountRow[]>(INITIAL_STOCKTAKE);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Modals
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [receiveStockOpen, setReceiveStockOpen] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleCountChange = (id: string, value: number) => {
    setStockCounts((prev) =>
      prev.map((row) => (row.id === id ? { ...row, counted: isNaN(value) ? 0 : value } : row)),
    );
  };

  const handleSubmitCount = () => {
    const payload = stockCounts.map((row) => ({
      id: row.id,
      counted: row.counted,
      variance: row.counted - row.systemCount,
    }));
    showToast("Stock count submitted for manager approval");
    onSubmitCount?.(payload);
  };

  const filteredItems = items.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.barcode.toLowerCase().includes(q) ||
      (item.category && item.category.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Toast message popup */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="size-4 text-mint" aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Bar with Segmented Tabs and Role Actions */}
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <div className="seg" id="tabs">
          <button
            type="button"
            onClick={() => setActiveTab("items")}
            className={cn(activeTab === "items" && "on")}
          >
            Items
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("batches")}
            className={cn(activeTab === "batches" && "on")}
          >
            Batches &amp; expiry
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("count")}
            className={cn(activeTab === "count" && "on")}
          >
            Stock count
          </button>
        </div>

        {/* Role-based actions matching reference UI (§21.8) */}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {role === "owner" && (
            <>
              <button
                type="button"
                onClick={() => setAddProductOpen(true)}
                className="btn btn-sm btn-primary"
              >
                <Plus className="size-3.5" />
                <span>Add product</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiveStockOpen(true)}
                className="btn btn-sm btn-ghost"
              >
                Receive stock
              </button>
              <button
                type="button"
                onClick={() => showToast("Stock transfer initiated")}
                className="btn btn-sm btn-ghost"
              >
                Transfer
              </button>
            </>
          )}

          {role === "manager" && (
            <>
              <button
                type="button"
                onClick={() => showToast("Stock adjustment dialog opened")}
                className="btn btn-sm btn-primary"
              >
                Adjust stock
              </button>
              <button
                type="button"
                onClick={() => setReceiveStockOpen(true)}
                className="btn btn-sm btn-ghost"
              >
                Receive stock
              </button>
            </>
          )}

          {role === "cashier" && (
            <button
              type="button"
              onClick={() => setReceiveStockOpen(true)}
              className="btn btn-sm btn-ghost"
            >
              Receive stock
            </button>
          )}

          <Link
            href={ROUTES.LABELS}
            className="btn btn-sm btn-ghost"
          >
            <Printer className="size-3.5" />
            <span>Print labels</span>
          </Link>
        </div>
      </div>

      {/* Cashier view-only notice if cashier */}
      {role === "cashier" && (
        <div className="card p-3 text-sm" style={{ background: "var(--bg-2)" }}>
          <span className="font-semibold text-ink">View only:</span> Stock clerks can receive stock and print labels; adjustments require a manager.
        </div>
      )}

      {/* TAB 1: ITEMS */}
      {activeTab === "items" && (
        <div className="flex flex-col gap-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-charcoal-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items, barcodes, or category..."
              className="w-full rounded-full border border-charcoal/10 bg-white py-2 pr-4 pl-9 text-sm text-charcoal placeholder:text-charcoal-muted/70 outline-none focus:border-ember focus:ring-4 focus:ring-ember/20"
            />
          </div>

          <section className="card overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Barcode</th>
                  <th scope="col">Price</th>
                  <th scope="col">On hand</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isLow = item.onHand < item.minThreshold;
                  const isInternal = item.barcode.startsWith("2000");
                  return (
                    <tr key={item.id}>
                      <td className="font-medium text-ink">{item.name}</td>
                      <td className="mono text-xs text-muted">
                        {item.barcode}
                        {isInternal && (
                          <span className="chip chip-neutral ml-1.5">
                            Internal
                          </span>
                        )}
                      </td>
                      <td className="font-medium">{formatGHS(item.priceMinor)}</td>
                      <td className="font-bold">{item.onHand}</td>
                      <td>
                        <span
                          className={cn(
                            "chip",
                            isLow ? "chip-danger" : "chip-ok",
                          )}
                        >
                          {isLow ? "Low" : "OK"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {/* TAB 2: BATCHES & EXPIRY */}
      {activeTab === "batches" && (
        <div className="flex flex-col gap-4">
          <div className="card p-4" style={{ background: "var(--bg-2)" }}>
            <h3 className="text-sm font-bold text-ink">FEFO (First-Expired, First-Out) Tracking</h3>
            <p className="mt-1 text-xs text-muted">
              Batches closest to expiry are prioritized automatically at POS checkout. Expired batches are blocked from sale without manager override.
            </p>
          </div>

          <section className="card overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Item</th>
                  <th scope="col">Batch</th>
                  <th scope="col">Expiry</th>
                  <th scope="col">Qty</th>
                  <th scope="col">FEFO order</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch.id}>
                    <td className="font-medium text-ink">{batch.itemName}</td>
                    <td className="mono text-xs font-bold text-muted">
                      {batch.batchNumber}
                    </td>
                    <td
                      style={{
                        color:
                          batch.status === "expired"
                            ? "var(--danger)"
                            : batch.status === "expiring_soon"
                              ? "var(--warn)"
                              : undefined,
                        fontWeight: batch.status === "expired" ? 700 : 500,
                      }}
                    >
                      {batch.expiryDate}
                    </td>
                    <td className="font-bold">{batch.quantity}</td>
                    <td>
                      <span
                        className={cn(
                          "chip",
                          batch.status === "expired" && "chip-danger",
                          batch.status === "expiring_soon" && "chip-warn",
                          batch.status === "sell_first" && "chip-ok",
                        )}
                      >
                        {batch.status === "expired" && "Expired · blocked"}
                        {batch.status === "expiring_soon" && "Expiring soon"}
                        {batch.status === "sell_first" && "Sell first"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {/* TAB 3: STOCK COUNT */}
      {activeTab === "count" && (
        <section className="card p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <h3 className="font-heading text-lg font-bold text-ink">
                Stocktake · Shelf A (Pain relief)
              </h3>
              <p className="text-xs text-muted">
                Enter physical counts. Variances post as inventory adjustments after approval.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSubmitCount}
              className="btn btn-primary"
            >
              Submit count
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="tbl">
              <thead className="border-b border-charcoal/10 bg-sand/30 text-xs font-semibold text-charcoal-muted uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Item
                  </th>
                  <th scope="col" className="px-4 py-3">
                    System
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Counted
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Variance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/5">
                {stockCounts.map((row) => {
                  const variance = row.counted - row.systemCount;
                  return (
                    <tr key={row.id}>
                      <td className="px-4 py-3 font-medium text-charcoal">{row.itemName}</td>
                      <td className="px-4 py-3 font-semibold text-charcoal-muted">{row.systemCount}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          value={row.counted}
                          onChange={(e) => handleCountChange(row.id, parseInt(e.target.value, 10))}
                          className="w-24 rounded-lg border border-charcoal/20 px-3 py-1 text-sm font-semibold outline-none focus:border-ember focus:ring-2 focus:ring-ember/20"
                        />
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3 font-bold",
                          variance !== 0 ? "text-ember" : "text-charcoal-muted",
                        )}
                      >
                        {variance > 0 ? `+${variance}` : variance}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add Product Modal */}
      {addProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div className="flex items-center gap-2">
                <Package className="size-5 text-forest" />
                <h3 className="font-display text-lg font-bold">Add New Product</h3>
              </div>
              <button
                type="button"
                onClick={() => setAddProductOpen(false)}
                className="pressable inline-flex size-8 items-center justify-center rounded-full hover:bg-sand"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-semibold">
              <div className="sm:col-span-2">
                <label className="text-charcoal">Product Name</label>
                <input
                  type="text"
                  placeholder="e.g. Paracetamol 500mg (100s)"
                  className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="text-charcoal">Barcode / SKU</label>
                <input
                  type="text"
                  placeholder="e.g. 6034000123457"
                  className="mt-1 w-full font-mono rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="text-charcoal">Category</label>
                <select className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest">
                  <option>Pain relief</option>
                  <option>Antibiotics</option>
                  <option>Supplements</option>
                  <option>First Aid</option>
                </select>
              </div>
              <div>
                <label className="text-charcoal">Selling Price (GHS)</label>
                <input
                  type="text"
                  placeholder="0.00"
                  className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="text-charcoal">Initial Stock</label>
                <input
                  type="number"
                  placeholder="0"
                  className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddProductOpen(false)}
                className="rounded-full border border-charcoal/10 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-sand"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddProductOpen(false);
                  showToast("Product saved successfully");
                }}
                className="rounded-full bg-forest px-4 py-2 text-xs font-bold text-white hover:bg-forest/90"
              >
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receive Stock Modal */}
      {receiveStockOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div className="flex items-center gap-2">
                <Layers className="size-5 text-forest" />
                <h3 className="font-display text-lg font-bold">Receive Stock Delivery</h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiveStockOpen(false)}
                className="pressable inline-flex size-8 items-center justify-center rounded-full hover:bg-sand"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs font-semibold">
              <div className="sm:col-span-2">
                <label className="text-charcoal">Supplier / Wholesaler</label>
                <input
                  type="text"
                  placeholder="e.g. Ernest Chemist Wholesale"
                  className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="text-charcoal">Invoice / PO Number</label>
                <input
                  type="text"
                  placeholder="INV-8812"
                  className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="text-charcoal">Batch Number</label>
                <input
                  type="text"
                  placeholder="B-2026-X"
                  className="mt-1 w-full font-mono rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="text-charcoal">Expiry Date</label>
                <input
                  type="date"
                  className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="text-charcoal">Quantity Received</label>
                <input
                  type="number"
                  placeholder="50"
                  className="mt-1 w-full rounded-xl border border-charcoal/15 p-2.5 text-sm font-normal outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReceiveStockOpen(false)}
                className="rounded-full border border-charcoal/10 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-sand"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceiveStockOpen(false);
                  showToast("Stock received and updated into inventory");
                }}
                className="rounded-full bg-forest px-4 py-2 text-xs font-bold text-white hover:bg-forest/90"
              >
                Record Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
