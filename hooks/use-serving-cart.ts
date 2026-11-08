"use client";

import { type Dispatch, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";

import type { ICartSession, IPosCartState, IPosSellable, TCartSessionStatus } from "@/interface";
import {
  applySessionToCart,
  describeRemoteChanges,
  describeRequestError,
  diffToOps,
  quantitiesOfCart,
  quantitiesOfSession,
  sameQuantities,
  type TPosCartAction,
  type TQuantities,
} from "@/lib";

import { useApplyCartOpsMutation, useCartSessionQuery } from "./use-cart-sessions";

const PUSH_DEBOUNCE_MS = 350;

export interface IServingCart {
  id: string;
  revision: number;
  synced: TQuantities;
  customerName: string | null;
  customerPhone: string | null;
  source: ICartSession["source"];
  status: TCartSessionStatus;
  needsPharmacist: boolean;
  approved: boolean;
}

function toServing(session: ICartSession): IServingCart {
  return {
    id: session.id,
    revision: session.revision,
    synced: quantitiesOfSession(session),
    customerName: session.customer_name,
    customerPhone: session.customer_phone,
    source: session.source,
    status: session.status,
    needsPharmacist: session.needs_pharmacist,
    approved: session.approved,
  };
}

interface IServingCartInput {
  cart: IPosCartState;
  dispatchCart: Dispatch<TPosCartAction>;
  catalogue: IPosSellable[];
  makeLineId: () => string;
  userId: string | undefined;
}

/**
 * Keeps the till's sale and a customer's shared cart the same thing while a cashier serves it:
 * the cashier's edits go up as line-level changes, and the customer's come down within a couple of seconds.
 */
export function useServingCart({ cart, dispatchCart, catalogue, makeLineId, userId }: IServingCartInput) {
  const [serving, setServing] = useState<IServingCart | null>(null);
  const [syncTick, setSyncTick] = useState(0);
  const applyOps = useApplyCartOpsMutation();
  const query = useCartSessionQuery(serving?.id ?? null);
  const cartRef = useRef(cart);
  const servingRef = useRef(serving);
  const inFlight = useRef(false);
  const notedRevision = useRef(0);
  useLayoutEffect(() => {
    cartRef.current = cart;
    servingRef.current = serving;
  });

  const begin = useCallback(
    (session: ICartSession) => {
      notedRevision.current = session.revision;
      setServing(toServing(session));
      dispatchCart({ type: "replace", state: applySessionToCart({ lines: [], cartDiscount: null, discountApproval: null }, session, catalogue, makeLineId) });
    },
    [dispatchCart, catalogue, makeLineId],
  );

  const end = useCallback(() => {
    setServing(null);
    inFlight.current = false;
  }, []);

  useEffect(() => {
    if (!serving || serving.status === "paying" || inFlight.current) return;
    const ops = diffToOps(quantitiesOfCart(cart.lines), serving.synced);
    if (ops.length === 0) return;

    const timer = window.setTimeout(() => {
      const current = servingRef.current;
      if (!current || current.status === "paying" || inFlight.current) return;
      const pending = diffToOps(quantitiesOfCart(cartRef.current.lines), current.synced);
      if (pending.length === 0) return;
      inFlight.current = true;
      applyOps.mutate(
        { id: current.id, body: { ops: pending, idempotency_key: crypto.randomUUID() } },
        {
          onSuccess: (session) => {
            inFlight.current = false;
            notedRevision.current = Math.max(notedRevision.current, session.revision);
            setServing(toServing(session));
            if (!sameQuantities(quantitiesOfCart(cartRef.current.lines), quantitiesOfSession(session))) {
              dispatchCart({ type: "replace", state: applySessionToCart(cartRef.current, session, catalogue, makeLineId) });
            }
            setSyncTick((tick) => tick + 1);
          },
          onError: (error) => {
            inFlight.current = false;
            toast.error(describeRequestError(error));
            setServing(null);
          },
        },
      );
    }, PUSH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [cart.lines, serving, syncTick, applyOps, dispatchCart, catalogue, makeLineId]);

  useEffect(() => {
    const snapshot = query.data;
    const session = snapshot?.session;
    const current = servingRef.current;
    if (!snapshot || !session || !current || session.id !== current.id) return;

    if (!["serving", "paying"].includes(session.status) || (session.status === "serving" && session.claimed_by !== userId)) {
      setServing(null);
      toast.warning(
        session.status === "cancelled" || session.status === "expired"
          ? "This customer cart was cancelled."
          : session.status === "done"
            ? "This cart was finished."
            : "This cart is no longer yours. It is back on the waiting list or with someone else.",
      );
      return;
    }

    if (session.revision <= current.revision) {
      if (session.approved !== current.approved || session.needs_pharmacist !== current.needsPharmacist) setServing(toServing(session));
      return;
    }

    if (inFlight.current || diffToOps(quantitiesOfCart(cartRef.current.lines), current.synced).length > 0) return;

    const notes = describeRemoteChanges(
      snapshot.activity.filter((entry) => entry.revision > notedRevision.current),
      (entry) => entry.actor === "staff" && entry.actor_id === userId,
    );
    notedRevision.current = session.revision;
    for (const note of notes.slice(0, 3)) toast.info(note);

    if (!sameQuantities(quantitiesOfCart(cartRef.current.lines), quantitiesOfSession(session))) {
      dispatchCart({ type: "replace", state: applySessionToCart(cartRef.current, session, catalogue, makeLineId) });
    }
    setServing(toServing(session));
  }, [query.data, userId, dispatchCart, catalogue, makeLineId]);

  const markStatus = useCallback((status: TCartSessionStatus) => setServing((current) => (current ? { ...current, status } : current)), []);

  return { serving, begin, end, markStatus };
}
