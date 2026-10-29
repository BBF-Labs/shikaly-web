"use client";

import { Check, Minus, Plus, Search, ShoppingBag, Store, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import { ProductImage } from "@/components/ui/product-image";
import type { IShop, IShopCartLine, IShopProduct, IShopVariant, TCartSessionStatus } from "@/interface";
import { describeCartStatus, formatMoney } from "@/lib";
import { cn } from "@/lib/utils";

import { ShopVariantSheet } from "./shop-variant-sheet";

export interface ShopViewProps {
  fullBleed?: boolean;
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
  onChange: (product: IShopProduct, variant: IShopVariant, delta: number) => void;
  onSend: (details: { name: string; phone: string; note: string }) => void;
  onPay: (phone: string) => void;
  onCancel: () => void;
  onKeepShopping: () => void;
  onDismissNotice: () => void;
}

function Stepper({ quantity, onChange, disabled = false }: { quantity: number; onChange: (delta: number) => void; disabled?: boolean }) {
  if (disabled) {
    return <p className="h-12 rounded-full bg-(--lp-surface) px-3 text-center text-base font-semibold leading-[3rem] tabular-nums">{quantity}</p>;
  }
  if (quantity === 0) {
    return (
      <Button type="button" variant="dark" onClick={() => onChange(1)} className="h-12 w-full text-base">
        <Plus className="size-4" aria-hidden="true" />
        Add
      </Button>
    );
  }
  return (
    <div className="flex h-12 items-center justify-between rounded-full bg-(--lp-raise) px-1">
      <button type="button" aria-label="Remove one" onClick={() => onChange(-1)} className="grid size-10 place-items-center rounded-full outline-none transition-[background-color,transform] hover:bg-(--lp-surface) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]">
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <span className="min-w-6 text-center text-base font-semibold tabular-nums">{quantity}</span>
      <button type="button" aria-label="Add one" onClick={() => onChange(1)} className="grid size-10 place-items-center rounded-full outline-none transition-[background-color,transform] hover:bg-(--lp-surface) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]">
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ShopView(props: ShopViewProps) {
  const width = props.fullBleed ? "w-full" : "mx-auto max-w-7xl";
  const { shop, products, loading, hasMore, loadingMore, search, category, lines, totalMinor, itemCount, sending, sendError, status, needsPharmacist, approved, locked, canCancel, showSent, notice } = props;
  const [cartOpen, setCartOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const money = (minor: number) => formatMoney(minor, shop.currency);
  const [pickerId, setPickerId] = useState<string | null>(null);
  const pickerProduct = products.find((product) => product.id === pickerId) ?? lines.find((line) => line.product.id === pickerId)?.product ?? null;
  const quantityOf = (id: string) => lines.filter((line) => line.product.id === id).reduce((sum, line) => sum + line.quantity, 0);
  const variantQuantities = Object.fromEntries(lines.map((line) => [line.variant.id, line.quantity]));
  const hasRange = (product: IShopProduct) => product.variants.some((variant) => variant.price_minor !== product.price_minor);
  const priceText = (product: IShopProduct) => (hasRange(product) ? `From ${money(product.price_minor)}` : money(product.price_minor));
  const handleTap = (product: IShopProduct) => {
    if (product.variants.length > 1) setPickerId(product.id);
    else if (product.variants[0]) props.onChange(product, product.variants[0], 1);
  };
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
        <p role="status" className="fixed left-1/2 top-4 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-[1.25rem] bg-(--lp-ink) px-5 py-4 text-center text-base font-semibold text-(--lp-bg)">
          {banner}
        </p>
      )}
      <header className="sticky top-0 z-30 bg-(--lp-bg)">
        <div className={`${width} flex items-center gap-3 px-6 py-3 lg:px-12`}>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-(--lp-ember) text-(--lp-ember-ink)">
            <Store className="size-6" aria-hidden="true" />
          </span>
          <h1 className="min-w-0 flex-1 truncate text-xl font-semibold tracking-tight">{shop.store_name}</h1>
        </div>
      </header>

      <main className={`${width} flex flex-col gap-6 px-6 py-6 lg:px-12`}>
        {notice && (
          <p role="status" className="flex items-center justify-between gap-3 rounded-[1.25rem] bg-(--lp-mint) px-5 py-4 text-base font-semibold text-(--lp-mint-ink)">
            <span>{notice}</span>
            <button type="button" aria-label="Dismiss" onClick={props.onDismissNotice} className="grid size-10 shrink-0 place-items-center rounded-full outline-none transition-transform focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]">
              <X className="size-4" aria-hidden="true" />
            </button>
          </p>
        )}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-(--lp-muted)" aria-hidden="true" />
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
                  "h-12 shrink-0 rounded-full px-5 text-base font-semibold outline-none transition-[background-color,transform] focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]",
                  category === item.id ? "bg-(--lp-ink) text-(--lp-bg)" : "bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise)",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <p role="status" className="py-12 text-center text-base text-(--lp-muted)">
            Loading items…
          </p>
        ) : products.length === 0 ? (
          <p className="py-12 text-center text-base text-(--lp-muted)">Nothing matches that search.</p>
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
                        disabled={!product.in_stock || (locked && product.variants.length < 2)}
                        onClick={() => handleTap(product)}
                        aria-label={`${product.name}, ${priceText(product)}${product.variants.length > 1 ? `, ${product.variants.length} options` : ""}${product.in_stock ? "" : ", out of stock"}`}
                        className={cn(
                          "flex h-full min-h-32 w-full flex-col gap-2 rounded-[1.25rem] bg-(--lp-surface) p-3 text-left outline-none transition-[transform,background-color] duration-150 hover:bg-(--lp-raise) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97] motion-reduce:transition-none",
                          qty > 0 && "bg-(--lp-mint) text-(--lp-mint-ink) hover:bg-(--lp-mint)",
                          !product.in_stock && "pointer-events-none cursor-not-allowed bg-(--lp-surface) opacity-50",
                        )}
                      >
                        <span className="relative block">
                          <ProductImage src={product.image_url} className="aspect-4/3 w-full rounded-[0.875rem]" sizes="(min-width: 1024px) 18vw, 45vw" />
                          {qty > 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-(--lp-ink) px-2 py-0.5 text-sm font-semibold text-(--lp-bg)">{qty} in cart</span>}
                        </span>
                        <span className="truncate px-1 text-sm font-medium text-(--lp-muted)">{product.category ?? "General"}</span>
                        <span className="line-clamp-2 px-1 text-base font-semibold leading-snug [overflow-wrap:anywhere]">{product.name}</span>
                        {product.options.length > 0 && (
                          <span className="flex flex-wrap gap-1 px-1" aria-hidden="true">
                            {product.options.map((option) => (
                              <span key={option.name} className="rounded-full bg-(--lp-raise) px-2 py-0.5 text-sm text-(--lp-muted)">
                                {option.values.length} {option.name.toLowerCase()}
                              </span>
                            ))}
                          </span>
                        )}
                        <span className="mt-auto flex items-center justify-between gap-2 px-1 font-display text-lg font-semibold tabular-nums">
                          <span>{priceText(product)}</span>
                          {!product.in_stock && <span className="rounded-full bg-(--lp-raise) px-2.5 py-0.5 font-sans text-sm font-medium text-(--lp-muted)">Out of stock</span>}
                        </span>
                      </button>
                      {qty > 0 && !locked && product.variants.length < 2 && (
                        <button
                          type="button"
                          aria-label={`Remove one ${product.name}`}
                          onClick={() => props.onChange(product, product.variants[0], -1)}
                          className="absolute -right-1 -top-1 grid size-12 place-items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]"
                        >
                          <span className="grid size-9 place-items-center rounded-full bg-(--lp-ink) text-(--lp-bg)"><Minus className="size-4" aria-hidden="true" /></span>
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
          <Button type="button" variant="outline" pending={loadingMore} onClick={props.onLoadMore} className="mx-auto h-14 px-8 text-base">
            Show more
          </Button>
        )}
      </main>

      {itemCount > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button type="button" variant="accent" onClick={() => setCartOpen(true)} className="mx-auto flex h-16 w-full max-w-xl items-center justify-between px-7 text-lg">
            <span className="flex items-center gap-2">
              <ShoppingBag className="size-6" aria-hidden="true" />
              {withCashier ? "With the cashier" : "View cart"} · {itemCount}
            </span>
            <span className="font-semibold tabular-nums">{money(totalMinor)}</span>
          </Button>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-(--lp-ink)/50 sm:items-center" role="dialog" aria-modal="true" aria-label="Your cart">
          <div className="flex max-h-[90dvh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-t-[1.25rem] bg-(--lp-bg) p-6 text-(--lp-ink) sm:rounded-[1.25rem] motion-safe:starting:translate-y-4 motion-safe:starting:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-300">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold tracking-tight">Your cart</h2>
              <button type="button" aria-label="Close" onClick={() => setCartOpen(false)} className="grid size-12 place-items-center rounded-full outline-none transition-[background-color,transform] hover:bg-(--lp-surface) focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30 active:scale-[0.97]">
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <ul className="flex flex-col gap-2">
              {lines.map((line) => (
                <li key={line.variant.id} className="flex items-center gap-3 rounded-[1.25rem] bg-(--lp-surface) p-3">
                  <ProductImage src={line.variant.image_url ?? line.product.image_url} className="size-12 rounded-[0.75rem]" sizes="48px" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-base font-semibold [overflow-wrap:anywhere]">{line.product.name}</p>
                    {line.variant.label && <p className="truncate text-sm text-(--lp-muted)">{line.variant.label}</p>}
                    <p className="text-sm text-(--lp-muted) tabular-nums">{money(line.variant.price_minor)} each</p>
                  </div>
                  <div className="w-32 shrink-0">
                    <Stepper quantity={line.quantity} disabled={locked} onChange={(delta) => props.onChange(line.product, line.variant, delta)} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between text-lg">
              <span className="font-semibold">Total</span>
              <span className="font-display text-2xl font-semibold tabular-nums">{money(totalMinor)}</span>
            </div>
            <div className="flex flex-col gap-3">
              <Input value={name} maxLength={80} onChange={(event) => setName(event.target.value)} placeholder="Your name, so the cashier knows it is you" aria-label="Your name" className="h-14 rounded-full px-5 text-base" />
              <PhoneInput value={phone} onChange={setPhone} placeholder={props.selfCheckout ? "Your phone number (for payment and receipt)" : "Your phone number (optional)"} aria-label="Your phone number" className="h-14 rounded-full px-5 text-base" />
              <Input value={note} maxLength={200} onChange={(event) => setNote(event.target.value)} placeholder="Note for the cashier (optional)" aria-label="Note for the cashier (optional)" className="h-14 rounded-full px-5 text-base" />
            </div>
            {sendError && (
              <p role="alert" className="rounded-[1.25rem] bg-(--lp-ember) px-4 py-3 text-base font-semibold text-(--lp-ember-ink)">
                {sendError}
              </p>
            )}
            {withCashier ? (
              <>
                <p role="status" className="rounded-[1.25rem] bg-(--lp-mint) p-4 text-center text-base font-semibold text-(--lp-mint-ink)">
                  {statusText}
                </p>
                {props.selfCheckout && status === "paying" && (
                  <Button type="button" variant="dark" pending={props.paying} onClick={() => props.onPay(phone)} className="h-14 w-full text-base">
                    Continue to pay
                  </Button>
                )}
                {canCancel && (
                  <Button type="button" variant="outline" onClick={() => { props.onCancel(); setCartOpen(false); }} className="h-14 w-full text-base">
                    Cancel my cart
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button type="button" variant="accent" pending={sending} disabled={lines.length === 0} onClick={() => props.onSend({ name, phone, note })} className="h-14 w-full text-base">
                  Send to cashier
                </Button>
                {props.selfCheckout && (
                  needsPharmacist && !approved ? (
                    <p className="text-center text-sm text-(--lp-muted)">Some items need a pharmacist. Send your cart to the cashier and you can pay online once they approve it.</p>
                  ) : (
                    <Button type="button" variant="outline" pending={props.paying} disabled={lines.length === 0 || phone.trim() === ""} onClick={() => props.onPay(phone)} className="h-14 w-full text-base">
                      Pay now
                    </Button>
                  )
                )}
                <p className="text-center text-sm text-(--lp-muted)">{props.selfCheckout ? "Enter your phone number to pay online and collect at the counter. Or send your cart and pay at the till." : "You pay at the till. Nothing is charged by sending your cart."}</p>
              </>
            )}
          </div>
        </div>
      )}
      {pickerProduct && (
        <ShopVariantSheet
          key={pickerProduct.id}
          product={pickerProduct}
          currency={shop.currency}
          quantities={variantQuantities}
          locked={locked}
          onChange={props.onChange}
          onClose={() => setPickerId(null)}
        />
      )}
    </div>
  );
}
