"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";

import { useAsRef } from "@/hooks/use-as-ref";
import { usePaymentUpdates } from "@/hooks/use-payment-updates";
import { useCancelPaymentMutation, useOrderQuery } from "@/hooks/use-pos-sell";
import { useRealtimeSnapshot } from "@/hooks/use-realtime";
import type { IPosPendingPayment, IPosSale } from "@/interface";
import {
  describePosError,
  hasExpired,
  IDLE_PENDING_PAYMENT,
  orderIdOf,
  pendingPaymentReducer,
  secondsUntil,
  shouldPollOrder,
  type TPendingPaymentState,
} from "@/lib";

const TICK_MS = 1000;

export interface IPendingPaymentActions {
  state: TPendingPaymentState;
  secondsLeft: number;
  socketConnected: boolean;
  refreshing: boolean;
  cancelling: boolean;
  cancelError: string | null;
  begin: (order: IPosSale, payment: IPosPendingPayment) => void;
  cancel: () => void;
  dismiss: () => void;
}

export function usePendingPaymentActions({
  deviceId,
  onCompleted,
  onCancelled,
}: {
  deviceId: string | null | undefined;
  onCompleted: (sale: IPosSale) => void;
  onCancelled: () => void;
}): IPendingPaymentActions {
  const [state, dispatch] = useReducer(pendingPaymentReducer, IDLE_PENDING_PAYMENT);
  const [now, setNow] = useState(() => Date.now());
  const { status } = useRealtimeSnapshot();
  const socketConnected = status === "connected";
  const cancelMutation = useCancelPaymentMutation();
  const expiryHandledFor = useRef<string | null>(null);
  const onCompletedRef = useAsRef(onCompleted);
  const onCancelledRef = useAsRef(onCancelled);

  const live = state.phase === "waiting" || state.phase === "expired";
  const orderId = live ? orderIdOf(state.order) : null;
  const orderQuery = useOrderQuery(orderId, shouldPollOrder({ phase: state.phase, socketConnected }));
  const refetchRef = useAsRef(orderQuery.refetch);

  useEffect(() => {
    if (orderQuery.data) dispatch({ type: "synced", order: orderQuery.data });
  }, [orderQuery.data]);

  usePaymentUpdates(deviceId, (update) => {
    if (orderId && update.order_id === orderId) void refetchRef.current();
  });

  useEffect(() => {
    if (state.phase !== "waiting") return;
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [state.phase]);

  const cancel = useCallback(() => {
    if (!orderId) return;
    cancelMutation.mutate(orderId, {
      onSuccess: (result) =>
        result.kind === "completed"
          ? dispatch({ type: "completed", sale: result.sale })
          : dispatch({ type: "cancelled" }),
    });
  }, [orderId, cancelMutation]);

  const expiresAt = state.phase === "waiting" ? state.payment.expires_at : null;
  useEffect(() => {
    if (!orderId || !hasExpired(expiresAt, now) || expiryHandledFor.current === orderId) return;
    expiryHandledFor.current = orderId;
    dispatch({ type: "expired" });
    cancel();
  }, [orderId, expiresAt, now, cancel]);

  useEffect(() => {
    if (state.phase === "completed") {
      onCompletedRef.current(state.sale);
      dispatch({ type: "reset" });
    } else if (state.phase === "cancelled") {
      onCancelledRef.current();
      dispatch({ type: "reset" });
    }
  }, [state, onCompletedRef, onCancelledRef]);

  const begin = useCallback((order: IPosSale, payment: IPosPendingPayment) => {
    cancelMutation.reset();
    expiryHandledFor.current = null;
    setNow(Date.now());
    dispatch({ type: "begin", order, payment });
  }, [cancelMutation]);

  const dismiss = useCallback(() => dispatch({ type: "reset" }), []);

  const payment = live ? state.payment : null;
  return {
    state,
    secondsLeft: secondsUntil(payment?.expires_at, now),
    socketConnected,
    refreshing: orderQuery.isFetching,
    cancelling: cancelMutation.isPending,
    cancelError: cancelMutation.isError ? describePosError(cancelMutation.error) : null,
    begin,
    cancel,
    dismiss,
  };
}
