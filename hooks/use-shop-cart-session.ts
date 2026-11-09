"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { ICustomerCartSession, IShopCartLine, IShopProduct, IShopVariant, ISubmitCustomerCartRequest, TCartSessionSource } from "@/interface";
import { describeRequestError, diffToOps, getErrorStatus, quantitiesOfSession, quantitiesOfShopLines, sameQuantities, shopLinesFromSession } from "@/lib";
import {
  applyCustomerCartOpsRequest,
  cancelCustomerCartRequest,
  getCustomerCartRequest,
  payCustomerCartRequest,
  startCustomerCartRequest,
  submitCustomerCartRequest,
} from "@/services/customer-cart.service";

const PUSH_DEBOUNCE_MS = 300;
const POLL_MS = 3000;
const OPEN_STATUSES = ["draft", "waiting", "serving", "paying", "paid"];

interface IStoredCart {
  id: string;
  token: string;
}

function storageKey(code: string, source: string): string {
  return `shikaly_cart_session_${code}_${source}`;
}

function readStored(key: string): IStoredCart | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as IStoredCart) : null;
  } catch {
    return null;
  }
}

function writeStored(key: string, value: IStoredCart | null): void {
  try {
    if (value) window.sessionStorage.setItem(key, JSON.stringify(value));
    else window.sessionStorage.removeItem(key);
  } catch {
    // Without storage the cart still works until the tab closes.
  }
}

/**
 * The shopper's side of a shared cart. Taps update the screen at once and reach the server as line-level
 * changes; the cashier's changes come back within a few seconds. The cart is created on the first item.
 */
export function useShopCartSession(code: string, source: Exclude<TCartSessionSource, "till">, enabled = true, shiftId: string | null = null) {
  const key = storageKey(code, source);
  const [lines, setLines] = useState<IShopCartLine[]>([]);
  const [cart, setCart] = useState<ICustomerCartSession | null>(null);
  const [showSent, setShowSent] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [payingNow, setPayingNow] = useState(false);
  const [syncTick, setSyncTick] = useState(0);
  const stored = useRef<IStoredCart | null>(null);
  const synced = useRef<Record<string, number>>({});
  const revision = useRef(0);
  const inFlight = useRef(false);
  const linesRef = useRef(lines);
  useLayoutEffect(() => {
    linesRef.current = lines;
  });

  const adopt = useCallback((session: ICustomerCartSession) => {
    revision.current = session.revision;
    synced.current = quantitiesOfSession(session);
    setCart(session);
  }, []);

  const reset = useCallback(
    (message?: string) => {
      stored.current = null;
      writeStored(key, null);
      synced.current = {};
      revision.current = 0;
      inFlight.current = false;
      setCart(null);
      setLines([]);
      setShowSent(false);
      setNotice(message ?? null);
    },
    [key],
  );

  useEffect(() => {
    if (!enabled || !code) return;
    const existing = readStored(key);
    if (!existing) return;
    stored.current = existing;
    getCustomerCartRequest(existing.id, existing.token)
      .then((snapshot) => {
        if (!snapshot.cart || !OPEN_STATUSES.includes(snapshot.cart.status)) {
          reset();
          return;
        }
        adopt(snapshot.cart);
        setLines(shopLinesFromSession(snapshot.cart, []));
        setShowSent(snapshot.cart.status !== "draft");
      })
      .catch(() => reset());
  }, [enabled, code, key, adopt, reset]);

  const change = useCallback(
    (product: IShopProduct, variant: IShopVariant, delta: number) => {
      setError(null);
      setLines((current) => {
        const existing = current.find((line) => line.variant.id === variant.id);
        const quantity = (existing?.quantity ?? 0) + delta;
        if (quantity <= 0) return current.filter((line) => line.variant.id !== variant.id);
        if (existing) return current.map((line) => (line.variant.id === variant.id ? { ...line, quantity } : line));
        return [...current, { product, variant, quantity }];
      });
    },
    [],
  );

  useEffect(() => {
    if (!enabled || !code || inFlight.current || cart?.status === "paying") return;
    const ops = diffToOps(quantitiesOfShopLines(lines), synced.current);
    if (ops.length === 0) return;

    const timer = window.setTimeout(async () => {
      if (inFlight.current) return;
      const pending = diffToOps(quantitiesOfShopLines(linesRef.current), synced.current);
      if (pending.length === 0) return;
      inFlight.current = true;
      try {
        if (!stored.current) {
          const started = await startCustomerCartRequest(code, { source, ...(source === "counter_screen" && shiftId ? { shift_id: shiftId } : {}) });
          stored.current = { id: started.cart.id, token: started.token };
          writeStored(key, stored.current);
          adopt(started.cart);
        }
        const session = await applyCustomerCartOpsRequest(stored.current.id, stored.current.token, { ops: pending, idempotency_key: crypto.randomUUID() });
        adopt(session);
        if (!sameQuantities(quantitiesOfShopLines(linesRef.current), quantitiesOfSession(session))) {
          setLines(shopLinesFromSession(session, linesRef.current));
        }
      } catch (caught) {
        if (getErrorStatus(caught) === 404 || getErrorStatus(caught) === 409) {
          reset("This cart is no longer open. Start a new one.");
        } else {
          setError(describeRequestError(caught));
        }
      } finally {
        inFlight.current = false;
        setSyncTick((tick) => tick + 1);
      }
    }, PUSH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [lines, cart?.status, enabled, code, source, key, syncTick, adopt, reset]);

  useEffect(() => {
    if (!enabled || !cart) return;
    const timer = window.setInterval(() => {
      const current = stored.current;
      if (!current || inFlight.current) return;
      getCustomerCartRequest(current.id, current.token, revision.current)
        .then((snapshot) => {
          if (!snapshot.cart) return;
          if (!OPEN_STATUSES.includes(snapshot.cart.status)) {
            reset(snapshot.cart.status === "done" ? "Your order was completed. Thank you." : "This cart ended. Start a new one any time.");
            return;
          }
          if (diffToOps(quantitiesOfShopLines(linesRef.current), synced.current).length > 0) return;
          adopt(snapshot.cart);
          if (!sameQuantities(quantitiesOfShopLines(linesRef.current), quantitiesOfSession(snapshot.cart))) {
            setLines(shopLinesFromSession(snapshot.cart, linesRef.current));
            setNotice("The cashier updated your cart.");
          }
        })
        .catch((caught) => {
          if (getErrorStatus(caught) === 404) reset("This cart is no longer open. Start a new one.");
        });
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [enabled, cart, adopt, reset]);

  const submit = useCallback(
    async (details: ISubmitCustomerCartRequest) => {
      const current = stored.current;
      if (!current) return;
      setSubmitting(true);
      setError(null);
      try {
        const clean = {
          ...(details.name?.trim() ? { name: details.name.trim() } : {}),
          ...(details.phone?.trim() ? { phone: details.phone.trim() } : {}),
          ...(details.note?.trim() ? { note: details.note.trim() } : {}),
        };
        adopt(await submitCustomerCartRequest(current.id, current.token, clean));
        setShowSent(true);
      } catch (caught) {
        setError(describeRequestError(caught));
      } finally {
        setSubmitting(false);
      }
    },
    [adopt],
  );

  const pay = useCallback(
    async (phone: string) => {
      const current = stored.current;
      if (!current) return;
      setPayingNow(true);
      setError(null);
      try {
        const result = await payCustomerCartRequest(current.id, current.token, phone.trim() || undefined);
        adopt(result.cart);
        window.location.assign(source === "counter_screen" && result.pay_path ? `${result.pay_path}?return=%2Fdisplay` : result.pay_url);
      } catch (caught) {
        setError(describeRequestError(caught));
        setPayingNow(false);
      }
    },
    [adopt, source],
  );

  const cancel = useCallback(async () => {
    const current = stored.current;
    if (!current) return;
    try {
      await cancelCustomerCartRequest(current.id, current.token);
      reset("Your cart was cancelled.");
    } catch (caught) {
      setError(describeRequestError(caught));
    }
  }, [reset]);

  const totalMinor = lines.reduce((sum, line) => sum + line.variant.price_minor * line.quantity, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return {
    lines,
    totalMinor,
    itemCount,
    status: cart?.status ?? null,
    needsPharmacist: cart?.needs_pharmacist ?? false,
    approved: cart?.approved ?? false,
    locked: cart?.status === "paying" || cart?.status === "paid",
    canCancel: cart?.status === "draft" || cart?.status === "waiting",
    showSent,
    notice,
    error,
    submitting,
    payingNow,
    change,
    submit,
    pay,
    cancel,
    keepShopping: () => setShowSent(false),
    dismissNotice: () => setNotice(null),
  };
}
