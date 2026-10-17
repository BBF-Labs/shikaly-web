"use client";

import {
  FileDown,
  PauseCircle,
  Play,
  Search,
  Send,
  ShoppingBag,
  X,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";

import { ROUTES } from "@/lib";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  isLoading?: boolean;
  onNewSale?: () => void;
  onResendReceipt?: (receiptNumber: string) => void;
  onDownloadReceiptPdf?: (receiptNumber: string) => void;
  isDownloadingReceiptPdf?: boolean;
  onResumeHeldCart?: (cartId: string) => void;
}

const METHOD_FILTERS: { value: TSalesFilterMethod; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Cash", label: "Cash" },
  { value: "MoMo", label: "MoMo" },
  { value: "Card", label: "Card" },
  { value: "Voided", label: "Voided" },
];

export function SalesHistoryView({
  initialSales = [],
  heldCarts = [],
  isLoading = false,
  onNewSale,
  onResendReceipt,
  onDownloadReceiptPdf,
  isDownloadingReceiptPdf = false,
  onResumeHeldCart,
}: SalesHistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMethod, setFilterMethod] = useState<TSalesFilterMethod>("all");
  const [heldModalOpen, setHeldModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<ISaleRecord | null>(null);
  const [resendNotification, setResendNotification] = useState<string | null>(null);

  const searchInputId = useId();

  const filteredSales = useMemo(() => {
    return initialSales.filter((sale) => {
      const matchesMethod = filterMethod === "all" || sale.method === filterMethod;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        sale.receiptNumber.toLowerCase().includes(q) ||
        sale.cashier.toLowerCase().includes(q) ||
        sale.method.toLowerCase().includes(q);
      return matchesMethod && matchesSearch;
    });
  }, [initialSales, filterMethod, searchQuery]);

  const handleResend = (receiptNumber: string) => {
    setResendNotification(`Receipt link for ${receiptNumber} sent on WhatsApp & SMS`);
    setTimeout(() => setResendNotification(null), 3000);
    onResendReceipt?.(receiptNumber);
  };

  const isStoreEmpty = initialSales.length === 0;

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
        <div className="flex items-center gap-2">
          <ButtonLink
            href={ROUTES.POS}
            onClick={onNewSale}
            variant="accent"
            size="sm"
          >
            <span>＋ New sale</span>
          </ButtonLink>
        </div>
      </div>

      {isStoreEmpty ? (
        /* Fresh Store Empty State */
        <section className="empty">
          <div className="tile-dark">
            <ShoppingBag className="size-7" />
          </div>
          <h3 className="font-heading">No sales yet</h3>
          <p>
            Open a till and ring up your first sale, or record one you made earlier today.
          </p>
          <div className="mt-2">
            <ButtonLink
              href={ROUTES.POS}
              variant="accent"
              size="sm"
            >
              Make a sale
            </ButtonLink>
          </div>
        </section>
      ) : (
        <>
          {/* Search & Filter Controls: Search fills remaining space, toggles start from right */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input - fills remaining space */}
            <div className="relative min-w-60 flex-1">
              <Input
                id={searchInputId}
                type="search"
                leftIcon={<Search className="size-4" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search receipt number, customer or cashier"
              />
            </div>

            {/* Toggles cluster starting from right end */}
            <div className="flex flex-wrap items-center gap-2 sm:ml-auto shrink-0 justify-end">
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setHeldModalOpen(true)}
              >
                <PauseCircle className="size-3.5 text-accent" />
                <span>⏸ Held carts</span>
                {heldCarts.length > 0 && (
                  <span className="rounded-full bg-bg-2 px-1.5 py-0.2 text-[0.6875rem] font-bold text-ink">
                    {heldCarts.length}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Sales History Table */}
          <Card className="overflow-x-auto p-0">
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
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-muted">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <LoaderCircle className="size-6 animate-spin text-forest" />
                        <span>Loading sales records…</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredSales.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-muted">
                      No receipts match your search or filter criteria.
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setFilterMethod("all");
                        }}
                        className="ml-2 font-semibold text-accent hover:underline"
                      >
                        Reset filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredSales.map((sale) => {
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
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => handleResend(sale.receiptNumber)}
                          >
                            Resend
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </Card>
        </>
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

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="forest"
                  size="sm"
                  onClick={() => {
                    handleResend(selectedReceipt.receiptNumber);
                    setSelectedReceipt(null);
                  }}
                >
                  <Send className="size-3.5" />
                  Resend
                </Button>
                {onDownloadReceiptPdf && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isDownloadingReceiptPdf}
                    onClick={() => {
                      onDownloadReceiptPdf(selectedReceipt.receiptNumber);
                    }}
                  >
                    <FileDown className="size-3.5" />
                    {isDownloadingReceiptPdf ? "Downloading..." : "Download PDF"}
                  </Button>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedReceipt(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
