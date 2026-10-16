"use client";

import {
  PauseCircle,
  Play,
  Search,
  Send,
  ShoppingBag,
  X,
} from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { ROUTES } from "@/lib";
import { cn, formatGHS } from "@/lib/utils";

export type TSalesFilterMethod = "all" | "Cash" | "MoMo" | "Card" | "Voided";

export interface ISaleRecord {
  id: string;
  receiptNumber: string;
  time: string;
  cashier: string;
  itemsCount: number;
  method: "Cash" | "MoMo" | "Card" | "Voided";
  totalMinor: number;
  items?: { name: string; qty: number; priceMinor: number }[];
}

export interface IHeldCartSummary {
  id: string;
  tillName: string;
  heldAt: string;
  itemsCount: number;
  totalMinor: number;
  note?: string;
}

export interface SalesHistoryViewProps {
  initialSales?: ISaleRecord[];
  heldCarts?: IHeldCartSummary[];
  onNewSale?: () => void;
  onResendReceipt?: (receiptNumber: string) => void;
  onResumeHeldCart?: (cartId: string) => void;
}

const DEFAULT_SALES: ISaleRecord[] = [
  {
    id: "1",
    receiptNumber: "OSU-T02-004817",
    time: "12:41",
    cashier: "Efua A.",
    itemsCount: 3,
    method: "Cash",
    totalMinor: 5450,
    items: [
      { name: "Paracetamol 500mg", qty: 2, priceMinor: 1700 },
      { name: "Vitamin C 1000mg", qty: 1, priceMinor: 3750 },
    ],
  },
  {
    id: "2",
    receiptNumber: "OSU-T02-004816",
    time: "12:38",
    cashier: "Efua A.",
    itemsCount: 1,
    method: "MoMo",
    totalMinor: 1950,
    items: [{ name: "Panadol Extra", qty: 1, priceMinor: 1950 }],
  },
  {
    id: "3",
    receiptNumber: "ELG-T01-002210",
    time: "12:35",
    cashier: "Yaw O.",
    itemsCount: 5,
    method: "Card",
    totalMinor: 14200,
    items: [
      { name: "Amoxicillin 250mg caps", qty: 2, priceMinor: 4800 },
      { name: "Nivea Body Lotion 400ml", qty: 1, priceMinor: 6200 },
      { name: "ORS sachets", qty: 2, priceMinor: 3200 },
    ],
  },
  {
    id: "4",
    receiptNumber: "OSU-T01-003908",
    time: "12:22",
    cashier: "Akosua D.",
    itemsCount: 2,
    method: "MoMo",
    totalMinor: 4300,
    items: [
      { name: "Hand sanitizer 250ml", qty: 1, priceMinor: 1800 },
      { name: "Cough syrup 100ml", qty: 1, priceMinor: 2500 },
    ],
  },
  {
    id: "5",
    receiptNumber: "OSU-T02-004809",
    time: "11:58",
    cashier: "Efua A.",
    itemsCount: 2,
    method: "Voided",
    totalMinor: 2700,
    items: [{ name: "Cough syrup 100ml (Voided)", qty: 1, priceMinor: 2700 }],
  },
  {
    id: "6",
    receiptNumber: "KSI-M01-000412",
    time: "11:40",
    cashier: "Kojo M.",
    itemsCount: 4,
    method: "Cash",
    totalMinor: 6150,
    items: [
      { name: "ORS sachets (box)", qty: 2, priceMinor: 2400 },
      { name: "Vitamin C 1000mg", qty: 1, priceMinor: 3750 },
    ],
  },
  {
    id: "7",
    receiptNumber: "ELG-T01-002209",
    time: "11:31",
    cashier: "Yaw O.",
    itemsCount: 1,
    method: "Cash",
    totalMinor: 850,
    items: [{ name: "Paracetamol 500mg (100s)", qty: 1, priceMinor: 850 }],
  },
];

const DEFAULT_HELD_CARTS: IHeldCartSummary[] = [
  {
    id: "held-1",
    tillName: "Osu · Till T02",
    heldAt: "12:15",
    itemsCount: 2,
    totalMinor: 3400,
    note: "Customer getting cash from ATM",
  },
  {
    id: "held-2",
    tillName: "Osu · Till T02",
    heldAt: "11:50",
    itemsCount: 3,
    totalMinor: 7850,
    note: "Prescription verification needed",
  },
];

const METHOD_FILTERS: { value: TSalesFilterMethod; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Cash", label: "Cash" },
  { value: "MoMo", label: "MoMo" },
  { value: "Card", label: "Card" },
  { value: "Voided", label: "Voided" },
];

export function SalesHistoryView({
  initialSales = DEFAULT_SALES,
  heldCarts = DEFAULT_HELD_CARTS,
  onNewSale,
  onResendReceipt,
  onResumeHeldCart,
}: SalesHistoryViewProps) {
  const [sales] = useState<ISaleRecord[]>(initialSales);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMethod, setFilterMethod] = useState<TSalesFilterMethod>("all");
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<ISaleRecord | null>(null);
  const [resendNotification, setResendNotification] = useState<string | null>(null);

  const searchInputId = useId();

  const filteredSales = useMemo(() => {
    if (previewEmpty) return [];
    return sales.filter((sale) => {
      const matchesMethod = filterMethod === "all" || sale.method === filterMethod;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        sale.receiptNumber.toLowerCase().includes(q) ||
        sale.cashier.toLowerCase().includes(q) ||
        sale.method.toLowerCase().includes(q);
      return matchesMethod && matchesSearch;
    });
  }, [sales, previewEmpty, filterMethod, searchQuery]);

  const handleResend = (receiptNumber: string) => {
    setResendNotification(`Receipt link for ${receiptNumber} sent on WhatsApp & SMS`);
    setTimeout(() => setResendNotification(null), 3000);
    onResendReceipt?.(receiptNumber);
  };

  const showEmptyState = previewEmpty || (filteredSales.length === 0 && searchQuery === "" && filterMethod === "all");

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Alert Banner */}
      {resendNotification && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-charcoal px-4 py-3 text-sm font-semibold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <Send className="size-4 text-mint" aria-hidden="true" />
          <span>{resendNotification}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Sales</h1>
          <p className="mt-1 text-sm text-muted">Every receipt issued across your tills and devices.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewEmpty((prev) => !prev)}
            className="btn btn-ghost"
          >
            {previewEmpty ? "Show sample data" : "Preview empty state"}
          </button>
          <Link
            href={ROUTES.POS}
            onClick={onNewSale}
            className="btn btn-accent"
          >
            <span>＋ New sale</span>
          </Link>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search Input */}
        <label className="relative min-w-[240px] flex-1 sm:max-w-xs block">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search receipt number, customer or cashier"
            className="input pl-10 rounded-full"
          />
        </label>

        {/* Method Filter Pills */}
        <div className="fpills">
          {METHOD_FILTERS.map((filter) => {
            const active = filterMethod === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setFilterMethod(filter.value)}
                className={cn(active && "on")}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Held Carts Button */}
        <button
          type="button"
          onClick={() => setHeldModalOpen(true)}
          className="btn btn-ghost btn-sm"
        >
          <PauseCircle className="size-3.5 text-accent" />
          <span>⏸ Held carts</span>
          {heldCarts.length > 0 && (
            <span className="rounded-full bg-bg-2 px-1.5 py-0.2 text-[0.6875rem] font-bold text-ink">
              {heldCarts.length}
            </span>
          )}
        </button>
      </div>

      {/* Main Content Area: Table vs Empty State */}
      {showEmptyState ? (
        <section className="empty">
          <div className="tile-dark">
            <ShoppingBag className="size-7" />
          </div>
          <h3 className="font-heading">No sales yet</h3>
          <p>
            Open a till and ring up your first sale, or record one you made earlier today.
          </p>
          <div className="mt-2">
            <Link
              href={ROUTES.POS}
              className="btn btn-accent"
            >
              Make a sale
            </Link>
          </div>
        </section>
      ) : (
        <section className="card overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">Receipt</th>
                <th scope="col">Time</th>
                <th scope="col">Cashier</th>
                <th scope="col">Items</th>
                <th scope="col">Method</th>
                <th scope="col" className="text-right">Total</th>
                <th scope="col" className="text-right"></th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.map((sale) => {
                const isVoided = sale.method === "Voided";
                return (
                  <tr
                    key={sale.id}
                    onClick={() => setSelectedReceipt(sale)}
                    className="group cursor-pointer"
                  >
                    <td className="mono font-semibold text-xs text-ink">
                      {sale.receiptNumber}
                    </td>
                    <td className="text-muted text-xs">{sale.time}</td>
                    <td className="font-medium text-ink">{sale.cashier}</td>
                    <td className="text-muted text-xs">{sale.itemsCount}</td>
                    <td>
                      <span
                        className={cn(
                          "chip",
                          sale.method === "Cash" && "chip-ok",
                          sale.method === "MoMo" && "chip-warn",
                          sale.method === "Card" && "chip-neutral",
                          isVoided && "chip-danger line-through",
                        )}
                      >
                        {sale.method}
                      </span>
                    </td>
                    <td
                      className={cn(
                        "text-right font-heading font-extrabold",
                        isVoided ? "text-muted line-through" : "text-ink",
                      )}
                    >
                      {formatGHS(sale.totalMinor)}
                    </td>
                    <td className="text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleResend(sale.receiptNumber)}
                        className="btn btn-ghost btn-sm"
                      >
                        Resend
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {/* Held Carts Modal */}
      {heldModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div className="flex items-center gap-2">
                <PauseCircle className="size-5 text-ember" />
                <h3 className="font-display text-lg font-bold">Held carts</h3>
                <span className="rounded-full bg-sand px-2 py-0.5 text-xs font-semibold">
                  {heldCarts.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setHeldModalOpen(false)}
                className="pressable inline-flex size-8 items-center justify-center rounded-full hover:bg-sand"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {heldCarts.length === 0 ? (
                <p className="py-6 text-center text-sm text-charcoal-muted">No held carts currently.</p>
              ) : (
                heldCarts.map((cart) => (
                  <div
                    key={cart.id}
                    className="flex items-center justify-between rounded-2xl border border-charcoal/10 p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-charcoal">{cart.tillName}</p>
                      <p className="text-xs text-charcoal-muted">
                        Held at {cart.heldAt} · {cart.itemsCount} items ·{" "}
                        <span className="font-semibold text-charcoal">{formatGHS(cart.totalMinor)}</span>
                      </p>
                      {cart.note && <p className="mt-1 text-xs italic text-charcoal-muted">&ldquo;{cart.note}&rdquo;</p>}
                    </div>
                    <Link
                      href={ROUTES.POS}
                      onClick={() => onResumeHeldCart?.(cart.id)}
                      className="pressable inline-flex items-center gap-1 rounded-full bg-forest px-3.5 py-1.5 text-xs font-bold text-white outline-none hover:bg-forest/90"
                    >
                      <Play className="size-3" />
                      <span>Resume</span>
                    </Link>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setHeldModalOpen(false)}
                className="pressable rounded-full border border-charcoal/10 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-sand"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Detail Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
              <div>
                <p className="font-mono text-xs font-bold text-ember">{selectedReceipt.receiptNumber}</p>
                <h3 className="font-display text-lg font-bold">Receipt Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="pressable inline-flex size-8 items-center justify-center rounded-full hover:bg-sand"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex justify-between border-b border-charcoal/5 py-1 text-xs text-charcoal-muted">
                <span>Time: {selectedReceipt.time}</span>
                <span>Cashier: {selectedReceipt.cashier}</span>
                <span>Payment: {selectedReceipt.method}</span>
              </div>

              {selectedReceipt.items && (
                <div className="flex flex-col gap-2 py-2">
                  <p className="text-xs font-semibold uppercase text-charcoal-muted">Purchased Items</p>
                  {selectedReceipt.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs">
                      <span>
                        {item.qty}x {item.name}
                      </span>
                      <span className="font-mono">{formatGHS(item.priceMinor)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between border-t border-charcoal/10 pt-3 font-bold">
                <span>Total Amount:</span>
                <span className={selectedReceipt.method === "Voided" ? "line-through text-charcoal-muted" : ""}>
                  {formatGHS(selectedReceipt.totalMinor)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  handleResend(selectedReceipt.receiptNumber);
                  setSelectedReceipt(null);
                }}
                className="pressable inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-bold text-white hover:bg-forest/90"
              >
                <Send className="size-3.5" />
                Resend Receipt
              </button>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="pressable rounded-full border border-charcoal/10 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-sand"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
