"use client";

import { Smartphone, Split } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { IPayLink, IPayShare } from "@/interface";
import { formatMoney } from "@/lib";
import { getPayLinkRequest, getPayLinkStatusRequest, splitPayLinkRequest, submitManualClaimRequest } from "@/services/pay.service";

import { QrCode } from "./qr-code";

const POLL_MS = 3000;

function evenShares(total: number, count: number): number[] {
  const base = Math.floor(total / count);
  const rest = total - base * count;
  return Array.from({ length: count }, (_, index) => base + (index < rest ? 1 : 0));
}

function ShareRow({ share, currency }: { share: IPayShare; currency: string }) {
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    if (paid) return;
    const timer = window.setInterval(() => {
      void getPayLinkStatusRequest(share.token).then((status) => setPaid(status.status === "paid")).catch(() => undefined);
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [share.token, paid]);

  const url = `${window.location.origin}${share.path}`;
  return (
    <li className="flex items-center gap-4 rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
      <QrCode value={url} label="Scan to pay your share" size={96} />
      <div className="min-w-0 flex-1">
        <p className="text-xl font-extrabold tabular-nums">{formatMoney(share.amount_minor, currency)}</p>
        {paid ? (
          <p className="font-semibold text-mint-ink">Paid</p>
        ) : (
          <button type="button" onClick={() => window.location.assign(`${share.path}?return=%2Fdisplay`)} className="text-sm font-semibold underline">
            Pay on this screen
          </button>
        )}
      </div>
    </li>
  );
}

export function HandoverModes({ payPath, currency, onShares }: { payPath: string; currency: string; onShares: (active: boolean) => void }) {
  const token = payPath.split("/").pop() ?? "";
  const storeKey = `shikaly_display_split_${token}`;
  const [link, setLink] = useState<IPayLink | null>(null);
  const [shares, setShares] = useState<IPayShare[] | null>(null);
  const [count, setCount] = useState(2);
  const [claimed, setClaimed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<"momo" | "split" | null>(null);

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(storeKey);
      if (stored) setShares(JSON.parse(stored) as IPayShare[]);
    } catch {
      setShares(null);
    }
  }, [storeKey]);

  useEffect(() => onShares(shares !== null), [shares, onShares]);

  useEffect(() => {
    if (shares) return;
    let active = true;
    const load = () => {
      void getPayLinkRequest(token).then((next) => active && setLink(next)).catch(() => undefined);
      void getPayLinkStatusRequest(token).then((status) => active && setClaimed(status.manual_claim === "claimed")).catch(() => undefined);
    };
    load();
    const timer = window.setInterval(load, POLL_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [token, shares]);

  const due = link?.due_minor ?? link?.amount_minor ?? 0;
  const modes = link?.allowed_modes ?? [];
  const money = (minor: number) => formatMoney(minor, currency);

  const claim = async () => {
    setBusy(true);
    setError(null);
    try {
      await submitManualClaimRequest(token);
      setClaimed(true);
    } catch {
      setError("We could not tell the cashier. Please tell them you have paid.");
    } finally {
      setBusy(false);
    }
  };

  const split = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await splitPayLinkRequest(token, evenShares(due, count));
      try {
        window.sessionStorage.setItem(storeKey, JSON.stringify(created));
      } catch {
        // The shares still show; only a reload loses them.
      }
      setShares(created);
    } catch {
      setError("We could not split the bill. Please ask the cashier.");
    } finally {
      setBusy(false);
    }
  };

  if (shares) {
    return (
      <div className="flex flex-col gap-3" aria-label="Pay your share">
        <p className="text-xl font-extrabold">Each person pays their share</p>
        <ul className="flex flex-col gap-3">
          {shares.map((share) => (
            <ShareRow key={share.token} share={share} currency={currency} />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <>
      {modes.includes("manual_momo") && link?.manual_momo && (
        <div className="rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
          <button type="button" onClick={() => setOpen(open === "momo" ? null : "momo")} className="flex w-full items-center gap-4 text-left" aria-expanded={open === "momo"}>
            <Smartphone className="size-8 shrink-0 text-ember" aria-hidden="true" />
            <span>
              <span className="block text-lg font-bold">Pay with your own MoMo</span>
              <span className="block text-sm text-stone">Send the money from your phone, then tell the cashier.</span>
            </span>
          </button>
          {open === "momo" && (
            <div className="mt-4 flex flex-col gap-3">
              <p className="text-lg">
                Send <strong className="tabular-nums">{money(due)}</strong> to
              </p>
              <p className="text-3xl font-extrabold tabular-nums tracking-wide">{link.manual_momo.number}</p>
              {link.manual_momo.name && <p className="text-stone">{link.manual_momo.name}</p>}
              {claimed ? (
                <p role="status" className="font-semibold">The cashier is confirming your payment…</p>
              ) : (
                <Button type="button" variant="forest" disabled={busy} onClick={() => void claim()} className="h-12 rounded-[12px] text-base">
                  {busy ? "Telling the cashier…" : "I've paid"}
                </Button>
              )}
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          )}
        </div>
      )}
      {modes.includes("split") && due > 0 && (
        <div className="rounded-[12px] border-[1.5px] border-border bg-white p-4 dark:bg-card">
          <button type="button" onClick={() => setOpen(open === "split" ? null : "split")} className="flex w-full items-center gap-4 text-left" aria-expanded={open === "split"}>
            <Split className="size-8 shrink-0 text-ember" aria-hidden="true" />
            <span>
              <span className="block text-lg font-bold">Split the bill</span>
              <span className="block text-sm text-stone">Share it equally between 2 to 6 people.</span>
            </span>
          </button>
          {open === "split" && (
            <div className="mt-4 flex flex-col gap-3">
              <div role="radiogroup" aria-label="Number of people" className="flex gap-2">
                {[2, 3, 4, 5, 6].map((n) => (
                  <Button key={n} type="button" role="radio" aria-checked={count === n} variant={count === n ? "forest" : "outline"} onClick={() => setCount(n)} className="h-12 flex-1 rounded-[12px] text-lg">
                    {n}
                  </Button>
                ))}
              </div>
              <p className="text-stone">About {money(Math.ceil(due / count))} each</p>
              <Button type="button" variant="forest" disabled={busy} onClick={() => void split()} className="h-12 rounded-[12px] text-base">
                {busy ? "Splitting…" : `Split between ${count}`}
              </Button>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          )}
        </div>
      )}
    </>
  );
}
