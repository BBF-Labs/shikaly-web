"use client";

import { ArrowLeft, Smartphone, Split } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { IPayLink, IPayShare } from "@/interface";
import { formatMoney, getErrorCode } from "@/lib";
import { getPayLinkRequest, getPayLinkStatusRequest, resetPayLinkRequest, splitPayLinkRequest, submitManualClaimRequest } from "@/services/pay.service";

import { QrCode } from "./qr-code";

const POLL_MS = 3000;

function evenShares(total: number, count: number): number[] {
  const base = Math.floor(total / count);
  const rest = total - base * count;
  return Array.from({ length: count }, (_, index) => base + (index < rest ? 1 : 0));
}

function BackButton({ busy, onBack }: { busy: boolean; onBack: () => void }) {
  return (
    <Button type="button" variant="outline" disabled={busy} onClick={onBack} className="h-14 self-start px-6 text-lg">
      <ArrowLeft className="size-5" aria-hidden="true" />
      Back
    </Button>
  );
}

function ShareRow({ share, currency, onPaid }: { share: IPayShare; currency: string; onPaid: (token: string) => void }) {
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    if (paid) return;
    const timer = window.setInterval(() => {
      void getPayLinkStatusRequest(share.token)
        .then((status) => {
          if (status.status !== "paid" && status.status !== "pending") return;
          onPaid(share.token);
          if (status.status === "paid") setPaid(true);
        })
        .catch(() => undefined);
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [share.token, paid, onPaid]);

  const url = `${window.location.origin}${share.path}`;
  return (
    <li className="flex items-center gap-4 rounded-[1.25rem] bg-(--lp-raise) p-4">
      <QrCode value={url} label="Scan to pay your share" size={96} />
      <div className="min-w-0 flex-1">
        <p className="text-2xl font-semibold tabular-nums">{formatMoney(share.amount_minor, currency)}</p>
        {paid ? (
          <p className="inline-flex rounded-full bg-(--lp-mint) px-3 py-1 text-base font-semibold text-(--lp-mint-ink)">Paid</p>
        ) : (
          <button type="button" onClick={() => window.location.assign(`${share.path}?return=%2Fdisplay`)} className="min-h-12 text-base font-semibold underline outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30">
            Pay on this screen
          </button>
        )}
      </div>
    </li>
  );
}

export function HandoverModes({ payPath, currency, onShares, initialOpen = null }: { payPath: string; currency: string; onShares: (active: boolean) => void; initialOpen?: "momo" | "split" | null }) {
  const token = payPath.split("/").pop() ?? "";
  const storeKey = `shikaly_display_split_${token}`;
  const [link, setLink] = useState<IPayLink | null>(null);
  const [shares, setShares] = useState<IPayShare[] | null>(null);
  const [count, setCount] = useState(2);
  const [claimed, setClaimed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<"momo" | "split" | null>(initialOpen);
  const [settledShares, setSettledShares] = useState<string[]>([]);
  const markSettled = useCallback((shareToken: string) => setSettledShares((prev) => (prev.includes(shareToken) ? prev : [...prev, shareToken])), []);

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

  const back = async () => {
    if (!shares && !claimed) {
      setOpen(null);
      setError(null);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await resetPayLinkRequest(token);
      try {
        window.sessionStorage.removeItem(storeKey);
      } catch {
        // Nothing stored to clear.
      }
      setShares(null);
      setSettledShares([]);
      setClaimed(false);
      setOpen(null);
    } catch (caught) {
      setError(getErrorCode(caught) === "PAY_LINK_SHARE_PAID" ? "Part of the bill is already paid, so the rest has to be paid as shares." : "We could not go back. Please ask the cashier.");
    } finally {
      setBusy(false);
    }
  };

  if (shares) {
    return (
      <div className="flex flex-col gap-3" aria-label="Pay your share">
        <p className="text-2xl font-semibold">Each person pays their share</p>
        <ul className="flex flex-col gap-3">
          {shares.map((share) => (
            <ShareRow key={share.token} share={share} currency={currency} onPaid={markSettled} />
          ))}
        </ul>
        {settledShares.length === 0 && <BackButton busy={busy} onBack={() => void back()} />}
        {error && <p className="text-base font-medium text-(--lp-ink)">{error}</p>}
      </div>
    );
  }

  return (
    <>
      {modes.includes("manual_momo") && link?.manual_momo && (
        <div className="rounded-[1.25rem] bg-(--lp-raise) p-4">
          <button type="button" onClick={() => setOpen(open === "momo" ? null : "momo")} className="flex min-h-14 w-full items-center gap-4 rounded-[1rem] text-left outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30" aria-expanded={open === "momo"}>
            <Smartphone className="size-8 shrink-0" aria-hidden="true" />
            <span>
              <span className="block text-lg font-semibold">Pay with your own MoMo</span>
              <span className="block text-base text-(--lp-muted)">Send the money from your phone, then tell the cashier.</span>
            </span>
          </button>
          {open === "momo" && (
            <div className="mt-4 flex flex-col gap-3">
              <p className="text-lg">
                Send <strong className="tabular-nums">{money(due)}</strong> to
              </p>
              <p className="text-3xl font-semibold tabular-nums">{link.manual_momo.number}</p>
              {link.manual_momo.name && <p className="text-(--lp-muted)">{link.manual_momo.name}</p>}
              {claimed ? (
                <p role="status" className="font-semibold">The cashier is confirming your payment…</p>
              ) : (
                <Button type="button" variant="dark" disabled={busy} onClick={() => void claim()} className="h-14 text-lg">
                  {busy ? "Telling the cashier…" : "I've paid"}
                </Button>
              )}
              <BackButton busy={busy} onBack={() => void back()} />
              {error && <p className="text-base font-medium text-(--lp-ink)">{error}</p>}
            </div>
          )}
        </div>
      )}
      {modes.includes("split") && due > 0 && (
        <div className="rounded-[1.25rem] bg-(--lp-raise) p-4">
          <button type="button" onClick={() => setOpen(open === "split" ? null : "split")} className="flex min-h-14 w-full items-center gap-4 rounded-[1rem] text-left outline-none focus-visible:ring-4 focus-visible:ring-(--lp-ink)/30" aria-expanded={open === "split"}>
            <Split className="size-8 shrink-0" aria-hidden="true" />
            <span>
              <span className="block text-lg font-semibold">Split the bill</span>
              <span className="block text-base text-(--lp-muted)">Share it equally between 2 to 6 people.</span>
            </span>
          </button>
          {open === "split" && (
            <div className="mt-4 flex flex-col gap-3">
              <div role="radiogroup" aria-label="Number of people" className="flex gap-2">
                {[2, 3, 4, 5, 6].map((n) => (
                  <Button key={n} type="button" role="radio" aria-checked={count === n} variant={count === n ? "dark" : "secondary"} onClick={() => setCount(n)} className="h-14 flex-1 text-xl">
                    {n}
                  </Button>
                ))}
              </div>
              <p className="text-(--lp-muted)">About {money(Math.ceil(due / count))} each</p>
              <Button type="button" variant="dark" disabled={busy} onClick={() => void split()} className="h-14 text-lg">
                {busy ? "Splitting…" : `Split between ${count}`}
              </Button>
              <BackButton busy={busy} onBack={() => void back()} />
              {error && <p className="text-base font-medium text-(--lp-ink)">{error}</p>}
            </div>
          )}
        </div>
      )}
    </>
  );
}
