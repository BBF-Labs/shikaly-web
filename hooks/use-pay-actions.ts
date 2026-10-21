"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";

import { useCountdown } from "@/hooks/use-countdown";
import { usePayCheckoutMutation, usePayLinkQuery, usePayLinkStatusQuery } from "@/hooks/use-pay";
import type { IPayCheckoutRequest, IPayLink, IPayLinkStatus, TPayLinkStatus } from "@/interface";
import {
  buildPayAmountLines,
  availablePayChannels,
  classifyPayCheckout,
  describePayCheckoutError,
  DEFAULT_PAY_RETURN_TARGET,
  describePayStatus,
  IDLE_PAY_FLOW,
  isNotFoundError,
  openPaystackAccessCode,
  PAY_RETURN_PARAM,
  PAYMENT_CALLBACK_REDIRECT_SECONDS,
  payFlowReducer,
  payReturnLabel,
  resolvePayReturnTarget,
  resolvePayStatus,
  shouldPollPayStatus,
  type IPayAmountLines,
  type IPayStatusCopy,
  type TPayCheckoutAction,
  type TPayFlowState,
} from "@/lib";

export interface IPayActions {
  link: IPayLink | undefined;
  loading: boolean;
  unavailable: boolean;
  status: TPayLinkStatus | null;
  statusCopy: IPayStatusCopy | null;
  failureReason: string | null;
  lines: IPayAmountLines | null;
  channels: ReturnType<typeof availablePayChannels>;
  flow: TPayFlowState;
  error: string | null;
  secondsLeft: number;
  returnLabel: string;
  submit: (request: IPayCheckoutRequest) => void;
  reopenPopup: () => void;
  changeMethod: () => void;
  leaveNow: () => void;
}

const PAY_RETURN_AFTER_PAID_MS = 8000;
const PAY_RETURN_IDLE_MS = 30000;

export function usePayActions(token: string): IPayActions {
  const router = useRouter();
  const params = useSearchParams();
  const returnTarget = resolvePayReturnTarget(params.get(PAY_RETURN_PARAM));

  const [flow, dispatch] = useReducer(payFlowReducer, IDLE_PAY_FLOW);
  const [error, setError] = useState<string | null>(null);
  const linkQuery = usePayLinkQuery(token);
  const link = linkQuery.data;
  const polling = shouldPollPayStatus(flow, link?.status);
  const statusQuery = usePayLinkStatusQuery(token, polling);
  const polled: IPayLinkStatus | undefined = statusQuery.data;
  const status = resolvePayStatus(link, polled);
  const checkout = usePayCheckoutMutation(token);

  const openPopup = useCallback(
    async (action: Extract<TPayCheckoutAction, { kind: "inline" }>) => {
      const opened = await openPaystackAccessCode(action.accessCode, {
        onSuccess: () => dispatch({ type: "popup_paid" }),
        onClose: () => undefined,
      });
      if (opened) return;
      if (action.fallbackUrl) {
        dispatch({ type: "checkout", action: { kind: "redirect", url: action.fallbackUrl, reference: action.reference } });
        window.location.assign(action.fallbackUrl);
        return;
      }
      setError("We could not open the payment window. Try again or choose another way to pay.");
    },
    [],
  );

  const submit = useCallback(
    (request: IPayCheckoutRequest) => {
      setError(null);
      dispatch({ type: "submit" });
      checkout.mutate(
        { token, ...request },
        {
          onSuccess: (result) => {
            const action = classifyPayCheckout(result);
            if (action.kind === "invalid") {
              dispatch({ type: "failed" });
              setError("We could not start the payment. Please try again.");
              return;
            }
            dispatch({ type: "checkout", action });
            if (action.kind === "inline") void openPopup(action);
            if (action.kind === "redirect") window.location.assign(action.url);
          },
          onError: (failure) => {
            dispatch({ type: "failed" });
            setError(describePayCheckoutError(failure));
          },
        },
      );
    },
    [checkout, openPopup, token],
  );

  const reopenPopup = useCallback(() => {
    if (flow.phase === "popup") void openPopup(flow.action);
  }, [flow, openPopup]);

  const changeMethod = useCallback(() => {
    setError(null);
    dispatch({ type: "reset" });
  }, []);

  const leaveNow = useCallback(() => router.replace(returnTarget), [router, returnTarget]);

  const hasReturn = params.get(PAY_RETURN_PARAM) !== null && returnTarget !== DEFAULT_PAY_RETURN_TARGET;
  const settledPaid = status === "paid";
  const idleFlow = flow.phase === "idle";
  useEffect(() => {
    if (!hasReturn) return;
    if (settledPaid) {
      const timer = window.setTimeout(() => router.replace(returnTarget), PAY_RETURN_AFTER_PAID_MS);
      return () => window.clearTimeout(timer);
    }
    if (!idleFlow) return;
    let timer = window.setTimeout(() => router.replace(returnTarget), PAY_RETURN_IDLE_MS);
    const rearm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => router.replace(returnTarget), PAY_RETURN_IDLE_MS);
    };
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((name) => window.addEventListener(name, rearm));
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, rearm));
    };
  }, [hasReturn, settledPaid, idleFlow, router, returnTarget]);

  const failureReason = status === "failed" ? (polled?.failure_reason ?? null) : null;
  const lines = useMemo(() => (link ? buildPayAmountLines(link) : null), [link]);

  return {
    link,
    loading: linkQuery.isPending,
    unavailable: linkQuery.isError && (isNotFoundError(linkQuery.error) || !link),
    status,
    statusCopy: status ? describePayStatus(status, failureReason) : null,
    failureReason,
    lines,
    channels: link ? availablePayChannels(link) : [],
    flow,
    error,
    secondsLeft: 0,
    returnLabel: payReturnLabel(returnTarget),
    submit,
    reopenPopup,
    changeMethod,
    leaveNow,
  };
}
