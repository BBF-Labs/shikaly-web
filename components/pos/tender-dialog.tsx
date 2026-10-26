"use client";

import { MonitorSmartphone, Banknote, Check, CreditCard, Layers, Link2, MessageSquareText, Plus, RotateCcw, Smartphone, Trash2, Wallet } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { RequestErrorBanner } from "@/components/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { IPosPayment, TMomoNetwork, TPosPaymentMethod } from "@/interface";
import {
  appendAmountKey,
  calculateSplitTenderTotals,
  changeDue,
  describePaymentMethod,
  describeTenderBlock,
  hasProviderTender,
  isProviderMethod,
  isValidWalletNumber,
  MOMO_NETWORK_OPTIONS,
  minorToAmountString,
  parseAmountToMinor,
  normalizeWalletNumber,
  quickTenderAmounts,
  ROUTES,
  toProviderNetwork,
  type TProviderTenderBlock,
} from "@/lib";
import { cn } from "@/lib/utils";

import { SellDialog } from "./sell-dialog";
import { SellKeypad, type TSellKeypadKey } from "./sell-keypad";
import { useBusinessCurrency } from "@/hooks/use-business-currency";

const MOMO_NETWORKS: readonly { value: TMomoNetwork; label: string }[] = MOMO_NETWORK_OPTIONS;

const MIN_MOMO_REFERENCE_LENGTH = 4;

export interface ISentCheckoutLink {
  amountMinor: number;
  sentTo: string;
  status: string;
}

export interface ICheckoutLinkLeg {
  amount_minor: number | null;
  channel: "sms" | "email" | "screen";
  value: string;
}

export interface TenderDialogProps {
  open: boolean;
  totalMinor: number;
  itemCount: number;
  pending?: boolean;
  error?: string | null;
  offline: boolean;
  providerBlock: TProviderTenderBlock;
  readinessHint: { canManagePayouts: boolean } | null;
  onCancel: () => void;
  onConfirm: (payment: IPosPayment | IPosPayment[]) => void;
  onSendLinks?: (legs: ICheckoutLinkLeg[], payments: IPosPayment[], opts: { split: boolean }) => Promise<boolean>;
  sentLinks?: ISentCheckoutLink[];
  screenAvailable?: boolean;
  screenShowing?: boolean;
  /** Opens the customer screen setup when none is connected yet. */
  onSetupScreen?: () => void;
  onVerifyLinks?: () => void;
  verifyingLinks?: boolean;
}

const METHODS: { value: TPosPaymentMethod; label: string; icon: React.ReactNode }[] = [
  { value: "cash", label: "Cash", icon: <Banknote aria-hidden="true" /> },
  { value: "momo", label: "MoMo", icon: <Smartphone aria-hidden="true" /> },
  { value: "card", label: "Card", icon: <CreditCard aria-hidden="true" /> },
  { value: "paystack_mobile_money", label: "MoMo prompt", icon: <MessageSquareText aria-hidden="true" /> },
];

export function TenderDialog({
  open,
  totalMinor,
  itemCount,
  pending,
  error,
  offline,
  providerBlock,
  readinessHint,
  onCancel,
  onConfirm,
  onSendLinks,
  screenShowing,
  onSetupScreen,
  sentLinks = [],
  screenAvailable = false,
  onVerifyLinks,
  verifyingLinks = false,
}: TenderDialogProps) {
  const linkPhoneId = useId();
  const [linkValue, setLinkValue] = useState("");
  const [linkChannel, setLinkChannel] = useState<"sms" | "email" | "screen">("sms");
  const [linkMode, setLinkMode] = useState(false);
  const { currency, exponent, format: formatPrice, formatAmount } = useBusinessCurrency();
  const referenceId = useId();
  const walletId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<"single" | "split">("single");
  const [method, setMethod] = useState<TPosPaymentMethod>("cash");
  const [tenderedInput, setTenderedInput] = useState("");
  const [network, setNetwork] = useState<TMomoNetwork>("mtn");
  const [reference, setReference] = useState("");
  const [walletNumber, setWalletNumber] = useState("");
  const [splitPayments, setSplitPayments] = useState<IPosPayment[]>([]);

  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setMode("single");
      setTenderedInput("");
      setReference("");
      setWalletNumber("");
      setMethod("cash");
      setSplitPayments([]);
    }
  }

  const providerEnabled = providerBlock === null;
  if (!providerEnabled && isProviderMethod(method)) {
    setMethod("cash");
  }

  const splitTotals = calculateSplitTenderTotals(
    [...splitPayments, ...sentLinks.map((link): IPosPayment => ({ method: "card", amount_minor: link.amountMinor }))],
    totalMinor,
  );
  const activeRemainingMinor = mode === "split" ? splitTotals.remainingMinor : totalMinor;

  const currentTenderedMinor = parseAmountToMinor(tenderedInput, exponent);
  const targetDueMinor = mode === "single" ? totalMinor : activeRemainingMinor;
  const currentCashChange = changeDue(targetDueMinor, currentTenderedMinor);
  const cashCoversDue = currentTenderedMinor >= targetDueMinor && currentTenderedMinor > 0;
  const promptAmountMinor =
    mode === "single" ? totalMinor : currentTenderedMinor > 0 ? Math.min(currentTenderedMinor, activeRemainingMinor) : activeRemainingMinor;
  const singleCashReady = currentTenderedMinor >= totalMinor;
  const momoReady = reference.trim().length >= MIN_MOMO_REFERENCE_LENGTH;
  const promptReady = isValidWalletNumber(walletNumber);
  const singleReady =
    !pending &&
    (method === "cash"
      ? singleCashReady
      : method === "momo"
        ? momoReady
        : method === "card"
          ? providerEnabled
          : method === "paystack_mobile_money"
            ? providerEnabled && promptReady
            : false);
  const linkValid =
    (linkChannel === "screen" && screenAvailable) ||
    (linkChannel === "sms" ? isValidWalletNumber(linkValue) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(linkValue.trim()));
  const [prevSentLinksCount, setPrevSentLinksCount] = useState(sentLinks.length);
  if (sentLinks.length !== prevSentLinksCount) {
    setPrevSentLinksCount(sentLinks.length);
    if (sentLinks.length > 0) {
      setLinkMode(true);
    }
  }

  const providerAlreadyAdded = hasProviderTender(splitPayments);

  const canAddSplitTender =
    !pending &&
    !(mode === "split" && method !== "cash" && currentTenderedMinor > activeRemainingMinor) &&
    activeRemainingMinor > 0 &&
    (method === "cash"
      ? (currentTenderedMinor > 0 || activeRemainingMinor > 0)
      : method === "momo"
        ? (currentTenderedMinor > 0 || activeRemainingMinor > 0) && momoReady
        : method === "card"
          ? providerEnabled && !providerAlreadyAdded
          : method === "paystack_mobile_money"
            ? providerEnabled && !providerAlreadyAdded && promptReady
            : false);

  const buildPromptPayment = (amountMinor: number): IPosPayment => ({
    method: "paystack_mobile_money",
    amount_minor: amountMinor,
    network: toProviderNetwork(network),
    momo_network: network,
    wallet_number: normalizeWalletNumber(walletNumber),
  });

  const handleAddSplitTender = () => {
    if (!canAddSplitTender) return;
    const amountToApply = currentTenderedMinor > 0 ? currentTenderedMinor : activeRemainingMinor;
    if (amountToApply <= 0) return;

    if (method === "cash") {
      const isExcess = amountToApply > activeRemainingMinor;
      const appliedMinor = isExcess ? activeRemainingMinor : amountToApply;
      setSplitPayments((current) => [
        ...current,
        {
          method: "cash",
          amount_minor: appliedMinor,
          tendered_minor: amountToApply,
        },
      ]);
    } else if (method === "momo") {
      const appliedMinor = Math.min(amountToApply, activeRemainingMinor);
      setSplitPayments((current) => [
        ...current,
        {
          method: "momo",
          amount_minor: appliedMinor,
          momo_network: network,
          reference: reference.trim(),
        },
      ]);
    } else if (method === "card") {
      const appliedMinor = Math.min(amountToApply, activeRemainingMinor);
      setSplitPayments((current) => [
        ...current,
        {
          method: "card",
          amount_minor: appliedMinor,
        },
      ]);
    } else if (method === "paystack_mobile_money") {
      const appliedMinor = Math.min(amountToApply, activeRemainingMinor);
      setSplitPayments((current) => [...current, buildPromptPayment(appliedMinor)]);
    }

    setTenderedInput("");
    setReference("");
    setWalletNumber("");
  };

  const handleRemoveSplitPayment = (index: number) => {
    setSplitPayments((current) => current.filter((_, i) => i !== index));
    setTenderedInput("");
  };

  const handleResetSplit = () => {
    setSplitPayments([]);
    setTenderedInput("");
    setReference("");
  };

  const confirmSingle = () => {
    if (!singleReady) return;
    if (method === "cash") {
      onConfirm({ method: "cash", amount_minor: totalMinor, tendered_minor: currentTenderedMinor });
    } else if (method === "momo") {
      onConfirm({ method: "momo", amount_minor: totalMinor, momo_network: network, reference: reference.trim() });
    } else if (method === "card") {
      onConfirm({ method: "card", amount_minor: totalMinor });
    } else if (method === "paystack_mobile_money") {
      onConfirm(buildPromptPayment(totalMinor));
    }
  };

  const confirmSplit = () => {
    if (splitTotals.isFullyPaid && splitPayments.length > 0 && sentLinks.length === 0) {
      onConfirm(splitPayments);
    }
  };

  const linkAmountMinor = currentTenderedMinor > 0 ? currentTenderedMinor : activeRemainingMinor;
  const exactOnly = mode === "split" && (linkMode || method !== "cash");
  const overAmount = exactOnly && currentTenderedMinor > activeRemainingMinor;
  const linkLocked = mode === "split" && sentLinks.length > 0;

  const handleSendSplitLink = async () => {
    if (!onSendLinks || !linkValid || overAmount || linkAmountMinor <= 0) return;
    const sent = await onSendLinks(
      [{ amount_minor: linkAmountMinor, channel: linkChannel, value: linkChannel === "sms" ? normalizeWalletNumber(linkValue) : linkChannel === "screen" ? "" : linkValue.trim() }],
      splitPayments,
      { split: true },
    );
    if (sent) {
      setTenderedInput("");
      setLinkValue("");
    }
  };

  const pressKey = (key: TSellKeypadKey) => {
    setTenderedInput((current) => appendAmountKey(current, key, exponent));
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (event.key === "Enter" && target.tagName !== "BUTTON") {
      event.preventDefault();
      if (mode === "single") {
        confirmSingle();
      } else {
        if (splitTotals.isFullyPaid) {
          confirmSplit();
        } else if (canAddSplitTender) {
          handleAddSplitTender();
        }
      }
      return;
    }
    if (method !== "cash" || target.tagName === "INPUT") return;
    if (event.key === "." || event.key === ",") {
      pressKey(".");
      event.preventDefault();
      return;
    }
    if (/^\d$/.test(event.key)) {
      pressKey(event.key as TSellKeypadKey);
      event.preventDefault();
      return;
    }
    if (event.key === "Backspace") {
      pressKey("backspace");
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" || event.key.toLowerCase() === "c") {
      pressKey("clear");
      event.preventDefault();
      return;
    }
  };

  return (
    <SellDialog
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title="Take payment"
      description={`${itemCount} ${itemCount === 1 ? "item" : "items"}${offline ? " · offline: the sale is saved on this till and syncs later" : ""}`}
      icon={<Wallet className="text-ember" aria-hidden="true" />}
      size="lg"
      bodyClassName="pb-0 sm:pb-6"
      initialFocus={bodyRef}
    >
      <div
        ref={bodyRef}
        tabIndex={-1}
        aria-label="Payment dialog"
        className="flex w-full min-w-0 max-w-full flex-col gap-4 outline-none"
        onKeyDown={handleKeyDown}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-charcoal/10 pb-2 dark:border-border">
          <div className="flex max-w-full items-center gap-1 rounded-[1rem] border border-border bg-card p-1 dark:border-border dark:bg-card">
            <Button
              type="button"
              variant={mode === "single" ? "forest" : "ghost"}
              size="sm"
              className="h-8 rounded-full px-3.5 text-xs font-semibold"
              onClick={() => setMode("single")}
            >
              <Wallet className="size-3.5 mr-1" aria-hidden="true" />
              Single payment
            </Button>
            <Button
              type="button"
              variant={mode === "split" ? "forest" : "ghost"}
              size="sm"
              className="h-8 rounded-full px-3.5 text-xs font-semibold"
              onClick={() => {
                setMode("split");
                setTenderedInput("");
              }}
            >
              <Layers className="size-3.5 mr-1" aria-hidden="true" />
              Split tender
              {splitPayments.length > 0 && (
                <span
                  className={cn(
                    "ml-1.5 inline-flex size-4 items-center justify-center rounded-full text-[10px] font-semibold",
                    mode === "split" ? "bg-card text-(--lp-ink)" : "bg-(--lp-ink) text-(--lp-bg)",
                  )}
                >
                  {splitPayments.length}
                </span>
              )}
            </Button>
          </div>
          {mode === "split" && splitPayments.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetSplit}
              className="h-8 rounded-full px-2.5 text-xs font-semibold text-(--lp-muted) hover:text-ember"
            >
              <RotateCcw className="size-3 mr-1" aria-hidden="true" />
              Reset all
            </Button>
          )}
        </div>

        <div className="grid w-full min-w-0 max-w-full gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex w-full min-w-0 max-w-full flex-col gap-4">
            {mode === "single" ? (
              <div className="min-w-0 rounded-[1rem] bg-(--lp-ember) px-5 py-4 text-(--lp-ember-ink)">
                <p className="text-sm text-(--lp-ember-ink)/70">Amount due</p>
                <p className="block min-w-0 max-w-full truncate font-display text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
                  {formatPrice(totalMinor)}
                </p>
              </div>
            ) : (
              <div className="min-w-0 rounded-[1rem] bg-(--lp-ember) px-5 py-4 text-(--lp-ember-ink)">
                <div className="flex items-center justify-between text-xs text-(--lp-ember-ink)/70">
                  <span>Order total: {formatPrice(totalMinor)}</span>
                  <span>{splitPayments.length} tender{splitPayments.length === 1 ? "" : "s"}</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-(--lp-ember-ink)/70">Remaining balance</p>
                    <p
                      className={cn(
                        "block min-w-0 max-w-full truncate font-display text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl",
                        splitTotals.remainingMinor === 0 ? "text-mint" : "text-white",
                      )}
                    >
                      {formatPrice(splitTotals.remainingMinor)}
                    </p>
                  </div>
                  {splitTotals.changeDue > 0 ? (
                    <div className="text-right">
                      <p className="text-xs text-mint font-semibold">Change due</p>
                      <p className="block min-w-0 max-w-full truncate font-display text-xl font-semibold tabular-nums text-mint">
                        {formatPrice(splitTotals.changeDue)}
                      </p>
                    </div>
                  ) : splitTotals.paidMinor > 0 ? (
                    <div className="text-right">
                      <p className="text-xs text-(--lp-ember-ink)/70">Paid so far</p>
                      <p className="font-display text-lg font-semibold tabular-nums text-(--lp-ember-ink)">
                        {formatPrice(splitTotals.paidMinor)}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            )}

            {mode === "split" && splitPayments.length + sentLinks.length > 0 && (
              <div className="flex flex-col gap-2 rounded-xl bg-(--lp-surface) p-3 dark:bg-muted/30 border border-charcoal/10 dark:border-border">
                <div className="flex items-center justify-between text-xs font-semibold text-(--lp-muted)">
                  <span>Recorded payments</span>
                  <span className="tabular-nums">
                    {formatPrice(splitTotals.paidMinor)} of {formatPrice(totalMinor)}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
                  {splitPayments.map((p, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-full border border-charcoal/10 bg-card px-3 py-2 text-xs font-medium dark:bg-card dark:border-border "
                    >
                      <div className="flex items-center gap-2">
                        {p.method === "cash" && <Banknote className="size-4 text-(--lp-ink)" aria-hidden="true" />}
                        {(p.method === "momo" || p.method === "paystack_mobile_money") && (
                          <Smartphone className="size-4 text-amber-600" aria-hidden="true" />
                        )}
                        {p.method === "card" && <CreditCard className="size-4 text-blue-600" aria-hidden="true" />}
                        <div>
                          <p className="font-semibold text-(--lp-ink) dark:text-foreground">
                            {p.method === "cash"
                              ? "Cash"
                              : p.method === "momo"
                                ? (p.momo_network ? MOMO_NETWORKS.find((n) => n.value === p.momo_network)?.label ?? "MoMo" : "MoMo")
                                : describePaymentMethod(p.method)}
                          </p>
                          {p.reference && (
                            <p className="text-[11px] font-mono text-(--lp-muted) truncate max-w-30">
                              Ref: {p.reference}
                            </p>
                          )}
                          {p.method === "cash" && p.tendered_minor && p.tendered_minor > p.amount_minor && (
                            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              Tendered {formatPrice(p.tendered_minor)} · Change {formatPrice(p.tendered_minor - p.amount_minor)}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold tabular-nums text-(--lp-ink) dark:text-foreground">
                          {formatPrice(p.amount_minor)}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => handleRemoveSplitPayment(idx)}
                          className="text-(--lp-muted) hover:text-ember h-7 w-7"
                          aria-label={`Remove payment ${idx + 1}`}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {sentLinks.map((link, idx) => (
                    <div
                      key={`link-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-full border border-charcoal/10 bg-card px-3 py-2 text-xs font-medium dark:bg-card dark:border-border "
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <Link2 className="size-4 shrink-0 text-ember" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="font-semibold text-(--lp-ink) dark:text-foreground">Checkout link</p>
                          <p className="truncate text-[11px] text-(--lp-muted)">{link.sentTo}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-semibold tabular-nums text-(--lp-ink) dark:text-foreground">{formatPrice(link.amountMinor)}</span>
                        <span
                          className={cn(
                            "rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
                            link.status === "paid" ? "bg-mint text-mint-ink" : "bg-(--lp-surface) text-(--lp-muted) dark:bg-muted",
                          )}
                        >
                          {link.status === "paid" ? "Paid" : link.status === "pending" ? "Paying" : "Waiting"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(mode === "single" || activeRemainingMinor > 0) && (
              <>
                <div
                  role="radiogroup"
                  aria-label="Payment method"
                  className="no-scrollbar -mx-1 flex w-full min-w-0 max-w-full snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-1 pb-2 touch-pan-x sm:gap-2.5"
                >
                  {METHODS.map((option) => {
                    const disabled =
                      (isProviderMethod(option.value) &&
                      (!providerEnabled || (mode === "split" && providerAlreadyAdded))) ||
                      linkLocked;
                    const active = method === option.value && !linkMode;
                    return (
                      <Button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-disabled={disabled || undefined}
                        aria-describedby={disabled ? "tender-provider-hint" : undefined}
                        variant={
                          active
                            ? option.value === "cash"
                              ? "forest"
                              : option.value === "momo" || option.value === "paystack_mobile_money"
                                ? "accent"
                                : "outline"
                            : "outline"
                        }
                        disabled={disabled}
                        onClick={() => {
                          if (disabled) return;
                          setLinkMode(false);
                          setMethod(option.value);
                        }}
                        className={cn(
                          "flex h-16 w-24 shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-[1rem] overflow-hidden whitespace-normal px-1 text-center text-xs font-semibold leading-tight sm:w-28 sm:px-1.5 [&_svg]:size-5",
                          !active && !disabled && "bg-card text-(--lp-ink)",
                          disabled && "cursor-not-allowed bg-(--lp-surface) text-(--lp-muted)/50 border-stone/20 pointer-events-none",
                        )}
                      >
                        {option.icon}
                        {option.label}
                      </Button>
                    );
                  })}
                  {onSendLinks && (
                    <>
                      <Button
                        type="button"
                        role="radio"
                        aria-checked={linkMode && linkChannel !== "screen"}
                        variant={linkMode && linkChannel !== "screen" ? "forest" : "outline"}
                        disabled={!providerEnabled || providerAlreadyAdded}
                        onClick={() => {
                          setLinkMode(true);
                          if (linkChannel === "screen") {
                            setLinkChannel("sms");
                            setLinkValue("");
                          }
                        }}
                        className={cn(
                          "flex h-16 w-24 shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-[1rem] overflow-hidden whitespace-normal px-1 text-center text-xs font-semibold leading-tight sm:w-28 sm:px-1.5 [&_svg]:size-5",
                          !(linkMode && linkChannel !== "screen") && "bg-card text-(--lp-ink)",
                          (!providerEnabled || providerAlreadyAdded) && "cursor-not-allowed bg-(--lp-surface) text-(--lp-muted)/50 border-stone/20 pointer-events-none",
                        )}
                      >
                        <Link2 aria-hidden="true" />
                        Checkout link
                      </Button>
                      <Button
                        type="button"
                        role="radio"
                        aria-checked={linkMode && linkChannel === "screen"}
                        variant={linkMode && linkChannel === "screen" ? "forest" : "outline"}
                        disabled={!providerEnabled || providerAlreadyAdded}
                        onClick={() => {
                          setLinkMode(true);
                          setLinkChannel("screen");
                          setLinkValue("");
                        }}
                        className={cn(
                          "flex h-16 w-24 shrink-0 snap-start flex-col items-center justify-center gap-1 rounded-[1rem] overflow-hidden whitespace-normal px-1 text-center text-xs font-semibold leading-tight sm:w-28 sm:px-1.5 [&_svg]:size-5",
                          !(linkMode && linkChannel === "screen") && "bg-card text-(--lp-ink)",
                          (!providerEnabled || providerAlreadyAdded) && "cursor-not-allowed bg-(--lp-surface) text-(--lp-muted)/50 border-stone/20 pointer-events-none",
                        )}
                      >
                        <MonitorSmartphone aria-hidden="true" />
                        Customer screen
                      </Button>
                    </>
                  )}
                </div>
                {(providerBlock !== null || (mode === "split" && providerAlreadyAdded)) && (
                  <p id="tender-provider-hint" className="-mt-2 text-xs text-(--lp-muted)">
                    {describeTenderBlock(providerBlock) ?? "Only one card or MoMo prompt can be part of a sale."}
                  </p>
                )}

                {linkMode && (
                  <div className="flex flex-col gap-3">
                    {linkChannel !== "screen" && (
                    <div role="radiogroup" aria-label="Send the link by" className="flex items-center gap-1 rounded-[1rem] border border-border bg-card p-1 dark:bg-card">
                      {(["sms", "email"] as const).map((channel) => (
                        <Button
                          key={channel}
                          type="button"
                          role="radio"
                          aria-checked={linkChannel === channel}
                          variant={linkChannel === channel ? "forest" : "ghost"}
                          size="sm"
                          onClick={() => {
                            setLinkChannel(channel);
                            setLinkValue("");
                          }}
                          className="h-9 flex-1 rounded-full text-xs font-semibold"
                        >
                          {channel === "sms" ? "Text message" : channel === "email" ? "Email" : "Customer screen"}
                        </Button>
                      ))}
                    </div>
                    )}
                    {linkChannel === "screen" && !screenAvailable && (
                      <div className="flex flex-col gap-2 rounded-[1rem] border border-border bg-card p-3 dark:bg-card">
                        <p className="text-sm font-semibold">No customer screen is connected yet.</p>
                        <p className="text-xs text-(--lp-muted)">Connect a tablet or second screen, then come back to show this payment on it.</p>
                        {onSetupScreen && (
                          <Button type="button" variant="outline" size="sm" onClick={onSetupScreen} className="h-9 w-fit rounded-full">
                            Connect a customer screen
                          </Button>
                        )}
                      </div>
                    )}
                    {linkChannel !== "screen" && (
                      <>
                    <label htmlFor={linkPhoneId} className="text-sm font-semibold">
                      {linkChannel === "sms" ? "Customer's phone number" : "Customer's email address"}
                    </label>
                    <Input
                      id={linkPhoneId}
                      type={linkChannel === "sms" ? "tel" : "email"}
                      inputMode={linkChannel === "sms" ? "tel" : "email"}
                      value={linkValue}
                      onChange={(event) => setLinkValue(event.target.value)}
                      autoComplete="off"
                      placeholder={linkChannel === "sms" ? "e.g. 024 123 4567" : "name@example.com"}
                      className="h-12 rounded-[1rem]"
                    />
                      </>
                    )}
                    <p className="text-xs text-(--lp-muted)">{linkChannel === "screen" ? `The customer screen shows a QR for ${formatPrice(activeRemainingMinor)}. They scan it and pay on their own phone.` : `We send ${formatPrice(activeRemainingMinor)} as a secure link they can pay from.`}</p>
                  </div>
                )}

                {!linkMode && method === "cash" && (
                  <>
                    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Quick amounts">
                      {quickTenderAmounts(activeRemainingMinor, exponent).map((amount, index, arr) => (
                        <Button
                          key={amount}
                          type="button"
                          variant={currentTenderedMinor === amount ? "dark" : "outline"}
                          onClick={() => setTenderedInput(minorToAmountString(amount, exponent))}
                          aria-pressed={currentTenderedMinor === amount}
                          className={cn(
                            "h-12 sm:h-13 rounded-[1rem] text-base font-semibold tabular-nums",
                            arr.length === 1 && "col-span-2",
                          )}
                        >
                          {index === 0
                            ? `Exact ${formatPrice(amount)}`
                            : formatPrice(amount)}
                        </Button>
                      ))}
                    </div>
                    <dl className="grid grid-cols-2 gap-2" aria-live="polite">
                      <div className="relative flex min-w-0 flex-col justify-between rounded-[1rem] bg-card px-3 py-2.5 sm:px-4 sm:py-3 ring-1 ring-charcoal/5 dark:bg-card dark:ring-border">
                        <div className="flex items-center justify-between">
                          <dt className="text-xs text-(--lp-muted)">Cash received</dt>
                          {tenderedInput && (
                            <button
                              type="button"
                              onClick={() => setTenderedInput("")}
                              className="text-[11px] font-semibold text-(--lp-muted) hover:text-ember transition-colors"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <dd className="block min-w-0 max-w-full truncate font-display text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-(--lp-ink) dark:text-foreground">
                          {tenderedInput ? (
                            tenderedInput.endsWith(".") ? (
                              <span>{currency ?? ""} {tenderedInput}</span>
                            ) : (
                              formatPrice(currentTenderedMinor)
                            )
                          ) : (
                            <span className="text-(--lp-muted)/50 font-normal">{formatPrice(0)}</span>
                          )}
                        </dd>
                      </div>
                      <div
                        className={cn(
                          "min-w-0 rounded-[1rem] px-3 py-2.5 sm:px-4 sm:py-3 transition-colors duration-200",
                          cashCoversDue ? "bg-mint text-mint-ink" : "bg-(--lp-surface) text-(--lp-muted)",
                        )}
                      >
                        <dt className="text-xs">Change due</dt>
                        <dd className="block min-w-0 max-w-full truncate font-display text-xl sm:text-2xl font-semibold tracking-tight tabular-nums">
                          {formatPrice(currentCashChange)}
                        </dd>
                      </div>
                    </dl>
                  </>
                )}

                {!linkMode && method === "momo" && (
                  <div className="flex flex-col gap-3">
                    <div role="radiogroup" aria-label="MoMo network" className="flex items-center gap-1 rounded-[1rem] border border-border bg-card p-1 dark:border-border dark:bg-card">
                      {MOMO_NETWORKS.map((option) => (
                        <Button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={network === option.value}
                          variant={network === option.value ? "forest" : "ghost"}
                          size="sm"
                          onClick={() => setNetwork(option.value)}
                          className="h-8 flex-1 rounded-full px-3 text-xs font-semibold"
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                    <label htmlFor={referenceId} className="text-sm font-semibold">
                      Transaction ID from the customer&apos;s confirmation
                    </label>
                    <Input
                      id={referenceId}
                      value={reference}
                      onChange={(event) => setReference(event.target.value.toUpperCase())}
                      autoComplete="off"
                      placeholder="e.g. 7841203356"
                      className="h-12 rounded-[1rem] font-mono text-base tracking-wide uppercase"
                    />
                    <p className="text-xs text-(--lp-muted)">
                      Verify the customer&apos;s confirmation message for{" "}
                      {formatPrice(
                        promptAmountMinor,
                      )}{" "}
                      before confirming.
                    </p>
                  </div>
                )}

                {!linkMode && method === "paystack_mobile_money" && (
                  <div className="flex flex-col gap-3">
                    <div role="radiogroup" aria-label="MoMo network" className="flex items-center gap-1 rounded-[1rem] border border-border bg-card p-1 dark:border-border dark:bg-card">
                      {MOMO_NETWORKS.map((option) => (
                        <Button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={network === option.value}
                          variant={network === option.value ? "forest" : "ghost"}
                          size="sm"
                          onClick={() => setNetwork(option.value)}
                          className="h-8 flex-1 rounded-full px-3 text-xs font-semibold"
                        >
                          {option.label}
                        </Button>
                      ))}
                    </div>
                    <label htmlFor={walletId} className="text-sm font-semibold">
                      Customer&apos;s MoMo number
                    </label>
                    <Input
                      id={walletId}
                      type="tel"
                      inputMode="tel"
                      value={walletNumber}
                      onChange={(event) => setWalletNumber(event.target.value)}
                      autoComplete="off"
                      placeholder="e.g. 024 123 4567"
                      className="h-12 rounded-[1rem] font-mono text-base tracking-wide"
                    />
                    <p className="text-xs text-(--lp-muted)">
                      The customer gets a prompt on their phone to approve{" "}
                      {formatPrice(
                        promptAmountMinor,
                      )}
                      .
                    </p>
                  </div>
                )}
              </>
            )}

            {mode === "split" && activeRemainingMinor === 0 && (
              <div className="rounded-xl bg-mint/20 border border-mint/40 p-4 text-center">
                <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-mint text-mint-ink">
                  <Check className="size-5" aria-hidden="true" />
                </div>
                <p className="mt-2 text-sm font-semibold text-mint-ink">Full amount covered</p>
                <p className="text-xs text-(--lp-muted) mt-0.5">
                  Order total of {formatPrice(totalMinor)} is fully paid across {splitPayments.length} payment
                  {splitPayments.length === 1 ? "" : "s"}.
                </p>
                {splitTotals.changeDue > 0 && (
                  <div className="mt-3 rounded-full bg-card p-3 dark:bg-card border border-mint/30">
                    <p className="text-xs text-(--lp-muted)">Change due to customer</p>
                    <p className="block min-w-0 max-w-full truncate font-display text-2xl font-semibold text-(--lp-ink) dark:text-foreground tabular-nums">
                      {formatPrice(splitTotals.changeDue)}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex w-full min-w-0 max-w-full flex-col gap-3">
            {linkMode && mode === "single" ? (
              <div className="flex flex-1 flex-col justify-center gap-4 rounded-[1rem] border border-border bg-(--lp-surface) p-5 dark:bg-muted/20">
                <span className="grid size-12 place-items-center rounded-[1rem] border border-border bg-card  dark:bg-card">
                  <Link2 className="size-6 text-ember" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-base font-semibold">Customer pays on their own phone</p>
                  <p className="mt-1 text-sm text-(--lp-muted)">They open the link, choose card or MoMo, and the sale completes here once they pay.</p>
                </div>
                <ul className="flex flex-col gap-2 text-sm text-(--lp-muted)">
                  <li>1. Choose how to reach the customer on the left.</li>
                  <li>2. Press the button below.</li>
                  <li>3. Keep this till open. It completes by itself once they pay.</li>
                </ul>
              </div>
            ) : (mode === "single" && method === "cash") || (mode === "split" && activeRemainingMinor > 0) ? (
              <div className="flex flex-col gap-2.5">
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3.5 font-display text-sm font-semibold text-(--lp-muted)">
                    {currency ?? ""}
                  </span>
                  <Input
                    id="tender-amount-input"
                    type="text"
                    inputMode="decimal"
                    value={tenderedInput}
                    onChange={(event) => {
                      const val = event.target.value.replace(/[^0-9.]/g, "");
                      const dotCount = (val.match(/\./g) || []).length;
                      if (dotCount <= 1) {
                        const parts = val.split(".");
                        if (parts[1] && parts[1].length > 2) return;
                        setTenderedInput(val);
                      }
                    }}
                    placeholder={mode === "split" ? minorToAmountString(activeRemainingMinor, exponent) : formatAmount(0)}
                    className="h-12 rounded-[1rem] pl-14 pr-14 font-display text-2xl font-semibold tracking-tight tabular-nums text-(--lp-ink) dark:text-foreground"
                  />
                  {tenderedInput && (
                    <button
                      type="button"
                      onClick={() => setTenderedInput("")}
                      className="absolute right-3.5 text-xs font-semibold text-(--lp-muted) hover:text-ember transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>
                {overAmount && (
                  <p role="alert" className="text-xs font-semibold text-alert-ink">
                    That is more than the {formatPrice(activeRemainingMinor)} still to collect. Only cash can go over, because of change.
                  </p>
                )}
                <SellKeypad label="Cash keypad" onKey={pressKey} disabled={pending} />
              </div>
            ) : mode === "single" && method === "momo" ? (
              <div className="flex flex-1 flex-col justify-center items-center gap-3 rounded-[1rem] border border-border bg-card p-6 text-center dark:bg-card ">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
                  <Smartphone className="size-7" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-(--lp-ink) dark:text-foreground">
                    Mobile Money Payment
                  </h3>
                  <p className="mt-1 text-xs text-(--lp-muted) leading-relaxed max-w-xs">
                    Customer sends {formatPrice(totalMinor)} to your till. Verify the SMS confirmation and enter the transaction ID to complete.
                  </p>
                </div>
              </div>
            ) : mode === "single" && method === "card" ? (
              <div className="flex flex-1 flex-col justify-center items-center gap-3 rounded-[1rem] border border-border bg-card p-6 text-center dark:bg-card ">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
                  <CreditCard className="size-7" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-(--lp-ink) dark:text-foreground">
                    Card Terminal Checkout
                  </h3>
                  <p className="mt-1 text-xs text-(--lp-muted) leading-relaxed max-w-xs">
                    Charge {formatPrice(totalMinor)} on your card machine or counter terminal, then tap Charge card.
                  </p>
                </div>
              </div>
            ) : mode === "single" && method === "paystack_mobile_money" ? (
              <div className="flex flex-1 flex-col justify-center items-center gap-3 rounded-[1rem] border border-border bg-card p-6 text-center dark:bg-card ">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                  <MessageSquareText className="size-7" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-(--lp-ink) dark:text-foreground">
                    Instant MoMo Prompt
                  </h3>
                  <p className="mt-1 text-xs text-(--lp-muted) leading-relaxed max-w-xs">
                    Enter customer&apos;s wallet number. They receive an automated prompt on their phone to authorize {formatPrice(totalMinor)}.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center rounded-[1rem] bg-(--lp-surface) p-6 text-center dark:bg-muted/20 border border-charcoal/5 dark:border-border">
                <div className="flex size-12 items-center justify-center rounded-full bg-mint/40 text-mint-ink mb-2">
                  <Check className="size-6 text-(--lp-ink)" />
                </div>
                <p className="text-base font-semibold text-(--lp-ink) dark:text-foreground">All split payments added</p>
                {splitTotals.changeDue > 0 ? (
                  <div className="mt-3 flex flex-col items-center gap-0.5 rounded-xl bg-card p-3 dark:bg-card border border-mint/40 ">
                    <span className="text-xs font-semibold text-(--lp-muted)">Change to give customer</span>
                    <span className="block min-w-0 max-w-full truncate font-display text-2xl font-semibold text-(--lp-ink) dark:text-mint tabular-nums">
                      {formatPrice(splitTotals.changeDue)}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-(--lp-muted) mt-1 max-w-xs">
                    Review the recorded tenders on the left. Click below to complete checkout and print the receipt.
                  </p>
                )}
              </div>
            )}

            <RequestErrorBanner error={error ? { title: "The sale didn't go through", messages: [error] } : null} />
            {readinessHint && (
              <p className="rounded-[1rem] border border-border bg-card p-3 text-sm text-(--lp-ink) dark:bg-card dark:text-foreground">
                {readinessHint.canManagePayouts ? (
                  <>
                    Finish payout verification to take card and MoMo prompts.{" "}
                    <Link href={ROUTES.PAYOUTS} className="font-semibold text-ember underline underline-offset-2">
                      Open payout settings
                    </Link>
                  </>
                ) : (
                  "Ask the owner to finish payout verification before taking card or MoMo prompts."
                )}
              </p>
            )}

            <div className="sticky bottom-0 -mx-5 px-5 pt-2.5 pb-[max(0.875rem,calc(env(safe-area-inset-bottom)+0.5rem))] bg-(--lp-bg)/95 backdrop-blur-md border-t border-charcoal/10 z-20 sm:static sm:bg-transparent sm:p-0 sm:border-0 sm:mx-0">
              {linkMode && onSendLinks && mode === "single" ? (
                <Button
                  onClick={() =>
                    void onSendLinks([
                      {
                        amount_minor: null,
                        channel: linkChannel,
                        value: linkChannel === "sms" ? normalizeWalletNumber(linkValue) : linkChannel === "screen" ? "" : linkValue.trim(),
                      },
                    ], [], { split: false })
                  }
                  disabled={pending || !linkValid || (linkChannel === "screen" && !!screenShowing)}
                  pending={pending}
                  size="lg"
                  variant="accent"
                  className="h-14 sm:h-16 rounded-[1rem] text-base sm:text-lg font-semibold w-full"
                >
                  {linkChannel === "screen" ? (screenShowing ? "Showing on customer screen" : "Show on customer screen") : "Send checkout link"}
                </Button>
              ) : mode === "single" ? (
                <Button
                  onClick={confirmSingle}
                  disabled={!singleReady}
                  pending={pending}
                  size="lg"
                  variant="accent"
                  className="h-14 sm:h-16 rounded-[1rem] text-base sm:text-lg font-semibold w-full"
                >
                  {method === "momo"
                    ? "Confirm MoMo received"
                    : method === "card"
                      ? "Charge card"
                      : method === "paystack_mobile_money"
                        ? "Send MoMo prompt"
                        : singleCashReady
                        ? "Complete sale"
                        : `Enter at least ${formatPrice(totalMinor)}`}
                </Button>
              ) : activeRemainingMinor > 0 && linkMode ? (
                <Button
                  onClick={() => void handleSendSplitLink()}
                  disabled={!linkValid || overAmount || linkAmountMinor <= 0}
                  pending={pending}
                  size="lg"
                  variant="accent"
                  className="h-14 sm:h-16 rounded-[1rem] text-base font-semibold w-full"
                >
                  Send checkout link · {formatPrice(Math.min(linkAmountMinor, activeRemainingMinor))}
                </Button>
              ) : activeRemainingMinor > 0 ? (
                <Button
                  onClick={handleAddSplitTender}
                  disabled={!canAddSplitTender}
                  pending={pending}
                  size="lg"
                  variant="outline"
                  className="h-14 sm:h-16 rounded-[1rem] text-base font-semibold w-full bg-card hover:bg-(--lp-surface) dark:bg-card border border-border hover:border-foreground/30    transition-all"
                >
                  <Plus className="size-4 mr-1.5" aria-hidden="true" />
                  {method === "cash" ? (
                    <>Add {formatPrice(Math.min(currentTenderedMinor > 0 ? currentTenderedMinor : activeRemainingMinor, activeRemainingMinor))} Cash</>
                  ) : method === "paystack_mobile_money" ? (
                    <>
                      Add{" "}
                      {formatPrice(
                        promptAmountMinor,
                      )}{" "}
                      MoMo prompt
                    </>
                  ) : method === "momo" ? (
                    <>
                      Add{" "}
                      {formatPrice(
                        promptAmountMinor,
                      )}{" "}
                      MoMo
                    </>
                  ) : (
                    <>Add {formatPrice(activeRemainingMinor)} Card</>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={sentLinks.length > 0 ? onVerifyLinks : confirmSplit}
                  disabled={sentLinks.length > 0 ? verifyingLinks : !splitTotals.isFullyPaid || splitPayments.length === 0}
                  pending={pending}
                  size="lg"
                  variant="forest"
                  className="h-14 sm:h-16 rounded-[1rem] text-base sm:text-lg font-semibold w-full    transition-all"
                >
                  <Check className="size-5 mr-1.5" aria-hidden="true" />
                  {sentLinks.length > 0 ? (verifyingLinks ? "Checking payments…" : "Verify payments") : `Complete split sale (${formatPrice(totalMinor)})`}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </SellDialog>
  );
}

