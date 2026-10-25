"use client";

import { Check, Minus, Plus, Search, ShoppingBag, Store, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IShop, IShopCartLine, IShopProduct, TCartSessionStatus } from "@/interface";
import { describeCartStatus, formatMoney } from "@/lib";
import { cn } from "@/lib/utils";

export interface ShopViewProps {
  shop: IShop;
  products: IShopProduct[];
  loading: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  search: string;
  category: string | null;
  lines: IShopCartLine[];
  totalMinor: number;
  itemCount: number;
  status: TCartSessionStatus | null;
  needsPharmacist: boolean;
  approved: boolean;
  /** True while the cashier is taking payment: nothing in the cart can change. */
  locked: boolean;
  canCancel: boolean;
  /** The store lets customers pay on their own phone. */
  selfCheckout: boolean;
  paying: boolean;
  /** Shows the "sent to the cashier" panel instead of the catalogue. */
  showSent: boolean;
  notice: string | null;
  sending: boolean;
  sendError: string | null;
  onSearch: (value: string) => void;
  onCategory: (id: string | null) => void;
  onLoadMore: () => void;
  onChange: (product: IShopProduct, delta: number) => void;
  onSend: (details: { name: string; phone: string; note: string }) => void;
  onPay: (phone: string) => void;
  onCancel: () => void;
  onKeepShopping: () => void;
  onDismissNotice: () => void;
}

function Stepper({ quantity, onChange, disabled = false }: { quantity: number; onChange: (delta: number) => void; disabled?: boolean }) {
  if (disabled) {
    return <p className="h-10 rounded-full bg-sand px-3 text-center text-sm font-extrabold leading-10 tabular-nums">{quantity}</p>;
  }
  if (quantity === 0) {
    return (
      <Button type="button" variant="forest" onClick={() => onChange(1)} className="h-10 w-full rounded-full text-sm">
        <Plus className="size-4" aria-hidden="true" />
        Add
      </Button>
    );
  }
  return (
    <div className="flex h-10 items-center justify-between rounded-full border-[1.5px] border-ink bg-white px-1 dark:bg-card">
      <button type="button" aria-label="Remove one" onClick={() => onChange(-1)} className="grid size-8 place-items-center rounded-full hover:bg-sand">
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span className="min-w-6 text-center text-sm font-extrabold tabular-nums">{quantity}</span>
      <button type="button" aria-label="Add one" onClick={() => onChange(1)} className="grid size-8 place-items-center rounded-full hover:bg-sand">
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ShopView(props: ShopViewProps) {
  const { shop, products, loading, hasMore, loadingMore, search, category, lines, totalMinor, itemCount, sending, sendError, status, needsPharmacist, approved, locked, canCancel, showSent, notice } = props;
  const [cartOpen, setCartOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const money = (minor: number) => formatMoney(minor, shop.currency);
  const quantityOf = (id: string) => lines.find((line) => line.product.id === id)?.quantity ?? 0;
  const statusText = describeCartStatus(status, needsPharmacist, approved);
  const withCashier = status === "waiting" || status === "serving" || status === "paying" || status === "paid";

  // Where the cart stands is told once, then fades: the products and the cart bar stay in view.
  const [banner, setBanner] = useState<string | null>(null);
  useEffect(() => {
    if (!status || !withCashier || !statusText) return;
    setBanner(statusText);
    const timer = window.setTimeout(() => setBanner(null), 6000);
    return () => window.clearTimeout(timer);
  }, [status, withCashier, statusText]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(props.onDismissNotice, 6000);
    return () => window.clearTimeout(timer);
  }, [notice, props.onDismissNotice]);

  return (
    <div className="min-h-dvh pb-28">
      {banner && (
        <p role="status" className="fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-[12px] border-[1.5px] border-ink bg-white px-4 py-3 text-center text-sm font-semibold shadow-[3px_3px_0_var(--ink)] dark:bg-card">
          {banner}
        </p>
      )}
      <header className="sticky top-0 z-30 border-b border-[#E5DFD3]/70 bg-[#FAF7F2]/90 backdrop-blur-xl dark:border-border dark:bg-background/90">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-3 lg:px-12">
          <span className="grid size-10 shrink-0 place-items-center rounded-[12px] border-[1.5px] border-ink bg-white shadow-[3px_3px_0_var(--ink)] dark:bg-card">
            <Store className="size-5 text-ember" aria-hidden="true" />
          </span>
          <h1 className="min-w-0 flex-1 truncate text-lg font-extrabold">{shop.store_name}</h1>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-6 lg:px-12">
        {notice && (
          <p role="status" className="flex items-center justify-between gap-3 rounded-[12px] bg-sand px-4 py-3 text-sm font-semibold">
            <span>{notice}</span>
            <button type="button" aria-label="Dismiss" onClick={props.onDismissNotice} className="grid size-7 place-items-center rounded-full hover:bg-white">
              <X className="size-4" aria-hidden="true" />
            </button>
          </p>
        )}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-stone" aria-hidden="true" />
          <Input value={search} onChange={(event) => props.onSearch(event.target.value)} placeholder="Search items" aria-label="Search items" className="h-14 rounded-full pl-12 text-base" />
        </div>

        {shop.categories.length > 0 && (
          <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 lg:mx-0 lg:px-0" role="group" aria-label="Categories">
            {[{ id: null as string | null, name: "All" }, ...shop.categories].map((item) => (
              <button
                key={item.id ?? "all"}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => props.onCategory(item.id)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-sm font-bold ring-1 transition-colors",
                  category === item.id ? "bg-ember text-white ring-ember" : "bg-white text-charcoal ring-[#E5DFD3] hover:bg-sand dark:bg-card dark:text-foreground dark:ring-border",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p role="status" className="py-12 text-center text-stone">
            Loading items…
          </p>
        ) : products.length === 0 ? (
          <p className="py-12 text-center text-stone">Nothing matches that search.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.map((product) => (
              <li key={product.id} className="relative min-w-0">
                {(() => {
                  const qty = quantityOf(product.id);
                  return (
                    <>
                      <button
                        type="button"
                        disabled={!product.in_stock || locked}
                        onClick={() => props.onChange(product, 1)}
                        aria-label={`${product.name}, ${money(product.price_minor)}${product.in_stock ? "" : ", out of stock"}`}
                        className={cn(
                          "flex h-full min-h-28 w-full flex-col justify-between rounded-[14px] border border-bg-3 bg-white p-3.5 text-left transition-all hover:-translate-x-px hover:-translate-y-px hover:border-green hover:shadow-[3px_3px_0_var(--ink)] active:translate-x-0 active:translate-y-0 active:scale-[0.98] active:shadow-none dark:bg-card",
                          qty > 0 && "border-forest bg-mint/5 ring-2 ring-forest/30",
                          !product.in_stock && "pointer-events-none cursor-not-allowed bg-sand/30 opacity-50",
                        )}
                      >
                        <span className="flex items-center justify-between gap-1 truncate text-xs font-medium text-muted">
                          <span className="truncate">{product.category ?? "General"}</span>
                          {qty > 0 && <span className="shrink-0 rounded-full bg-forest px-1.5 text-[0.6875rem] font-extrabold text-white">{qty} in cart</span>}
                        </span>
                        <span className="my-1 line-clamp-2 text-sm font-semibold leading-snug">{product.name}</span>
                        <span className="mt-auto flex items-center justify-between border-t border-bg-3/40 pt-1 font-heading text-base font-extrabold">
                          <span>{money(product.price_minor)}</span>
                          {!product.in_stock && <span className="rounded bg-ember/10 px-1.5 py-0.5 text-[11px] font-bold text-ember">Out of stock</span>}
                        </span>
                      </button>
                      {qty > 0 && !locked && (
                        <button
                          type="button"
                          aria-label={`Remove one ${product.name}`}
                          onClick={() => props.onChange(product, -1)}
                          className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full border-[1.5px] border-ink bg-white shadow-[2px_2px_0_var(--ink)] active:scale-95"
                        >
                          <Minus className="size-4" aria-hidden="true" />
                        </button>
                      )}
                    </>
                  );
                })()}
              </li>
            ))}
          </ul>
        )}

        {hasMore && (
          <Button type="button" variant="outline" pending={loadingMore} onClick={props.onLoadMore} className="mx-auto h-12 rounded-full px-8">
            Show more
          </Button>
        )}
      </main>

      {itemCount > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button type="button" variant="accent" onClick={() => setCartOpen(true)} className="mx-auto flex h-14 w-full max-w-xl items-center justify-between rounded-full px-6 text-base shadow-[3px_3px_0_var(--ink)]">
            <span className="flex items-center gap-2">
              <ShoppingBag className="size-5" aria-hidden="true" />
              {withCashier ? "With the cashier" : "View cart"} · {itemCount}
            </span>
            <span className="font-extrabold tabular-nums">{money(totalMinor)}</span>
          </Button>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-charcoal/50 sm:items-center" role="dialog" aria-modal="true" aria-label="Your cart">
          <div className="flex max-h-[90dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-t-[1.5rem] bg-[#FAF7F2] p-6 sm:rounded-[1.5rem] dark:bg-background">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Your cart</h2>
              <button type="button" aria-label="Close" onClick={() => setCartOpen(false)} className="grid size-9 place-items-center rounded-full hover:bg-sand">
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="flex flex-col gap-2">
              {lines.map((line) => (
                <li key={line.product.id} className="flex items-center gap-3 rounded-[12px] border-[1.5px] border-border bg-white p-3 dark:bg-card">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{line.product.name}</p>
                    <p className="text-xs text-stone tabular-nums">{money(line.product.price_minor)} each</p>
                  </div>
                  <div className="w-28 shrink-0">
                    <Stepper quantity={line.quantity} disabled={locked} onChange={(delta) => props.onChange(line.product, delta)} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between text-lg">
              <span className="font-semibold">Total</span>
              <span className="font-display text-2xl font-extrabold tabular-nums">{money(totalMinor)}</span>
            </div>
            <div className="flex flex-col gap-3">
              <Input value={name} maxLength={80} onChange={(event) => setName(event.target.value)} placeholder="Your name, so the cashier knows it is you" aria-label="Your name" className="h-12 rounded-full" />
              <Input type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder={props.selfCheckout ? "Your phone number (for payment and receipt)" : "Your phone number (optional)"} aria-label="Your phone number" className="h-12 rounded-full" />
              <Input value={note} maxLength={200} onChange={(event) => setNote(event.target.value)} placeholder="Note for the cashier (optional)" aria-label="Note for the cashier (optional)" className="h-12 rounded-full" />
            </div>
            {sendError && (
              <p role="alert" className="text-sm font-semibold text-alert-ink">
                {sendError}
              </p>
            )}
            {withCashier ? (
              <>
                <p role="status" className="rounded-[12px] bg-sand p-4 text-center text-sm font-semibold">
                  {statusText}
                </p>
                {props.selfCheckout && status === "paying" && (
                  <Button type="button" variant="forest" pending={props.paying} onClick={() => props.onPay(phone)} className="h-14 w-full rounded-full text-base">
                    Continue to pay
                  </Button>
                )}
                {canCancel && (
                  <Button type="button" variant="outline" onClick={() => { props.onCancel(); setCartOpen(false); }} className="h-12 w-full rounded-full">
                    Cancel my cart
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button type="button" variant="forest" pending={sending} disabled={lines.length === 0} onClick={() => props.onSend({ name, phone, note })} className="h-14 w-full rounded-full text-base">
                  Send to cashier
                </Button>
                {props.selfCheckout && (
                  needsPharmacist && !approved ? (
                    <p className="text-center text-xs text-stone">Some items need a pharmacist. Send your cart to the cashier and you can pay online once they approve it.</p>
                  ) : (
                    <Button type="button" variant="outline" pending={props.paying} disabled={lines.length === 0 || phone.trim() === ""} onClick={() => props.onPay(phone)} className="h-14 w-full rounded-full text-base">
                      Pay now
                    </Button>
                  )
                )}
                <p className="text-center text-xs text-stone">{props.selfCheckout ? "Enter your phone number to pay online and collect at the counter. Or send your cart and pay at the till." : "You pay at the till. Nothing is charged by sending your cart."}</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
